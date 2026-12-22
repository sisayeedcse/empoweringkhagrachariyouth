"""Local classroom & verification server.

Serves static HTML/CSS/JS from ./public and dispatches /api/* requests to
the exact same Vercel Python serverless functions in ./api/*.py using SQLite
when DATABASE_URL is not configured.
"""

import importlib.util
import os
import sys
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse

ROOT_DIR = os.path.dirname(os.path.abspath(__file__))
PUBLIC_DIR = os.path.join(ROOT_DIR, "public")
API_DIR = os.path.join(ROOT_DIR, "api")


def load_api_module(endpoint: str):
    safe_name = endpoint.strip("/").replace("api/", "", 1)
    if not safe_name or "/" in safe_name or safe_name.startswith("_"):
        return None
    file_path = os.path.join(API_DIR, f"{safe_name}.py")
    if not os.path.isfile(file_path):
        return None
    spec = importlib.util.spec_from_file_location(f"api_{safe_name}", file_path)
    if not spec or not spec.loader:
        return None
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


class PortalHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=PUBLIC_DIR, **kwargs)

    def _dispatch_api(self, method: str) -> bool:
        parsed = urlparse(self.path)
        if not parsed.path.startswith("/api/"):
            return False
        mod = load_api_module(parsed.path)
        if not mod or not hasattr(mod, "handler"):
            self.send_error(404, "API endpoint not found")
            return True
        fn = getattr(mod.handler, f"do_{method}", None)
        if not fn:
            self.send_error(405, "Method not allowed")
            return True
        fn(self)
        return True

    def do_GET(self):
        if self._dispatch_api("GET"):
            return
        super().do_GET()

    def do_POST(self):
        if self._dispatch_api("POST"):
            return
        self.send_error(405, "Method not allowed")


class ReusableServer(ThreadingHTTPServer):
    allow_reuse_address = True


if __name__ == "__main__":
    port = int(os.environ.get("PORT", "8080"))
    server = ReusableServer(("127.0.0.1", port), PortalHandler)
    print(f"Empowering Khagrachari Youth portal running at http://127.0.0.1:{port}", flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nServer stopped.")
        server.server_close()
