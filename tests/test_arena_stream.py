import http.client
import socket
import tempfile
import threading
import types
import unittest
from pathlib import Path
from http.server import ThreadingHTTPServer
from server import Handler


class ArenaStreamTests(unittest.TestCase):
    def test_proxy_flushes_first_event_before_bridge_finishes(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            (root / 'private').mkdir()
            listener = socket.socket(socket.AF_UNIX)
            listener.bind(str(root / 'private/chat.sock'))
            listener.listen(1)
            release = threading.Event()
            def bridge():
                client, _ = listener.accept()
                with client:
                    client.recv(4096)
                    client.sendall(b'HTTP/1.0 200 OK\r\nContent-Type: text/event-stream\r\n\r\ndata: {"first":true}\n\n')
                    release.wait(5)
                    client.sendall(b'data: {"last":true}\n\n')
            worker = threading.Thread(target=bridge, daemon=True)
            worker.start()
            server = ThreadingHTTPServer(('127.0.0.1', 0), Handler)
            server.store = types.SimpleNamespace(data_root=root, path=root/'news.sqlite3')
            threading.Thread(target=server.serve_forever, daemon=True).start()
            conn = http.client.HTTPConnection('127.0.0.1', server.server_port, timeout=2)
            try:
                conn.request('GET', '/api/arena/events?id=11111111-1111-4111-8111-111111111111', headers={'Host':'127.0.0.1:8765'})
                response = conn.getresponse()
                self.assertEqual(response.status, 200)
                self.assertEqual(response.getheader('Content-Type'), 'text/event-stream')
                self.assertIn(b'"first":true', response.readline())
                self.assertFalse(release.is_set())
                release.set()
                self.assertIn(b'"last":true', response.read())
            finally:
                release.set()
                conn.close()
                server.shutdown()
                server.server_close()
                worker.join(5)
                listener.close()
