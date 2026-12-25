import hashlib
import json
from pathlib import Path
import yaml

RULES = Path(__file__).resolve().parents[1] / "enterprise-ai-standards" / "rules.yaml"

def resolve(agent):
    data = yaml.safe_load(RULES.read_text(encoding="utf-8"))
    rules = []
    for rule in data["rules"]:
        if rule.get("mandatory") and not rule.get("enabled"):
            raise ValueError("Mandatory standard disabled: " + rule["id"])
        if rule.get("enabled") and ("all" in rule["agents"] or agent in rule["agents"]):
            rules.append(rule)
    snapshot = {"version": data["version"], "rules": rules}
    digest = hashlib.sha256(json.dumps(snapshot, sort_keys=True).encode()).hexdigest()
    snapshot["digest"] = "sha256:" + digest
    return snapshot
