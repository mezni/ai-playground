from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from service import agents, invoke, execution

app = FastAPI(title="Enterprise Agent Platform - Demo")

class Invocation(BaseModel):
    agent: str = "code-review-agent"
    code: str
    user: str = "demo-developer"

@app.get("/health")
def health():
    return {"status": "ok"}

@app.get("/agents")
def list_agents():
    return agents()

@app.post("/executions")
def create_execution(body: Invocation):
    try:
        return invoke(body.agent, body.code, body.user)
    except PermissionError as exc:
        raise HTTPException(403, str(exc))
    except ValueError as exc:
        raise HTTPException(400, str(exc))

@app.get("/executions/{execution_id}")
def get_execution(execution_id: str):
    try:
        return execution(execution_id)
    except ValueError as exc:
        raise HTTPException(404, str(exc))
