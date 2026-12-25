"""Exercice l'API HTTP, sans GitHub Copilot."""
from pathlib import Path
import httpx

root = Path(__file__).resolve().parent
for name in ("sample_bad.py", "sample_fixed.py"):
    code = (root / "samples" / name).read_text(encoding="utf-8")
    response = httpx.post("http://127.0.0.1:8000/executions", json={"agent": "code-review-agent", "code": code}, timeout=30)
    response.raise_for_status()
    data = response.json()
    print(f"{name}: {data['status']} / {len(data['findings'])} finding(s) / executionId={data['executionId']}")
    for finding in data["findings"]:
        print("  ", finding["rule"], "ligne", finding["line"], finding["message"])
