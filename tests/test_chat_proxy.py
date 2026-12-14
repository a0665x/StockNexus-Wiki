import unittest
from types import SimpleNamespace
from unittest.mock import patch
from news_atlas import chat_proxy
from news_atlas.wiki.http import writable
from news_atlas.openapi import specification
class Fake:
    client_address=('127.0.0.1',12345)
    command='POST'
    path='/api/chat/session'
    def __init__(self,headers):self.headers=headers;self.result=None
    def json_response(self,status,body):self.result=(status,body)
class ChatBoundaryTests(unittest.TestCase):
    @patch.dict('os.environ', {'NEWS_ATLAS_WIKI_ORIGINS': ''})
    def test_local_launcher_uses_only_the_bound_port(self):
        server = SimpleNamespace(server_port=18923)
        origins = specification(server.server_port)['paths']['/api/chat/session']['post']['parameters'][0]['schema']['enum']
        self.assertEqual(origins, ['http://127.0.0.1:18923', 'http://localhost:18923'])
        for host, origin, allowed in [
            ('localhost:18923', 'http://localhost:18923', True),
            ('127.0.0.1:18923', 'http://127.0.0.1:18923', True),
            ('localhost:18923', 'http://localhost:8765', False),
            ('localhost:8765', 'http://localhost:8765', False),
            ('example.com:18923', 'http://example.com:18923', False),
        ]:
            with self.subTest(host=host, origin=origin):
                h=Fake({'Host':host,'Origin':origin})
                h.server=server
                self.assertEqual(writable(h),allowed)
                # Unknown action reaches routing only after the local origin check.
                h.path='/api/chat/unknown'
                chat_proxy.handle(h)
                self.assertEqual(h.result[0],404 if allowed else 403)
    def test_other_origin_cannot_use_local_login(self):
        for headers in [{'Host':'127.0.0.1:8765','Origin':'https://evil.example'}, {'Host':'127.0.0.1:8765'}, {'Host':'example.com','Origin':'http://example.com'}, {'Host':'localhost:8765','Origin':'http://localhost:8765','Sec-Fetch-Site':'cross-site'}]:
            h=Fake(headers);chat_proxy.handle(h);self.assertEqual(h.result[0],403)
    def test_remote_peer_cannot_spoof_loopback_host(self):
        h=Fake({'Host':'localhost:8765','Origin':'http://localhost:8765'});h.client_address=('203.0.113.12',1);chat_proxy.handle(h);self.assertEqual(h.result[0],403)
    def test_mcp_is_not_exposed_through_browser_proxy(self):
        h=Fake({'Host':'localhost:8765','Origin':'http://localhost:8765'});h.path='/api/chat/tool';chat_proxy.handle(h);self.assertEqual(h.result[0],404)
