#!/usr/bin/env python3
# Serves the page on localhost:8643 and keeps a copy of every recording in data/.
import http.server, os, re, socket, threading

ROOT = os.path.dirname(os.path.abspath(__file__))
WRITABLE = re.compile(r'/data/[\w-]+\.(json|wav)')  # nothing else on disk can be written
os.makedirs(os.path.join(ROOT, 'data'), exist_ok=True)

class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k): super().__init__(*a, directory=ROOT, **k)

    def end_headers(self):
        self.send_header('Cache-Control', 'no-cache'); super().end_headers()

    def do_PUT(self):  # other sites can't call this: a cross-origin PUT needs a CORS preflight, which this server never allows
        n = int(self.headers.get('Content-Length') or 0)
        if not WRITABLE.fullmatch(self.path) or not 0 < n < 20_000_000: return self.send_error(403)
        p = os.path.join(ROOT, self.path.lstrip('/'))
        with open(p + '.tmp', 'wb') as f: f.write(self.rfile.read(n))
        os.replace(p + '.tmp', p)  # a crash mid-write never leaves half a file
        self.send_response(204); self.end_headers()

class V6(http.server.ThreadingHTTPServer): address_family = socket.AF_INET6

print('Stereo tuner on http://localhost:8643 (recordings are saved in data/)', flush=True)
# This Mac only, over IPv6 and IPv4. Never the network: the server writes files.
threading.Thread(target=V6(('::1', 8643), Handler).serve_forever, daemon=True).start()
http.server.ThreadingHTTPServer(('127.0.0.1', 8643), Handler).serve_forever()
