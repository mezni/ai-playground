"""Passerelle MCP stdio : ne rien imprimer sur stdout hors protocole MCP."""
import os
import httpx
from fastmcp import FastMCP

API = os.environ.get("PLATFORM_API", "http://127.0.0.1:8000").rstrip("/")
mcp = FastMCP("Enterprise Agent Platform")

@mcp.tool()
def list_agents() -> list:
    """Liste les agents d'entreprise disponibles."""
    with httpx.Client(timeout=10) as client:
        response = client.get(API + "/agents")
        response.raise_for_status()
        return response.json()

@mcp.tool()
def invoke_agent(code: str, agent: str = "code-review-agent") -> dict:
    """Analyse du code source fourni en texte par l'utilisateur, en lecture seule."""
    with httpx.Client(timeout=30) as client:
        response = client.post(API + "/executions", json={"agent": agent, "code": code})
        response.raise_for_status()
        return response.json()

@mcp.tool()
def get_execution(execution_id: str) -> dict:
    """Consulte une execution deja terminee par son identifiant."""
    with httpx.Client(timeout=10) as client:
        response = client.get(API + "/executions/" + execution_id)
        response.raise_for_status()
        return response.json()

if __name__ == "__main__":
    mcp.run(transport="stdio")
