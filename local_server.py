"""Local preview server mirroring the Vercel api.index:handler entrypoint."""

import os
from http.server import ThreadingHTTPServer

from api.index import handler as PortalHandler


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
