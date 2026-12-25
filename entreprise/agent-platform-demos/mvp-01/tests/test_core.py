import os
import tempfile
from pathlib import Path
import pytest
from fastapi.testclient import TestClient

@pytest.fixture
def client(monkeypatch,tmp_path):
    monkeypatch.setenv("DATABASE_URL","sqlite:///"+str(tmp_path/"test.db"))
    monkeypatch.setenv("DEMO_MODE","true")
    from platform_core.api import app
    with TestClient(app) as c:yield c

def test_health(client):
    assert client.get("/health/live").status_code==200
    assert client.get("/health/ready").json()["status"]=="ready"

def test_catalog_access(client):
    backend=client.get("/agents",headers={"X-Demo-Team":"backend"}).json()["items"]
    frontend=client.get("/agents",headers={"X-Demo-Team":"frontend"}).json()["items"]
    assert len(backend)==3 and len(frontend)==2
    assert "python-api-agent" not in [a["name"] for a in frontend]

def test_execution_and_audit(client):
    body={"agent":"code-review-agent","teamId":"backend","input":{"code":"API_KEY = 'demo-secret-123'\n# TODO","fileName":"bad.py"}}
    result=client.post("/executions",json=body)
    assert result.status_code==200,result.text
    data=result.json();assert {f['ruleId'] for f in data['findings']}=={'SEC-001','QUAL-001'}
    detail=client.get('/executions/'+data['executionId']).json()
    assert detail['status']=='succeeded'
    from platform_core.storage import connect,run
    with connect() as db:
        assert run(db,"SELECT COUNT(*) FROM audit").fetchone()[0]>=2

def test_private_denied(client):
    body={"agent":"python-api-agent","teamId":"frontend","input":{"code":"def get_users(): pass"}}
    assert client.post('/executions',json=body,headers={"X-Demo-Team":"frontend"}).status_code==403

def test_team_spoofing(client):
    body={"agent":"python-api-agent","teamId":"backend","input":{"code":"def get_users(): pass"}}
    assert client.post('/executions',json=body,headers={"X-Demo-Team":"frontend"}).status_code==403

def test_python_api_finding(client):
    body={"agent":"python-api-agent","teamId":"backend","input":{"code":"def get_users():\n    return []"}}
    result=client.post('/executions',json=body)
    assert result.status_code==200,result.text
    assert result.json()['findings'][0]['ruleId']=='PY-001'
