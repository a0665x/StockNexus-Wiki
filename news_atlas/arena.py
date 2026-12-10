"""Local courtroom gateway. Freeze bounded DB evidence before submitting a hearing."""

import datetime as dt
import json
import http.client
import re
import sqlite3
import urllib.parse

from . import context_api
from .chat_proxy import UnixConnection
from .wiki.http import writable
from .wiki.document_evidence import snapshot as bound_documents
from .wiki.store import instrument


def evidence_packet(root, stock, cutoff=None, *, topic="", picks=()):
    cutoff = cutoff or dt.datetime.now(dt.timezone.utc)
    packet = {
        "as_of": cutoff.isoformat(),
        "instrument": stock,
        "sources": [],
        "context": [],
        "news_days": 30,
        "wiki_version": None,
    }
    if not stock:
        return packet
    instrument(stock)
    catalog = context_api.catalog(root, stock.split(":")[1])["instruments"]
    entry = next((r for r in catalog if r["instrument"] == stock), None)
    if entry is None:
        raise ValueError("股票不在本機資料庫")
    params = {"instrument": stock, "end": cutoff.isoformat(), "days": 30}

    def source(key, title, text, url, published, layer, **metadata):
        if not text or not text.strip():
            return None
        for s in packet["sources"]:
            if s["revision"] == key and s["text"] == text[:1600]:
                return s["id"]
        sid = "E" + str(len(packet["sources"]) + 1)
        packet["sources"].append(
            dict(
                id=sid,
                revision=key,
                title=title[:240],
                text=text[:1600],
                url=url,
                published_at=published,
                layer=layer,
                **metadata,
            )
        )
        return sid

    def archived_sources(db, citations):
        refs = []
        for cite in citations[:2]:
            original = db.execute(
                "SELECT payload FROM articles WHERE id=?",
                (cite["article_revision_id"],),
            ).fetchone()
            if not original:
                continue
            a = json.loads(original[0])
            if a.get(cite["field"], "")[cite["start"] : cite["end"]] != cite["quote"]:
                continue
            sid = source(
                a["revision_id"],
                a["title"],
                cite["quote"],
                a["url"],
                a["published_at"],
                "document" if a.get("document") else "news",
                field=cite["field"],
                start=cite["start"],
            )
            if sid:
                refs.append(sid)
        return refs

    if entry["news_available"]:
        for row in context_api.query(root, "news", {**params, "limit": 8}, cutoff)[
            "items"
        ]:
            source(
                row["id"],
                row["title"],
                row.get("summary") or row["title"],
                row.get("url"),
                row.get("published_at"),
                "news",
            )
        with context_api.connect(
            root / "graph" / stock.split(":")[1] / "news-atlas.sqlite3"
        ) as db:
            snap = db.execute(
                "SELECT id FROM snapshots WHERE created_at<=? ORDER BY created_at DESC,id LIMIT 1",
                (cutoff.isoformat(),),
            ).fetchone()
            if snap:
                packet["graph_snapshot"] = snap[0]
                edges = db.execute(
                    "SELECT payload FROM snapshot_relations WHERE snapshot_id=? ORDER BY scope,edge_id LIMIT 3",
                    (snap[0],),
                )
                for row in edges:
                    edge = json.loads(row[0])
                    refs = []
                    titles = []
                    for key in ("source", "target"):
                        article = db.execute(
                            "SELECT payload FROM snapshot_articles WHERE snapshot_id=? AND article_id=? ORDER BY provider LIMIT 1",
                            (snap[0], edge[key]),
                        ).fetchone()
                        if article:
                            a = json.loads(article[0])
                            titles.append(a["title"])
                            refs.append(
                                source(
                                    a["id"],
                                    a["title"],
                                    a.get("summary") or a["title"],
                                    a["url"],
                                    a.get("published_at"),
                                    "news",
                                )
                            )
                    if len(titles) == 2:
                        packet["context"].append(
                            dict(
                                layer="News Graph",
                                id=edge["id"],
                                statement=" ↔ ".join(titles)[:560]
                                + " · "
                                + edge["type"],
                                sources=refs,
                            )
                        )
    passages, _ = bound_documents(root, stock)
    available = (
        p
        for p in passages
        if p["document"]["available_at"] <= cutoff.isoformat()
        and (
            not p["published_at"] or p["published_at"][:10] <= cutoff.date().isoformat()
        )
    )
    for doc in sorted(
        available, key=lambda p: p["document"]["available_at"], reverse=True
    )[:4]:
        source(
            doc["revision_id"],
            doc["title"],
            doc["summary"],
            doc["url"],
            doc.get("published_at"),
            "document",
            document=doc["document"],
        )
    if entry["wiki_available"]:
        # Pin the graph version and resolve each citation against the archived original.
        path = root / "llm_wiki" / stock.split(":")[1] / "wiki.sqlite3"
        with context_api.connect(path) as db:
            version = db.execute(
                "SELECT coalesce(max(version),0) FROM versions WHERE created_at<=?",
                (cutoff.isoformat(),),
            ).fetchone()[0]
            packet["wiki_version"] = version
            from .wiki.grounding import load as evidence_chains
            chains = evidence_chains(db, version=version, as_of=cutoff)
            for row in db.execute(
                """SELECT payload FROM nodes WHERE kind IN ('Thesis','Claim','Event')
                    AND created_version<=? ORDER BY created_version DESC,id LIMIT 6""",
                (version,),
            ):
                node = json.loads(row[0])
                if chains.get(node['id'], {}).get('status') == 'superseded':
                    continue
                packet["context"].append(
                    dict(
                        layer="L1",
                        id=node["id"],
                        title=node.get("title"),
                        statement=node["summary"][:600],
                        sources=archived_sources(db, node.get("citations", [])),
                    )
                )
            node_ids = [c["id"] for c in packet["context"] if c["layer"] == "L1"]
            packet["wiki_edges"] = [
                {"source": row["source"], "target": row["target"], "id": row["id"]}
                for row in db.execute(
                    "SELECT id,source,target FROM edges WHERE created_version<=? "
                    "AND source IN (SELECT value FROM json_each(?)) "
                    "AND target IN (SELECT value FROM json_each(?)) ORDER BY id LIMIT 40",
                    (version, json.dumps(node_ids), json.dumps(node_ids)),
                )
            ]
        if entry.get("l2_runs"):
            recent = context_api.query(root, "l2", {**params, "limit": 1}, cutoff)[
                "items"
            ]
            if recent:
                run = context_api.query(
                    root, "l2", {**params, "id": recent[0]["id"]}, cutoff
                )
                opinions = {
                    op["claim_id"]: op
                    for op in run.get("bundle", {}).get("opinions", [])
                }
                pinned = {c["id"]: c for c in packet["context"] if c["layer"] == "L1"}
                # L2 can point to an older L1 outside the six recent opinions. Preserve
                # those snapshot links explicitly and verify their archived quotations.
                with context_api.connect(path) as db:
                    for number, claim in enumerate(run["result"]["claims"][:3], 1):
                        refs = []
                        parents = []
                        for claim_id in claim["derived_from"][:6]:
                            opinion = opinions.get(claim_id)
                            if not opinion:
                                continue
                            ident = opinion["revision_id"]
                            if ident not in pinned:
                                item = dict(
                                    layer="L1",
                                    id=ident,
                                    title=opinion.get("title"),
                                    statement=opinion["statement"][:600],
                                    sources=archived_sources(
                                        db, opinion.get("evidence", [])
                                    ),
                                )
                                pinned[ident] = item
                                packet["context"].append(item)
                            parents.append(ident)
                            refs.extend(pinned[ident]["sources"])
                        packet["context"].append(
                            dict(
                                layer="L2",
                                id=recent[0]["id"]
                                + "/"
                                + claim.get("id", f"c{number}"),
                                statement=claim["statement"][:600],
                                claim_type=claim.get('type'),
                                assumptions=claim.get('assumptions',[]),
                                invalidating_conditions=claim.get('invalidating_conditions',[]),
                                derived_from=claim["derived_from"],
                                parents=parents,
                                sources=list(dict.fromkeys(refs)),
                            )
                        )
    if topic or picks:
        from .arena_library import library, topic_clues
        if not isinstance(topic, str) or len(topic) > 2000:
            raise ValueError("Invalid hearing topic")
        if not isinstance(picks, (list, tuple)) or len(picks) > 8:
            raise ValueError("最多指定八筆材料")
        books = library(root, stock, cutoff)["library"]
        by_id = {book: {n["id"]: n for n in data["nodes"]} for book, data in books.items()}
        selected = {"news": {}, "wiki": {}}
        for pick in picks:
            if not isinstance(pick, dict) or not isinstance(pick.get("book"), str) or not isinstance(pick.get("id"), str):
                raise ValueError("Invalid material selection")
            book, key = pick["book"], pick["id"]
            if key not in by_id.get(book, {}):
                raise ValueError("指定材料不在此標的資料庫")
            selected[book][key] = by_id[book][key]
        for book, layer, count in (("news", "News", 5), ("news", "Document", 2), ("wiki", "L1", 4), ("wiki", "L2", 3)):
            candidates = (n for n in by_id[book].values() if n["layer"] == layer and n["kind"] != "ArticleRevision")
            matches = topic_clues(candidates, topic, count)
            if layer == "L2" and not matches and not any(c["layer"] == "L2" for c in packet["context"]):
                matches = [n for n in by_id[book].values() if n["layer"] == "L2"][:1]
            for n in matches:
                selected[book][n["id"]] = n

        def include_news(n):
            return source(n["id"], n["label"], n["text"], n.get("url"), n.get("published_at"), n["kind"])

        for n in selected["news"].values():
            include_news(n)
        # Give the hearing actual stored neighbours even if the latest search saved no edges.
        news_book = books["news"]
        edges = [i for i, pair in enumerate(news_book["links"]) if any(k in selected["news"] for k in pair)]
        prior_pairs = {tuple(sorted(c["sources"])) for c in packet["context"] if c["layer"] == "News Graph"}
        for i in (edges or range(len(news_book["links"])))[:4]:
            a, b = news_book["links"][i]
            left, right = by_id["news"][a], by_id["news"][b]
            refs = [include_news(left), include_news(right)]
            if all(refs) and tuple(sorted(refs)) not in prior_pairs:
                packet["context"].append(dict(layer="News Graph", id=a+"/"+b, sources=refs,
                    graph_snapshot=news_book["snapshots"][news_book["link_snapshot"][i]],
                    statement=(left["label"]+" ↔ "+right["label"])[:560]))

        if selected["wiki"]:
            existing = {c["id"]: c for c in packet["context"] if c["layer"] in ("L1", "L2")}
            with context_api.connect(path) as db:
                def include_wiki(n):
                    if n["id"] not in existing:
                        parents = n.get("parents", [])
                        if n["kind"] == "ArticleRevision":
                            refs = [source(n["id"], n["label"], n["text"], n.get("url"), n.get("published_at"), "news")]
                        else:
                            refs = archived_sources(db, n.get("citations", []))
                        for parent in parents:
                            refs.extend(include_wiki(by_id["wiki"][parent])["sources"])
                        item = dict(id=n["id"], title=n["label"][:240], statement=n["text"][:600], layer=n["layer"],
                                    sources=list(dict.fromkeys(ref for ref in refs if ref)))
                        if parents:
                            item["parents"] = parents
                        if n['layer']=='L2':
                            item.update({key:n.get(key,[] if key!='claim_type' else None) for key in ('claim_type','assumptions','invalidating_conditions')})
                        packet["context"].append(item)
                        existing[n["id"]] = item
                    return existing[n["id"]]
                for n in selected["wiki"].values():
                    include_wiki(n)
                keys = json.dumps(list(existing))
                packet["wiki_edges"] = [dict(row) for row in db.execute(
                    """SELECT id,source,target FROM edges WHERE created_version<=?
                       AND source IN (SELECT value FROM json_each(?))
                       AND target IN (SELECT value FROM json_each(?)) ORDER BY id""",
                    (packet["wiki_version"], keys, keys))]
        packet["material_scope"] = {"catalog_counts": {book: data["total"] for book,data in books.items()},
                                    "selected": list(picks), "method": "topic_and_selected"}
    if entry["wiki_available"]:
        for item in packet['context']:
            if item.get('layer') == 'L1':
                item['evidence_chain'] = chains.get(item['id'],{'status':'historical_snapshot','debate_use':'historical_only'})
            elif item.get('layer') == 'L2':
                parents = item.get('parents', [])
                changed = [key for key in parents if key not in chains or chains.get(key, {}).get('status') in ('superseded', 'needs_review') or chains.get(key, {}).get('review_causes')]
                item['dependency_review'] = changed
    return packet


