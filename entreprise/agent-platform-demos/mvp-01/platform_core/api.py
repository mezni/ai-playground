import os
from contextlib import asynccontextmanager
from fastapi import FastAPI,HTTPException,Header,Query
from .storage import initialize,connect,run
from .execution import agents_for,execute,list_executions,get_execution
from .models import Invocation

@asynccontextmanager
async def lifespan(app):
    initialize()
    yield

app=FastAPI(title="Enterprise Agent Platform Local MVP",version="0.1.0",lifespan=lifespan)

def team_for(x_demo_team):
    # DEMO ONLY: never expose to a shared network without proper IAM.
    if os.getenv("DEMO_MODE","true").lower()!="true":
        raise HTTPException(503,"Real IAM not configured")
    if x_demo_team not in ("backend","frontend"):
        raise HTTPException(403,"Unknown team")
    return x_demo_team

@app.get("/health/live")
def live():return {"status":"healthy","service":"agent-platform-api"}

@app.get("/health/ready")
def ready():
    try:
        with connect() as db:run(db,"SELECT 1").fetchone()
        return {"status":"ready","dependencies":{"database":"healthy"}}
    except Exception:raise HTTPException(503,{"status":"not_ready","dependencies":{"database":"unavailable"}})

@app.get("/version")
def version():return {"application":"enterprise-agent-platform","version":"0.1.0","environment":os.getenv("APP_ENV","local")}

@app.get("/agents")
def list_agents(x_demo_team:str=Header(default="backend")):
    return {"items":agents_for(team_for(x_demo_team))}

@app.get("/agents/{name}")
def agent_detail(name:str,x_demo_team:str=Header(default="backend")):
    matches=[a for a in agents_for(team_for(x_demo_team)) if a["name"]==name]
    if not matches:
        raise HTTPException(404,"Agent not found")
    return matches[0]

@app.post("/executions")
def invoke(request:Invocation,x_demo_team:str=Header(default="backend")):
    team=team_for(x_demo_team)
    if request.teamId!=team:raise HTTPException(403,"Team mismatch")
    try:return execute(request)
    except PermissionError as exc:raise HTTPException(403,str(exc))
    except ValueError as exc:raise HTTPException(422,str(exc))

@app.get("/executions")
def executions(x_demo_team:str=Header(default="backend"),status:str|None=None):
    return {"items":list_executions(team_for(x_demo_team),status)}

@app.get("/executions/{execution_id}")
def execution_detail(execution_id:str,x_demo_team:str=Header(default="backend")):
    try:return get_execution(execution_id,team_for(x_demo_team))
    except LookupError:raise HTTPException(404,"Execution not found")

@app.get("/dashboard/summary")
def dashboard(x_demo_team:str=Header(default="backend")):
    team=team_for(x_demo_team);items=list_executions(team)
    return {"agents":len(agents_for(team)),"executions":len(items),"succeeded":sum(x['status']=='succeeded' for x in items),"failed":sum(x['status'] in ('failed','timed_out') for x in items)}
