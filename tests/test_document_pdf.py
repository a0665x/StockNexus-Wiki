"""PDF preparation, semantic coverage, original provenance and L1 routing regressions."""
import io
import json
from pathlib import Path
import shutil
import tempfile
import unittest
from email.message import Message
from types import SimpleNamespace
from unittest.mock import Mock, patch

from news_atlas import documents
from news_atlas.document_pdf import extract_pdf, merge_passages, semantic_groups
from news_atlas.document_processing import handle
from news_atlas.wiki.document_evidence import snapshot
from news_atlas.wiki.workspaces import resolve


def pdf_fixture():
    """A real two-page PDF with bookmarks, two companies and original paragraphs."""
    objects = [b'<< /Type /Catalog /Pages 2 0 R /Outlines 8 0 R >>',
               b'<< /Type /Pages /Kids [3 0 R 5 0 R] /Count 2 >>',
               b'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 7 0 R >> >> /Contents 4 0 R >>',
               b'',
               b'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 7 0 R >> >> /Contents 6 0 R >>',
               b'',b'<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
               b'<< /Type /Outlines /First 9 0 R /Last 10 0 R /Count 2 >>',
               b'<< /Title (NVIDIA) /Parent 8 0 R /Dest [3 0 R /Fit] /Next 10 0 R >>',
               b'<< /Title (AMD) /Parent 8 0 R /Dest [5 0 R /Fit] /Prev 9 0 R >>']
    for slot,company in [(3,'NVIDIA'),(5,'AMD')]:
        stream=(f'BT /F1 24 Tf 72 680 Td ({company}) Tj /F1 12 Tf 0 -70 Td '
                f'({company} reported revenue growth.) Tj 0 -60 Td '
                '(Management expects growth subject to customer demand.) Tj ET').encode()
        objects[slot]=b'<< /Length '+str(len(stream)).encode()+b' >>\nstream\n'+stream+b'\nendstream'
    data=b'%PDF-1.4\n'; offsets=[0]
    for index,obj in enumerate(objects,1):
        offsets.append(len(data));data+=f'{index} 0 obj\n'.encode()+obj+b'\nendobj\n'
    xref=len(data)
    data+=f'xref\n0 {len(offsets)}\n0000000000 65535 f \n'.encode()
    data+=b''.join(f'{offset:010d} 00000 n \n'.encode() for offset in offsets[1:])
    return data+f'trailer\n<< /Size {len(offsets)} /Root 1 0 R >>\nstartxref\n{xref}\n%%EOF\n'.encode()


