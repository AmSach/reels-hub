"""Lightweight unified HTTP server for Creative Code Reels Hub.

Serves E:\\creative-code-reels over localhost with clean MIME types,
routes "/" directly to the cinematic home page (/hub/index.html),
and exposes /health, /ready, and /metrics endpoints.
"""

from __future__ import annotations

import functools
import http.server
import json
import mimetypes
import os
import sys
import time
from pathlib import Path
from typing import Any

# Step 1: Register modern web MIME types so fonts, modules, and atlases load cleanly.
mimetypes.add_type("font/woff2", ".woff2")
mimetypes.add_type("image/webp", ".webp")
mimetypes.add_type("application/javascript", ".mjs")
mimetypes.add_type("video/mp4", ".mp4")

REPO_ROOT = Path(__file__).resolve().parent.parent
START_TIME = time.monotonic()
REQUEST_COUNT = 0


class ReelsRequestHandler(http.server.SimpleHTTPRequestHandler):
    """HTTP handler serving the unified hub at / and all 11 reels under their folders."""

    def do_GET(self) -> None:
        global REQUEST_COUNT
        REQUEST_COUNT += 1
        clean_path = self.path.split("?", 1)[0]

        if clean_path == "/":
            self.path = "/hub/index.html"
            super().do_GET()
            return

        if clean_path in ("/health", "/ready"):
            payload = {
                "status": "ok",
                "hub_ready": (REPO_ROOT / "hub" / "index.html").is_file(),
                "her_garden_built": (REPO_ROOT / "her-garden" / "dist" / "index.html").is_file(),
                "uptime_sec": round(time.monotonic() - START_TIME, 2),
            }
            self._send_json(payload)
            return

        if clean_path == "/metrics":
            payload = {
                "requests_total": REQUEST_COUNT,
                "uptime_sec": round(time.monotonic() - START_TIME, 2),
                "reels_root": str(REPO_ROOT),
            }
            self._send_json(payload)
            return

        super().do_GET()

    def _send_json(self, payload: dict[str, Any], status_code: int = 200) -> None:
        body = json.dumps(payload, indent=2).encode("utf-8")
        self.send_response(status_code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def end_headers(self) -> None:
        # Allow local iframe embedding seamlessly.
        self.send_header("X-Frame-Options", "SAMEORIGIN")
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def log_message(self, format: str, *args: Any) -> None:
        # Keep stdout structured and concise.
        sys.stdout.write(f"[hub] {self.address_string()} - {format % args}\n")
        sys.stdout.flush()


def main() -> None:
    host = os.environ.get("REELS_HOST", "127.0.0.1")
    port = int(os.environ.get("REELS_PORT", "8765"))
    handler = functools.partial(ReelsRequestHandler, directory=str(REPO_ROOT))
    server = http.server.ThreadingHTTPServer((host, port), handler)
    print(f"[hub] Creative Code Reels Hub listening on http://{host}:{port}/", flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\n[hub] Shutting down cleanly.", flush=True)
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
