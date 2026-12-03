"""Stable Wiki identities for explicit document and mixed research selections.

The input definition is immutable. Changing either selector opens another Wiki;
no source database or existing stock Wiki is merged or overwritten.
"""
import contextlib
import json
import sqlite3
from pathlib import Path

from .store import WikiStore, digest, encode, folder_name, instrument
from .. import documents


def inputs(root, ident):
    if not ident.startswith('RESEARCH:'):
        return None
    path = Path(root)/'llm_wiki'/folder_name(ident)/'wiki.sqlite3'
    if not path.is_file():
        raise ValueError('Unknown research Wiki')
    with contextlib.closing(sqlite3.connect(path.resolve().as_uri()+'?mode=ro', uri=True)) as db:
        row = db.execute("SELECT value FROM metadata WHERE key='research_inputs'").fetchone()
    if not row:
        raise ValueError('Research Wiki has no input definition')
    return json.loads(row[0])


def resolve(service, body):
    stock = body.get('stock') or None
    if stock:
        instrument(stock)
        if stock.startswith('RESEARCH:'):
            raise ValueError('Select a stock as the news input')
        available = {row['instrument'] for row in service.news_catalog()}
        available.update(s.instrument for s in service.stores() if not s.instrument.startswith('RESEARCH:'))
        if stock not in available:
            raise ValueError('Unknown stock database')
    collection = body.get('collection')
    documents.folder(service.data_root, collection)
    catalog = documents.query(service.data_root)['collections']
    if collection not in {row['id'] for row in catalog}:
        raise ValueError('Unknown document collection')
    definition = {'stock':stock, 'collection':collection}
    ident = 'RESEARCH:'+digest(definition)[:20].upper()
    store = WikiStore(service.root, ident)
    with store.connection() as db:
        db.execute("INSERT OR IGNORE INTO metadata VALUES ('research_inputs',?)", (encode(definition),))
        actual = json.loads(db.execute("SELECT value FROM metadata WHERE key='research_inputs'").fetchone()[0])
        if actual != definition:
            raise ValueError('Research Wiki identity collision')
    return {'instrument':ident, 'inputs':definition, 'label':label(definition)}


def label(definition):
    return ' + '.join(x for x in (definition.get('stock'), definition['collection']) if x)
