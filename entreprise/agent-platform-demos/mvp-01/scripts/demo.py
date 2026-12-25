import httpx
from pathlib import Path
base=Path(__file__).resolve().parents[1]
for name in ("sample_bad.py","sample_fixed.py"):
    code=(base/"samples"/name).read_text()
    r=httpx.post("http://127.0.0.1:8000/executions",json={"agent":"code-review-agent","teamId":"backend","input":{"code":code,"fileName":name}},timeout=35)
    r.raise_for_status()
    result=r.json()
    print(name,result['executionId'],result['status'],[x['ruleId'] for x in result['findings']])
