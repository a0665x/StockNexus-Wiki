"""Taiwan Graph → Wiki contract. No live network, account, or production database."""
from pathlib import Path
import tempfile
import unittest

from news_atlas.graph_storage import GraphRepository
from news_atlas.search import normalize_request, query_key
from news_atlas.wiki.compiler import WikiService
from scripts.update_tw_stocks import build
from scripts.update_us_stocks import build as build_us
from test_server import row


class TaiwanMarketTests(unittest.TestCase):
    def test_exchange_identity_is_not_the_rss_region(self):
        for ident, term in [('TWSE:2330','台積電'),('TPEX:6488','環球晶'),('TWSE:0050','0050')]:
            request=normalize_request({'instrument':ident,'sources':['google','yahoo']})
            self.assertEqual((request['ticker'],request['query'],request['rss_region']),
                             (ident.split(':')[1],term,'TW'))
        request=normalize_request({'ticker':'twse:2330','sources':['google'],'query':'TSMC','rss_region':'US'})
        self.assertEqual((request['instrument'],request['query'],request['rss_region']),('TWSE:2330','TSMC','US'))
        request=normalize_request({'instrument':'NYSE:TSM','sources':['massive'],'rss_region':'TW'})
        self.assertEqual(request['ticker'],'TSM')

    def test_invalid_exchange_and_massive_are_rejected_before_search(self):
        for case in [{'instrument':'TPEX:2330'}, {'instrument':'TWSE:6488'},
                     {'instrument':'TWSE:TSM'}, {'instrument':'TWSE:2330','ticker':'NYSE:TSM'},
                     {'instrument':'TWSE:2330','sources':['google','massive']}]:
            with self.subTest(case=case),self.assertRaises(ValueError):
                normalize_request({'sources':['google'],**case})

    def test_taiwan_catalog_and_wiki_preview_keep_adr_separate(self):
        with tempfile.TemporaryDirectory() as tmp:
            news=GraphRepository(Path(tmp)/'data/news.sqlite3')
            wiki=WikiService(news,start_worker=False)
            for ident,title in [('NYSE:TSM','TSM'),('TWSE:2330','台積電'),('TPEX:6488','環球晶')]:
                req=normalize_request({'instrument':ident,'sources':['google'],'rss_region':'TW'})
                article=row('google',title+' quarterly results',suffix=req['ticker'])
                news.for_query(req).save('google',query_key('google',req['query'],'TW'),[article],[])
            self.assertEqual({s['instrument'] for s in wiki.news_catalog()},{'TWSE:2330','NYSE:TSM','TPEX:6488'})
            for ident in ['TPEX:6488','TWSE:2330']:
                plan=wiki.plan({'instrument':ident,'model':'fixture','strategy':'root','news_db':True})
                self.assertTrue(plan['plan_id'])
            with self.assertRaises(ValueError):
                news.for_query({'ticker':'2330','instrument':'NYSE:2330'})
            self.assertIn('TWSE:2330',{s['instrument'] for s in wiki.news_catalog()})

    def test_us_directory_handles_exchanges_and_ignores_test_issues(self):
        def feed(url):
            data = ('Symbol|Test Issue\nNVDA|N\nDUMMY|Y' if url.endswith('/nasdaqlisted.txt')
                    else 'ACT Symbol|Test Issue|Exchange\nTSM|N|N\nBRK.B|N|N\nSPY|N|P')
            return data+'\nFile Creation Time: 1223202603:02|'
        self.assertEqual(build_us(feed)['stocks'], {'NVDA':'NASDAQ','TSM':'NYSE','SPY':'ARCA','BRK.B':'NYSE'})
        with self.assertRaises(ValueError):
            build_us(lambda url:feed(url).replace('TSM','NVDA'))
        with self.assertRaises(ValueError):
            build_us(lambda url:feed(url).split('File Creation')[0])

    def test_directory_update_rejects_duplicate_codes(self):
        def collision(url):
            return [{'Date':'1151223','SecuritiesCompanyCode':'2330','CompanyAbbreviation':'錯誤',
                     '出表日期':'1151223','公司代號':'2330','公司簡稱':'台積電'}]
        with self.assertRaises(ValueError):
            build(collision)
