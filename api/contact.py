"""POST /api/contact — Partner, IEEE Reviewer & Community Inquiries."""

import os
import sys
from http.server import BaseHTTPRequestHandler

sys.path.insert(0, os.path.dirname(__file__))
from _db import read_json, save_message, send_json


class handler(BaseHTTPRequestHandler):
    def do_POST(self):
        try:
            body = read_json(self)
            name = str(body.get("name", "")).strip()
            email = str(body.get("email", "")).strip()
            role = str(body.get("role", "")).strip()
            message = str(body.get("message", "")).strip()

            if len(name) < 2 or "@" not in email or not role or len(message) < 4:
                send_json(self, 400, {"ok": False, "error": "Please enter your name, a valid email, and a message."})
                return

            save_message(name[:120], email[:140], role[:80], message[:1000])
            send_json(
                self,
                201,
                {"ok": True, "message": "Thank you for connecting! Our IEEE CS PU SBC team has received your note."},
            )
        except Exception as exc:
            send_json(self, 500, {"ok": False, "error": str(exc)})
