"""Main FastAPI application for Agent Foundry Backend."""

from fastapi import FastAPI, HTTPException, Depends, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from typing import Optional, List
import uvicorn

from models.agent_spec import AgentSpec, ProfileTier
from models.project import Project, ProjectStatus
from pydantic import BaseModel

app = FastAPI(
    title="Agent Foundry API v1",
    description="REST API v1 for agent project management",
    version="0.1.0"
)

# Security
security = HTTPBearer(auto_error=False)

# In-memory "database" for demonstration
projects_db: dict = {}
validation_runs_db: dict = {}
next_project_id = 1
next_validation_id = 1


# Request/Response models
class ProjectCreate(BaseModel):
    title: str
    description: str
    agent_spec_id: str
    profile_tier: str = "prototype"


class ProjectUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None


class ProjectResponse(BaseModel):
    id: str
    title: str
    description: str
    agent_spec_id: str
    profile_tier: str
    status: str
    tenant_id: Optional[str] = None
    version: str
    created_at: str
    updated_at: str


# Dependency to get tenant from header (simulating Entra ID)
def get_tenant_id(credentials: Optional[HTTPAuthorizationCredentials] = Depends(security)) -> Optional[str]:
    """Extract tenant ID from authentication header."""
    # In production, this would validate Entra ID token and extract tenant
    # For now, return a default or None
    return None


@app.on_event("startup")
async def startup_event():
    """Initialize the application."""
    pass


@app.get("/")
async def root():
    """Root endpoint."""
    return {"message": "Agent Foundry API v1", "version": "0.1.0"}


@app.post("/api/v1/projects", response_model=ProjectResponse, status_code=status.HTTP_201_CREATED)
async def create_project(
    project: ProjectCreate,
    tenant_id: Optional[str] = Depends(get_tenant_id)
):
    """Create a new agent project.
    
    Args:
        project: Project creation data
        tenant_id: Extracted from Entra ID token
    
    Returns:
        Created project response
    """
    global next_project_id
    
    project_id = str(next_project_id)
    next_project_id += 1
    
    new_project = Project(
        id=project_id,
        title=project.title,
        description=project.description,
        agent_spec_id=project.agent_spec_id,
        profile_tier=project.profile_tier,
        status=ProjectStatus.INITIALIZING,
        tenant_id=tenant_id
    )
    
    projects_db[project_id] = new_project
    
    return ProjectResponse(
        id=new_project.id,
        title=new_project.title,
        description=new_project.description,
        agent_spec_id=new_project.agent_spec_id,
        profile_tier=new_project.profile_tier,
        status=new_project.status.value,
        tenant_id=new_project.tenant_id,
        version=new_project.version,
        created_at=new_project.created_at.isoformat() if hasattr(new_project.created_at, 'isoformat') else str(new_project.created_at),
        updated_at=new_project.updated_at.isoformat() if hasattr(new_project.updated_at, 'isoformat') else str(new_project.updated_at)
)


@app.get("/api/v1/projects/{project_id}", response_model=ProjectResponse)
async def get_project(
    project_id: str,
    tenant_id: Optional[str] = Depends(get_tenant_id)
):
    """Retrieve project details.
    
    Args:
        project_id: The project identifier
        tenant_id: Extracted from Entra ID token
    
    Returns:
        Project details response
    """
    if project_id not in projects_db:
        raise HTTPException(status_code=404, detail="Project not found")
    
    project = projects_db[project_id]
    
    # Simple tenant check
    if tenant_id and project.tenant_id != tenant_id:
        raise HTTPException(status_code=403, detail="Access denied: tenant mismatch")
    
    return ProjectResponse(
        id=project.id,
        title=project.title,
        description=project.description,
        agent_spec_id=project.agent_spec_id,
        profile_tier=project.profile_tier,
        status=project.status.value,
        tenant_id=project.tenant_id,
        version=project.version,
        created_at=project.created_at.isoformat() if hasattr(project.created_at, 'isoformat') else str(project.created_at),
        updated_at=project.updated_at.isoformat() if hasattr(project.updated_at, 'isoformat') else str(project.updated_at)
    )


@app.put("/api/v1/projects/{project_id}", response_model=ProjectResponse)
async def update_project(
    project_id: str,
    project_update: ProjectUpdate,
    tenant_id: Optional[str] = Depends(get_tenant_id)
):
    """Update project metadata.
    
    Args:
        project_id: The project identifier
        project_update: Fields to update
        tenant_id: Extracted from Entra ID token
    
    Returns:
        Updated project response
    """
    if project_id not in projects_db:
        raise HTTPException(status_code=404, detail="Project not found")
    
    project = projects_db[project_id]
    
    # Apply updates
    if project_update.title is not None:
        project.title = project_update.title
    if project_update.description is not None:
        project.description = project_update.description
    
    project.updated_at = __import__("datetime").datetime.utcnow()
    
    # Simple tenant check
    if tenant_id and project.tenant_id != tenant_id:
        raise HTTPException(status_code=403, detail="Access denied: tenant mismatch")
    
    return ProjectResponse(
        id=project.id,
        title=project.title,
        description=project.description,
        agent_spec_id=project.agent_spec_id,
        profile_tier=project.profile_tier,
        status=project.status.value,
        tenant_id=project.tenant_id,
        version=project.version,
        created_at=project.created_at.isoformat() if hasattr(project.created_at, 'isoformat') else str(project.created_at),
        updated_at=project.updated_at.isoformat() if hasattr(project.updated_at, 'isoformat') else str(project.updated_at)
    )


# Health check
@app.get("/health")
async def health_check():
    return {"status": "healthy", "service": "agent-foundry-api"}


if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
