"""Run on developer workstation: uv run python -m platform_core.mcp_server."""
import os
import httpx
from fastmcp import FastMCP

API=os.getenv("PLATFORM_API_URL","http://127.0.0.1:8000").rstrip("/")
TEAM=os.getenv("DEMO_TEAM","backend")
mcp=FastMCP("Enterprise Agent Platform")

def call(method,path,payload=None):
    with httpx.Client(timeout=35,headers={"X-Demo-Team":TEAM}) as client:
        response=client.request(method,API+path,json=payload)
        response.raise_for_status()
        return response.json()

@mcp.tool()
def list_agents()->dict:
    """List enterprise agents available to the configured demo team."""
    return call("GET","/agents")

@mcp.tool()
def invoke_agent(agent:str,code:str,file_name:str="sample.py")->dict:
    """Run a read-only enterprise agent on the provided demonstration code text."""
    return call("POST","/executions",{"agent":agent,"teamId":TEAM,"environment":"DEV","input":{"code":code,"fileName":file_name}})

@mcp.tool()
def get_execution(execution_id:str)->dict:
    """Get a previously recorded execution result."""
    return call("GET","/executions/"+execution_id)

if __name__=="__main__":mcp.run(transport="stdio")
