import uuid
"""Project model tracking agent project through its lifecycle."""

from __future__ import annotations

from typing import Optional, Dict, Any, List
from enum import Enum
from pydantic import BaseModel, Field, validator
import uuid
from datetime import datetime


class ProjectStatus(str, Enum):
    """Valid project status transitions."""
    INITIALIZING = "initializing"
    READY = "ready"
    GENERATING = "generating"
    COMPLETED = "completed"
    FAILED = "failed"


class Project(BaseModel):
    """Agent project instance with metadata tracking the project through its lifecycle."""
    
    id: str = Field(default_factory=lambda: str(uuid4()))
    agent_spec_id: str = Field(...)
    title: str = Field(...)
    description: str = Field(...)
    profile_tier: str = Field(...)
    version: str = Field(default="0.1.0")
    status: ProjectStatus = Field(default=ProjectStatus.INITIALIZING)
    tenant_id: Optional[str] = Field(default=None)
    version_tracking: Dict[str, Any] = Field(default_factory=dict)
    created_at: str = Field(default_factory=lambda: datetime.utcnow().isoformat())
    updated_at: str = Field(default_factory=lambda: datetime.utcnow().isoformat())
    generation_stats: Dict[str, Any] = Field(default_factory=dict)
    
    @validator("profile_tier")
    def validate_profile_tier(cls, v):
        if v not in ["prototype", "standard", "regulated"]:
            raise ValueError("profile_tier must be one of: prototype, standard, regulated")
        return v
    
    @validator("status")
    def validate_status(cls, v):
        if v not in [s.value for s in ProjectStatus]:
            raise ValueError(f"status must be one of: {[s.value for s in ProjectStatus]}")
        return v
    
    model_config = {
        "json_schema_extra": {
            "example": {
                "id": "proj-001",
                "agent_spec_id": "spec-001",
                "title": "My Agent Project",
                "description": "Project generated from AgentSpec",
                "profile_tier": "prototype",
                "version": "0.1.0",
                "status": "initializing",
                "tenant_id": "tenant-001"
            }
        }
    }
