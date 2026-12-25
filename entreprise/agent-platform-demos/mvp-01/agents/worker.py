"""Independent JSON stdin/stdout worker. No platform imports."""
import json
import sys
from agents.checks import analyze

def main():
    request=json.load(sys.stdin)
    enabled={r["id"] for r in request["standards"]["rules"]}
    inp=request["input"]
    findings=analyze(request["agent"],inp.get("code",""),inp.get("fileName","sample.py"),enabled)
    print(json.dumps({"status":"succeeded","findings":findings,"diagnostics":[]}))

if __name__=="__main__":
    main()
