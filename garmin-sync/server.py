"""Kleiner Sync-Server für die Tri-Planer-App.

GET /snapshot  (Header: Authorization: Bearer <APP_TOKEN>)
→ liefert die aktuellen Garmin-Daten als JSON, höchstens alle REFRESH_MINUTES neu geladen.

Start:  python server.py
"""
from __future__ import annotations

import hmac
import json
import os
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

from sync import build_snapshot, connect, load_env

load_env()
APP_TOKEN = os.getenv("APP_TOKEN", "")
ORIGIN = os.getenv("ALLOWED_ORIGIN", "*")
PORT = int(os.getenv("PORT", "8787"))
REFRESH = int(os.getenv("REFRESH_MINUTES", "30")) * 60

if not APP_TOKEN or APP_TOKEN == "bitte-aendern":
    raise SystemExit("Bitte APP_TOKEN in garmin-sync/.env setzen.")

_lock = threading.Lock()
_cache: dict = {"at": 0.0, "body": b""}
_client = connect()  # beim Start einloggen (fragt ggf. nach MFA)


def snapshot() -> bytes:
    global _client
    with _lock:
        if time.time() - _cache["at"] > REFRESH or not _cache["body"]:
            try:
                snap = build_snapshot(_client)
            except Exception:
                _client = connect()  # Tokens abgelaufen → neu verbinden
                snap = build_snapshot(_client)
            _cache["body"] = json.dumps(snap, ensure_ascii=False).encode()
            _cache["at"] = time.time()
        return _cache["body"]


class Handler(BaseHTTPRequestHandler):
    def _cors(self) -> None:
        self.send_header("Access-Control-Allow-Origin", ORIGIN)
        self.send_header("Access-Control-Allow-Headers", "Authorization")
        self.send_header("Access-Control-Allow-Methods", "GET, OPTIONS")

    def do_OPTIONS(self) -> None:  # noqa: N802
        self.send_response(204)
        self._cors()
        self.end_headers()

    def do_GET(self) -> None:  # noqa: N802
        if self.path.rstrip("/") == "/health":
            self.send_response(200)
            self._cors()
            self.end_headers()
            self.wfile.write(b"ok")
            return
        if self.path.split("?")[0].rstrip("/") != "/snapshot":
            self.send_error(404)
            return
        auth = self.headers.get("Authorization", "")
        if not hmac.compare_digest(auth, f"Bearer {APP_TOKEN}"):
            self.send_response(401)
            self._cors()
            self.end_headers()
            return
        try:
            body = snapshot()
        except Exception as e:
            self.send_response(502)
            self._cors()
            self.end_headers()
            self.wfile.write(f"Garmin-Fehler: {type(e).__name__}".encode())
            return
        self.send_response(200)
        self._cors()
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, fmt: str, *args) -> None:
        print("%s %s" % (self.address_string(), fmt % args))


if __name__ == "__main__":
    print(f"Tri-Planer Sync läuft auf http://0.0.0.0:{PORT}/snapshot")
    ThreadingHTTPServer(("0.0.0.0", PORT), Handler).serve_forever()
