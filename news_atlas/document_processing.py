"""HTTP entry points for PDF preparation, exact originals and semantic grouping."""
import hashlib
import json
import os
from pathlib import Path
import re
import tempfile
from urllib.parse import parse_qs, urlsplit

from . import documents
from .document_pdf import extract_pdf, semantic_groups
from .chat_proxy import UnixConnection

LIMIT = 32 * 1024 * 1024


def original_path(root, collection, digest):
    if not re.fullmatch(r'[a-f0-9]{64}',digest):
        raise ValueError('Invalid PDF digest')
    directory = documents.folder(root,collection)/'originals'
    path = directory/(digest+'.pdf')
    if directory.is_symlink() or path.is_symlink():
        raise ValueError('Unexpected original file symlink')
    return path


def bridge(root, path, body=None):
    connection = UnixConnection(Path(root)/'private/chat.sock')
    connection.timeout = 190
    try:
        connection.request('GET' if body is None else 'POST',path,
                           body=None if body is None else json.dumps(body).encode(),
                           headers={'Content-Type':'application/json'})
        response = connection.getresponse()
        result = json.loads(response.read(2*1024*1024))
        if response.status != 200:
            raise RuntimeError(result.get('error','AI semantic service failed'))
        return result
    except (OSError, json.JSONDecodeError) as exc:
        raise RuntimeError('AI 語意服務未連線，請啟動或更新本機 Chat bridge。原文預覽仍可使用。') from exc
    finally:
        connection.close()


def handle(handler):
    from .wiki.http import writable
    if not writable(handler):
        handler.json_response(403,{'error':'Use an allowed same-origin host'})
        return
    root = handler.store.path.parent
    url = urlsplit(handler.path)
    action = url.path.rsplit('/',1)[-1]
    params = parse_qs(url.query,keep_blank_values=True)
    try:
        if handler.command == 'GET' and action == 'models':
            handler.json_response(200,bridge(root,'/wiki/models'))
            return
        if handler.command == 'GET' and action == 'original':
            if set(params) != {'collection','sha256'} or any(len(v)!=1 for v in params.values()):
                raise ValueError('Provide collection and sha256')
            path = original_path(root,params['collection'][0],params['sha256'][0])
            if not path.is_file():
                handler.json_response(404,{'error':'Original PDF is unavailable'})
                return
            handler.send_response(200)
            handler.send_header('Content-Type','application/pdf')
            handler.send_header('Content-Length',str(path.stat().st_size))
            handler.send_header('Content-Disposition','inline; filename="source.pdf"')
            handler.send_header('X-Content-Type-Options','nosniff')
            handler.send_header('Cache-Control','private, max-age=31536000, immutable')
            handler.end_headers()
            with path.open('rb') as stream:
                while chunk := stream.read(65536):
                    handler.wfile.write(chunk)
            return
        if handler.command != 'POST' or action not in ('prepare','segment','cancel'):
            handler.json_response(404,{'error':'Unknown document operation'})
            return
        size = int(handler.headers.get('Content-Length','0'))
        if not 0 < size <= LIMIT:
            raise ValueError('Each upload supports 1 byte to 32 MiB')
        data = handler.rfile.read(size)
        if len(data) != size:
            raise ValueError('Incomplete upload')
        if action == 'prepare':
            if handler.headers.get_content_type() != 'application/pdf':
                raise ValueError('Expected application/pdf')
            if set(params) != {'collection','filename'} or any(len(v)!=1 for v in params.values()):
                raise ValueError('Provide collection and filename')
            filename = params['filename'][0]
            if not filename.lower().endswith('.pdf') or '/' in filename or '\\' in filename or len(filename)>240:
                raise ValueError('Use a PDF filename without directories')
            if not data.startswith(b'%PDF-'):
                raise ValueError('Invalid PDF file')
            digest = hashlib.sha256(data).hexdigest()
            path = original_path(root,params['collection'][0],digest)
            with tempfile.TemporaryDirectory(prefix='atlas-pdf-') as tmp:
                input_path = Path(tmp)/'input.pdf'
                input_path.write_bytes(data)
                result = extract_pdf(input_path,filename)
            # Content-addressed originals survive retry/reload. The graph is written only on apply.
            path.parent.mkdir(parents=True,exist_ok=True)
            if not path.exists():
                with tempfile.NamedTemporaryFile(dir=path.parent,delete=False) as file:
                    temporary = Path(file.name)
                    file.write(data)
                try:
                    os.replace(temporary,path)
                finally:
                    temporary.unlink(missing_ok=True)
            handler.json_response(200,result)
            return
        if handler.headers.get_content_type() != 'application/json':
            raise ValueError('Expected application/json')
        body = json.loads(data)
        if not isinstance(body,dict):
            raise ValueError('Expected a JSON object')
        if action == 'cancel':
            handler.json_response(200,bridge(root,'/documents/cancel',body))
            return
        rows = body.get('records')
        if not isinstance(rows,list) or not 1 <= len(rows) <= 100 or not all(isinstance(r,dict) for r in rows):
            raise ValueError('Semantic batch supports up to 100 passages and 50000 characters')
        for row in rows:
            documents.records_schema.validate(row,'preview')
            if row['kind'] != 'passage' or not row.get('locator',{}).get('spans'):
                raise ValueError('Semantic grouping requires original passages with source spans')
        if sum(len(r.get('text','')) for r in rows)>50000:
            raise ValueError('Semantic batch exceeds 50000 characters')
        if len({r.get('parent_id') for r in rows})!=1:
            raise ValueError('Semantic grouping stays within a section')
        result = bridge(root,'/documents/segment',dict(job_id=body.get('job_id'),model=body.get('model'),
                         passages=[dict(index=i,text=r['text'],heading=r['locator'].get('heading','')) for i,r in enumerate(rows)]))
        grouped = semantic_groups(rows,result['groups'])
        for row in grouped:
            documents.records_schema.validate(row,'preview')
        handler.json_response(200,{'records':grouped})
    except (ValueError,TypeError,KeyError) as exc:
        handler.json_response(400,{'error':str(exc)})
    except RuntimeError as exc:
        handler.json_response(503,{'error':str(exc)})
    except OSError:
        handler.json_response(503,{'error':'Document processing storage is unavailable'})
