"""Agent indépendant : entrée/sortie JSON sur stdin/stdout, sans import de la plateforme."""
import json
import re
import sys


def review(payload):
    code = payload["code"]
    rules = {r["id"]: r for r in payload["rules"] if r.get("enabled")}
    findings = []
    for number, line in enumerate(code.splitlines(), 1):
        if "SEC-001" in rules and re.search(r"\b(?:API_KEY|SECRET_KEY)\s*=\s*(['\"])[^'\"]+\1", line):
            findings.append({"rule": "SEC-001", "severity": "high", "line": number,
                             "message": "Cle potentiellement codee en dur (controle demonstratif)."})
        if "QUAL-001" in rules and "TODO" in line:
            findings.append({"rule": "QUAL-001", "severity": "low", "line": number,
                             "message": "Marqueur TODO present."})
    return {"status": "succeeded", "findings": findings}


if __name__ == "__main__":
    try:
        print(json.dumps(review(json.load(sys.stdin))))
    except Exception as exc:
        print(json.dumps({"status": "failed", "error": str(exc)}))
        sys.exit(1)
