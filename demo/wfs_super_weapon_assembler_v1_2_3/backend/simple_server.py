from http.server import SimpleHTTPRequestHandler, HTTPServer
from pathlib import Path
import os

ROOT = Path(__file__).resolve().parents[1]
FRONTEND = ROOT / "frontend"

class Handler(SimpleHTTPRequestHandler):
    def translate_path(self, path):
        if path == "/":
            path = "/index.html"
        return str(FRONTEND / path.lstrip("/"))
    def end_headers(self):
        self.send_header("Cache-Control","no-store, no-cache, must-revalidate, max-age=0")
        super().end_headers()

if __name__ == "__main__":
    os.chdir(FRONTEND)
    print("WFS Super Weapon Assembler v0.6 running at http://127.0.0.1:5000")
    HTTPServer(("127.0.0.1",5000),Handler).serve_forever()
