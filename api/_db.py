"""Minimal dual-mode SQL adapter for Vercel (PostgreSQL) & local development (SQLite)."""

import json
import os
import sqlite3
from datetime import datetime, timezone

DATABASE_URL = os.environ.get("DATABASE_URL", "").strip()


def is_postgres() -> bool:
    return bool(DATABASE_URL and DATABASE_URL.startswith(("postgres://", "postgresql://")))


def _sqlite_path() -> str:
    if os.environ.get("VERCEL") == "1":
        return "/tmp/khagrachari_messages.db"
    base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    data_dir = os.path.join(base_dir, "local_data")
    os.makedirs(data_dir, exist_ok=True)
    return os.path.join(data_dir, "khagrachari_messages.db")


def _connect():
    if is_postgres():
        import psycopg  # type: ignore
        return psycopg.connect(DATABASE_URL)
    return sqlite3.connect(_sqlite_path())


def save_message(name: str, email: str, role: str, message: str) -> None:
    pg = is_postgres()
    id_col = "SERIAL PRIMARY KEY" if pg else "INTEGER PRIMARY KEY AUTOINCREMENT"
    create_sql = f"""CREATE TABLE IF NOT EXISTS contact_messages (
        id {id_col},
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        role TEXT NOT NULL,
        message TEXT NOT NULL,
        created_at TEXT NOT NULL
    )"""
    insert_sql = (
        "INSERT INTO contact_messages (name, email, role, message, created_at) "
        + ("VALUES (%s, %s, %s, %s, %s)" if pg else "VALUES (?, ?, ?, ?, ?)")
    )
    now = datetime.now(timezone.utc).isoformat()
    with _connect() as conn:
        cur = conn.cursor()
        cur.execute(create_sql)
        cur.execute(insert_sql, (name, email, role, message, now))
        conn.commit()


def read_json(handler) -> dict:
    length = int(handler.headers.get("Content-Length", "0") or "0")
    if length <= 0 or length > 65536:
        return {}
    return json.loads(handler.rfile.read(length).decode("utf-8", errors="replace"))


def send_json(handler, status: int, payload: dict) -> None:
    body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
    handler.send_response(status)
    handler.send_header("Content-Type", "application/json; charset=utf-8")
    handler.send_header("Content-Length", str(len(body)))
    handler.send_header("Cache-Control", "no-store")
    handler.end_headers()
    handler.wfile.write(body)
