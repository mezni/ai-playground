import json
import os
import subprocess
import sys
import time
import uuid
from datetime import datetime,timezone
from .storage import connect,run
from .standards import resolve
from .models import AgentResult

UTC=lambda:datetime.now(timezone.utc).isoformat()

def audit(event,agent,team,decision,reason="",execution_id=None):
    with connect() as db:
        run(db,"INSERT INTO audit VALUES (?,?,?,?,?,?,?,?)",(str(uuid.uuid4()),event,execution_id,agent,team,decision,reason,UTC()))

def allowed(db,team,agent,action):
    return bool(run(db,"SELECT 1 FROM grants WHERE team=? AND agent=? AND action=?",(team,agent,action)).fetchone())

def agents_for(team):
    with connect() as db:
        rows=run(db,"SELECT a.name,a.version,a.owner,a.visibility,a.status,a.capabilities FROM agents a JOIN grants g ON g.agent=a.name WHERE g.team=? AND g.action='discover' AND a.status='published' ORDER BY a.name",(team,)).fetchall()
    return [dict(name=x[0],version=x[1],owner=x[2],visibility=x[3],status=x[4],capabilities=json.loads(x[5])) for x in rows]

def execute(req):
    with connect() as db:
        registered=run(db,"SELECT version,status FROM agents WHERE name=?",(req.agent,)).fetchone()
        ok=bool(registered and registered[1]=="published" and allowed(db,req.teamId,req.agent,"execute"))
    if not ok:
        audit("policy.execution.denied",req.agent,req.teamId,"deny","AGENT_EXECUTION_NOT_GRANTED")
        raise PermissionError("Agent execution not authorized")
    if req.environment not in ("DEV","PROD-DEMO"):
        raise ValueError("Unsupported demo environment")
    code=req.input.get("code")
    if not isinstance(code,str) or not code.strip() or len(code)>100_000:
        raise ValueError("Code must contain 1 to 100000 characters")
    snapshot=resolve(req.agent)
    execution_id=str(uuid.uuid4());started=UTC();begin=time.monotonic()
    with connect() as db:
        run(db,"INSERT INTO executions (id,agent,team,environment,status,started_at,standards_snapshot) VALUES (?,?,?,?,?,?,?)",(execution_id,req.agent,req.teamId,req.environment,"running",started,json.dumps(snapshot)))
    audit("agent.execution.started",req.agent,req.teamId,"allow",execution_id=execution_id)
    payload={"agent":req.agent,"input":req.input,"standards":snapshot}
    try:
        result=subprocess.run([sys.executable,"-m","agents.worker"],input=json.dumps(payload),text=True,capture_output=True,timeout=20,check=True,cwd=str(__import__('pathlib').Path(__file__).resolve().parents[1]),env={"PATH":os.getenv("PATH", ""),"PYTHONPATH":str(__import__('pathlib').Path(__file__).resolve().parents[1])})
        parsed=AgentResult.model_validate_json(result.stdout).model_dump()
    except subprocess.TimeoutExpired:
        parsed={"status":"timed_out","findings":[],"diagnostics":["Agent timeout"]}
    except (subprocess.CalledProcessError,ValueError) as exc:
        parsed={"status":"failed","findings":[],"diagnostics":[type(exc).__name__]}
    duration=int((time.monotonic()-begin)*1000)
    with connect() as db:
        run(db,"UPDATE executions SET status=?,finished_at=?,duration_ms=?,result=? WHERE id=?",(parsed["status"],UTC(),duration,json.dumps(parsed),execution_id))
    audit("agent.execution."+parsed["status"],req.agent,req.teamId,"allow",execution_id=execution_id)
    return {"executionId":execution_id,"agent":req.agent,"agentVersion":registered[0],"teamId":req.teamId,"environment":req.environment,"standardsSnapshot":snapshot,"durationMs":duration,**parsed}

def list_executions(team,status=None):
    with connect() as db:
        if status:
            rows=run(db,"SELECT id,agent,team,environment,status,started_at,duration_ms,result FROM executions WHERE team=? AND status=? ORDER BY started_at DESC LIMIT 100",(team,status)).fetchall()
        else:
            rows=run(db,"SELECT id,agent,team,environment,status,started_at,duration_ms,result FROM executions WHERE team=? ORDER BY started_at DESC LIMIT 100",(team,)).fetchall()
    return [dict(executionId=x[0],agent=x[1],teamId=x[2],environment=x[3],status=x[4],startedAt=x[5],durationMs=x[6],findingCount=len(json.loads(x[7] or '{}').get('findings',[]))) for x in rows]

def get_execution(execution_id,team):
    with connect() as db:
        row=run(db,"SELECT id,agent,team,environment,status,started_at,finished_at,duration_ms,result,standards_snapshot FROM executions WHERE id=? AND team=?",(execution_id,team)).fetchone()
    if not row:raise LookupError("Execution not found")
    return dict(executionId=row[0],agent=row[1],teamId=row[2],environment=row[3],status=row[4],startedAt=row[5],finishedAt=row[6],durationMs=row[7],result=json.loads(row[8] or '{}'),standardsSnapshot=json.loads(row[9] or '{}'))
