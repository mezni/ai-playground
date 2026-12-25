"""Small persistence adapter: PostgreSQL for Compose, SQLite for local tests."""
import os
import sqlite3
from contextlib import contextmanager

DDL = [
 "CREATE TABLE IF NOT EXISTS agents (name TEXT PRIMARY KEY, version TEXT NOT NULL, owner TEXT NOT NULL, visibility TEXT NOT NULL, status TEXT NOT NULL, capabilities TEXT NOT NULL)",
 "CREATE TABLE IF NOT EXISTS grants (team TEXT NOT NULL, agent TEXT NOT NULL, action TEXT NOT NULL, PRIMARY KEY(team,agent,action))",
 "CREATE TABLE IF NOT EXISTS executions (id TEXT PRIMARY KEY, agent TEXT NOT NULL, team TEXT NOT NULL, environment TEXT NOT NULL, status TEXT NOT NULL, started_at TEXT NOT NULL, finished_at TEXT, duration_ms INTEGER, result TEXT, standards_snapshot TEXT)",
 "CREATE TABLE IF NOT EXISTS audit (id TEXT PRIMARY KEY, event TEXT NOT NULL, execution_id TEXT, agent TEXT, team TEXT, decision TEXT, reason TEXT, created_at TEXT NOT NULL)",
]

@contextmanager
def connect():
    url = os.getenv("DATABASE_URL", "sqlite:///demo.db")
    if url.startswith("postgresql://"):
        import psycopg
        with psycopg.connect(url) as db:
            yield db
    else:
        path = url.removeprefix("sqlite:///")
        db = sqlite3.connect(path)
        try:
            yield db
            db.commit()
        finally:
            db.close()

def run(db, sql, params=()):
    if os.getenv("DATABASE_URL", "sqlite:///demo.db").startswith("postgresql://"):
        sql = sql.replace("?", "%s")
    return db.execute(sql, params)

def initialize():
    with connect() as db:
        for stmt in DDL: run(db,stmt)
        seed = [
          ("code-review-agent", "0.1.0", "developer-productivity", "enterprise", "published", '["code-review"]'),
          ("security-agent", "0.1.0", "developer-productivity", "shared", "published", '["security-scan"]'),
          ("python-api-agent", "0.1.0", "backend", "private", "published", '["python-api-review"]'),
        ]
        for a in seed:
            run(db,"INSERT INTO agents VALUES (?,?,?,?,?,?) ON CONFLICT(name) DO NOTHING",a)
        for team, agent in [("backend",x[0]) for x in seed]+[("frontend", "code-review-agent"),("frontend","security-agent")]:
            for action in ("discover","execute"):
                run(db,"INSERT INTO grants VALUES (?,?,?) ON CONFLICT(team,agent,action) DO NOTHING",(team,agent,action))
