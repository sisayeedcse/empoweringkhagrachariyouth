"""GET /api/health — Lightweight uptime endpoint."""

import os
import sys
from http.server import BaseHTTPRequestHandler

sys.path.insert(0, os.path.dirname(__file__))
from _db import is_postgres, send_json


class handler(BaseHTTPRequestHandler):
    def do_GET(self):
        send_json(
            self,
            200,
            {
                "ok": True,
                "project": "Empowering Khagrachari Youth",
                "storage": "PostgreSQL" if is_postgres() else "SQLite",
            },
        )
