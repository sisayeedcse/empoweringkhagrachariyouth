"""Unified Vercel Python Entrypoint (api.index:handler).

Handles:
- GET  /api/health   -> Uptime & storage status
- POST /api/contact  -> Partner / IEEE Reviewer / Community messages
- GET  /*            -> Fallback static serving from ./public if routed here
"""

import mimetypes
import os
import sys
from http.server import BaseHTTPRequestHandler
from urllib.parse import urlparse

sys.path.insert(0, os.path.dirname(__file__))
from _db import is_postgres, read_json, save_message, send_json

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUBLIC_DIR = os.path.realpath(os.path.join(ROOT_DIR, "public"))


def _serve_public_file(req: BaseHTTPRequestHandler, url_path: str) -> None:
    rel = url_path.lstrip("/") or "index.html"
    candidate = os.path.realpath(os.path.join(PUBLIC_DIR, rel))
    if not (candidate == PUBLIC_DIR or candidate.startswith(PUBLIC_DIR + os.sep)):
        send_json(req, 403, {"ok": False, "error": "Forbidden"})
        return
    if os.path.isdir(candidate):
        candidate = os.path.join(candidate, "index.html")
    if not os.path.isfile(candidate):
        send_json(req, 404, {"ok": False, "error": "Not found"})
        return

    ctype, _ = mimetypes.guess_type(candidate)
    if not ctype:
        ctype = "application/octet-stream"
    if ctype.startswith(("text/", "application/javascript", "application/json")):
        ctype += "; charset=utf-8"

    with open(candidate, "rb") as f:
        data = f.read()

    req.send_response(200)
    req.send_header("Content-Type", ctype)
    req.send_header("Content-Length", str(len(data)))
    req.end_headers()
    req.wfile.write(data)


class handler(BaseHTTPRequestHandler):
    def do_GET(self):
        path = urlparse(self.path).path.rstrip("/") or "/"
        if path == "/api/health":
            send_json(
                self,
                200,
                {
                    "ok": True,
                    "project": "Empowering Khagrachari Youth",
                    "storage": "PostgreSQL" if is_postgres() else "SQLite",
                },
            )
            return
        _serve_public_file(self, path)

    def do_POST(self):
        path = urlparse(self.path).path.rstrip("/")
        if path != "/api/contact":
            send_json(self, 404, {"ok": False, "error": "Endpoint not found"})
            return
        try:
            body = read_json(self)
            name = str(body.get("name", "")).strip()
            email = str(body.get("email", "")).strip()
            role = str(body.get("role", "")).strip()
            message = str(body.get("message", "")).strip()

            if len(name) < 2 or "@" not in email or not role or len(message) < 4:
                send_json(
                    self,
                    400,
                    {"ok": False, "error": "Please enter your name, a valid email, and a message."},
                )
                return

            save_message(name[:120], email[:140], role[:80], message[:1000])
            send_json(
                self,
                201,
                {"ok": True, "message": "Thank you for connecting! Our IEEE CS PU SBC team has received your note."},
            )
        except Exception as exc:
            send_json(self, 500, {"ok": False, "error": str(exc)})