@unittest.skipUnless(shutil.which('pdftotext') and shutil.which('pdftohtml'),'Poppler is required')
class PDFTests(unittest.TestCase):
    def setUp(self):
        temp=tempfile.TemporaryDirectory();self.addCleanup(temp.cleanup)
        self.root=Path(temp.name)/'data';self.path=Path(temp.name)/'report.pdf'
        self.path.write_bytes(pdf_fixture())
        self.prepared=extract_pdf(self.path,'report.pdf');self.rows=self.prepared['records']

    def apply(self,rows):
        return documents.import_stream(self.root,'research','reports',io.StringIO('\n'.join(map(json.dumps,rows))),False)

    def test_pdf_preserves_bookmarks_text_spans_and_schema(self):
        self.assertEqual(self.prepared['pages'],2)
        sections=[r for r in self.rows if r['kind']=='section']
        self.assertEqual([r['title'] for r in sections],['NVIDIA','AMD'])
        self.assertGreaterEqual(self.prepared['passages'],4)
        for row in self.rows:
            documents.records_schema.validate(row,'reports')
            if row['kind']=='passage':
                self.assertIn(row['parent_id'],{r['id'] for r in sections})
                for span in row['locator']['spans']:
                    self.assertTrue(row['text'][span['start']:span['end']])
        self.assertEqual(self.prepared,extract_pdf(self.path,'report.pdf'))

    def test_semantic_grouping_covers_exact_text_and_rejects_missing_or_cross_section(self):
        first=next(r for r in self.rows if r['kind']=='section')
        rows=[r for r in self.rows if r.get('parent_id')==first['id']]
        result=semantic_groups(rows,[dict(end=len(rows)-1,title='作者的成長判斷',topics=['營收'],instruments=['NASDAQ:NVDA'])])
        self.assertEqual(result[0]['text'],'\n\n'.join(r['text'] for r in rows))
        self.assertEqual(len(result[0]['locator']['spans']),len(rows))
        for groups in [[],[dict(end=-1,title='bad')],[dict(end=0,title='missing')],
                       [dict(end=len(rows),title='outside')]]:
            with self.assertRaises(ValueError):semantic_groups(rows,groups)
        with self.assertRaises(ValueError):
            merge_passages([r for r in self.rows if r['kind']=='passage'])

    def test_replacement_retires_members_but_preserves_pinned_history_and_stock_scope(self):
        first=next(r for r in self.rows if r['kind']=='section')
        passages=[r for r in self.rows if r.get('parent_id')==first['id']]
        for row in self.rows:
            if row['kind']=='passage':row['instruments']=['NASDAQ:NVDA' if row in passages else 'NASDAQ:AMD']
        self.apply(self.rows)
        documents.bind_source(self.root,'research','reports','NASDAQ:NVDA')
        documents.bind_source(self.root,'research','reports','NASDAQ:AMD')
        merged=merge_passages(passages)
        removed={r['id'] for r in passages}
        replacement=[r for r in self.rows if r['id'] not in removed]+[merged]
        replacement[0]['members']=[r['id'] for r in replacement[1:]]
        self.apply(replacement)
        visible=documents.query(self.root,'research')['nodes']
        self.assertNotIn(passages[-1]['id'],{r['id'] for r in visible})
        self.assertEqual(documents.query(self.root,'research','reports',passages[-1]['id'],1)['record']['text'],passages[-1]['text'])
        self.assertEqual(snapshot(self.root,'NASDAQ:NVDA'),([],[]))
        self.assertEqual(snapshot(self.root,'NASDAQ:AMD'),([],[]))
        selected=resolve(SimpleNamespace(root=self.root/'llm_wiki',data_root=self.root),{'collection':'research'})['instrument']
        rows,_=snapshot(self.root,selected)
        self.assertTrue(any(r['summary']==merged['text'] for r in rows))
        self.assertTrue(all(r['document']['document_id']==replacement[0]['id'] for r in rows))
        self.assertTrue(any('AMD' in r['summary'] for r in rows),'explicit collection selection includes all company tags')
        self.assertEqual(self.apply(replacement)['updated'],0)

    def request(self,action,data,content_type='application/pdf',query='collection=research&filename=report.pdf'):
        headers=Message();headers['Host']='localhost:8765';headers['Origin']='http://localhost:8765'
        headers['Content-Type']=content_type;headers['Content-Length']=str(len(data))
        handler=SimpleNamespace(command='POST',headers=headers,client_address=('127.0.0.1',1),
            store=SimpleNamespace(path=self.root/'news.sqlite3'),path='/api/documents/'+action+'?'+query,
            rfile=io.BytesIO(data),json_response=Mock())
        handle(handler)
        return handler.json_response.call_args.args

    def test_prepare_retries_share_original_and_leave_graph_unpublished(self):
        for _ in range(2):
            status,result=self.request('prepare',pdf_fixture())
            self.assertEqual(status,200,result)
        self.assertEqual(len(list(self.root.rglob('*.pdf'))),1)
        self.assertFalse(list(self.root.rglob('*.sqlite3')))
        self.assertEqual(self.request('prepare',b'not pdf')[0],400)
        self.assertEqual(self.request('prepare',pdf_fixture(),query='collection=research&filename=../report.pdf')[0],400)

    def test_http_segment_validates_the_model_and_preserves_original(self):
        parent=next(r['id'] for r in self.rows if r['kind']=='section')
        rows=[r for r in self.rows if r.get('parent_id')==parent]
        payload=json.dumps(dict(records=rows,model='fixture',job_id='a'*32)).encode()
        with patch('news_atlas.document_processing.bridge',return_value={'groups':[dict(end=len(rows)-1,title='Growth',topics=['Revenue'],instruments=['NASDAQ:NVDA'])]}):
            status,result=self.request('segment',payload,'application/json','')
        self.assertEqual(status,200,result)
        self.assertEqual(result['records'][0]['text'],'\n\n'.join(r['text'] for r in rows))
        with patch('news_atlas.document_processing.bridge',return_value={'groups':[dict(end=0,title='Incomplete')]}):
            self.assertEqual(self.request('segment',payload,'application/json','')[0],400)

    def test_original_pdf_read_and_unchanged_passage_provenance(self):
        status,result=self.request('prepare',pdf_fixture())
        digest=result['records'][0]['original_sha256']
        headers=Message();headers['Host']='localhost:8765'
        output=io.BytesIO()
        handler=SimpleNamespace(command='GET',headers=headers,client_address=('127.0.0.1',1),
            store=SimpleNamespace(path=self.root/'news.sqlite3'),
            path='/api/documents/original?collection=research&sha256='+digest,
            send_response=Mock(),send_header=Mock(),end_headers=Mock(),wfile=output,json_response=Mock())
        handle(handler)
        handler.send_response.assert_called_once_with(200)
        self.assertEqual(output.getvalue(),pdf_fixture())
        self.apply(self.rows)
        passage=next(r for r in self.rows if r['kind']=='passage')
        old_digest=passage['original_sha256']
        self.apply([{**passage,'original_sha256':'b'*64}])
        saved=next(r for r in documents.query(self.root,'research')['nodes'] if r['id']==passage['id'])
        self.assertEqual((saved['revision'],saved['original_sha256']),(1,old_digest))


if __name__=='__main__':unittest.main()
