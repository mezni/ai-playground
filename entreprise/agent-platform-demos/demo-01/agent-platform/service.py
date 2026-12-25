"""Noyau minimal : catalogue, politique, standards, execution et audit."""
import json
import os
from pathlib import Path
import sqlite3
import subprocess
import sys
import uuid
from datetime import datetime, timezone

import yaml

ROOT = Path(__file__).resolve().parents[1]
DATA = Path(os.environ.get("DEMO_DB", str(ROOT / "demo.db")))


def agents():
    return [a for a in json.loads((ROOT / "agent-platform/agents.json").read_text(encoding="utf-8"))["agents"] if a["enabled"]]


def standards():
    data = yaml.safe_load((ROOT / "enterprise-ai-standards/rules.yaml").read_text(encoding="utf-8"))
    for rule in data["rules"]:
        if rule.get("mandatory") and not rule.get("enabled"):
            raise ValueError("Une regle obligatoire ne peut pas etre desactivee: " + rule["id"])
    return data


def init_db():
    DATA.parent.mkdir(parents=True, exist_ok=True)
    with sqlite3.connect(DATA) as db:
        db.execute("CREATE TABLE IF NOT EXISTS executions (id TEXT PRIMARY KEY, created_at TEXT, agent TEXT, status TEXT, rules_version TEXT, result TEXT)")


def invoke(agent_name, code, user="demo-developer"):
    if not isinstance(code, str) or not code.strip() or len(code) > 100_000:
        raise ValueError("Le code doit contenir entre 1 et 100000 caracteres")
    selected = next((a for a in agents() if a["name"] == agent_name), None)
    if selected is None:
        raise ValueError("Agent inconnu ou desactive")
    # Politique volontairement minimale : identité de demo et permission lecture seule.
    if user != "demo-developer" or "source.read" not in selected["permissions"]:
        raise PermissionError("Execution non autorisee")
    rules = standards()
    entry = (ROOT / selected["entrypoint"]).resolve()
    if not entry.is_relative_to((ROOT / "code-review-agent").resolve()) or not entry.is_file():
        raise ValueError("Point d'entree agent invalide")
    execution_id = str(uuid.uuid4())
    payload = {"code": code, "rules": rules["rules"]}
    try:
        completed = subprocess.run([sys.executable, str(entry)], input=json.dumps(payload),
                                   capture_output=True, text=True, timeout=15, cwd=str(ROOT), check=True)
        result = json.loads(completed.stdout)
        status = result.get("status", "failed")
    except (subprocess.TimeoutExpired, subprocess.CalledProcessError, json.JSONDecodeError) as exc:
        status, result = "failed", {"status": "failed", "error": type(exc).__name__}
    init_db()
    with sqlite3.connect(DATA) as db:
        db.execute("INSERT INTO executions VALUES (?,?,?,?,?,?)", (
            execution_id, datetime.now(timezone.utc).isoformat(), agent_name,
            status, str(rules["version"]), json.dumps(result)))
    return {"executionId": execution_id, "agent": agent_name,
            "standardsVersion": str(rules["version"]), **result}


def execution(execution_id):
    init_db()
    with sqlite3.connect(DATA) as db:
        row = db.execute("SELECT id, created_at, agent, status, rules_version, result FROM executions WHERE id=?", (execution_id,)).fetchone()
    if not row:
        raise ValueError("Execution introuvable")
    return {"executionId": row[0], "createdAt": row[1], "agent": row[2], "status": row[3],
            "standardsVersion": row[4], "result": json.loads(row[5])}