def handle(handler):
    if not writable(handler):
        handler.json_response(403, {"error": "請使用已授權的本機同源頁面"})
        return
    route = urllib.parse.urlsplit(handler.path)
    action = route.path.removeprefix("/api/arena/")
    root = getattr(handler.store, "data_root", handler.store.path.parent)
    if (handler.command, action) not in {
        ("GET", "catalog"),
        ("GET", "packet"),
        ("GET", "library"),
        ("GET", "runs"),
        ("GET", "run"),
        ("GET", "events"),
        ("POST", "start"),
        ("POST", "cancel"),
        ("POST", "review"),
        ("POST", "observe"),
    }:
        handler.json_response(404, {"error": "Unknown Arena route"})
        return
    conn = None
    try:
        if action in ("packet", "library"):
            stock = urllib.parse.parse_qs(route.query).get("instrument", [""])[0]
            from .arena_library import library
            handler.json_response(200, (library if action == "library" else evidence_packet)(root, stock))
            return
        body = None
        if handler.command == "POST":
            size = int(handler.headers.get("Content-Length", 0))
            if handler.headers.get_content_type() != "application/json":
                handler.json_response(415, {"error": "Expected application/json"})
                return
            # Eleven 800-character role prompts can exceed 24 KB when written in Chinese.
            if not 0 < size <= 96_000:
                raise ValueError("Invalid Arena request size")
            body = json.loads(handler.rfile.read(size))
            if not isinstance(body, dict):
                raise ValueError("Expected object")
            if action == "start":
                body["packet"] = evidence_packet(root, body.get("instrument", ""), topic=body.get("topic", ""),
                                                 picks=body.pop("materials", []))
        suffix = ""
        if action in ("run", "events"):
            ident = urllib.parse.parse_qs(route.query).get("id", [""])[0]
            if not re.fullmatch(r"[a-f0-9-]{36}", ident):
                raise ValueError("Invalid hearing ID")
            suffix = "?id=" + ident
        conn = UnixConnection(root / "private/chat.sock")
        conn.timeout = 65 if action == "observe" else 25
        conn.request(
            handler.command,
            "/arena/" + action + suffix,
            body=json.dumps(body).encode() if body is not None else None,
            headers={"Content-Type": "application/json"},
        )
        response = conn.getresponse()
        if action == "events" and response.status == 200:
            handler.send_response(200)
            handler.send_header("Content-Type", "text/event-stream")
            handler.send_header("Cache-Control", "no-store")
            handler.send_header("X-Accel-Buffering", "no")
            handler.send_header("Connection", "close")
            handler.end_headers()
            handler.close_connection = True
            try:
                while line := response.readline():
                    handler.wfile.write(line)
                    handler.wfile.flush()
            except (BrokenPipeError, ConnectionResetError, TimeoutError):
                pass
            return
        handler.json_response(response.status, json.load(response))
    except (ValueError, TypeError, KeyError, FileNotFoundError) as e:
        if isinstance(e, FileNotFoundError) and conn:
            handler.json_response(
                503, {"error": "主機橋接未啟動，請執行 ./run.sh chat start"}
            )
        else:
            handler.json_response(400, {"error": str(e)})
    except sqlite3.Error:
        handler.json_response(503, {"error": "來源資料庫暫時無法讀取"})
    except (http.client.HTTPException, OSError):
        handler.json_response(
            503, {"error": "無法連線主機橋接，請檢查 ./run.sh chat status"}
        )
    finally:
        if conn:
            conn.close()
