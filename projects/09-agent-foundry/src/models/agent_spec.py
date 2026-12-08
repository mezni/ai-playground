import uuid
"""AgentSpec Pydantic v2 model conforming to agentfoundry.io/v1 JSON schema."""

from __future__ import annotations

from typing import Optional, Dict, Any, List, Union
from enum import Enum

from pydantic import BaseModel, Field, validator, root_validator


class ProfileTier(str, Enum):
    """Profile tiers as defined in the constitution and governance."""
    PROTOTYPE = "prototype"
    STANDARD = "standard"
    REGULATED = "regulated"


class AgentSpec(BaseModel):
    """The agent specification driving all generation - single source of truth."""
    
    id: str = Field(default_factory=lambda: str(uuid4()))
    version: str = Field(default="0.1.0")
    title: str = Field(...)
    description: str = Field(...)
    profile_tier: ProfileTier = Field(...)
    governance: Optional[Dict[str, Any]] = Field(default=None)
    spec_content: Dict[str, Any] = Field(...)
    metadata: Optional[Dict[str, Any]] = Field(default=None)
    created_at: str = Field(default_factory=lambda: __import__("datetime").datetime.utcnow().isoformat())
    updated_at: str = Field(default_factory=lambda: __import__("datetime").datetime.utcnow().isoformat())
    
    @validator("profile_tier")
    def validate_profile_tier(cls, v):
        if v not in [ProfileTier.PROTOTYPE, ProfileTier.STANDARD, ProfileTier.REGULATED]:
            raise ValueError("profile_tier must be one of: prototype, standard, regulated")
        return v
    
    @root_validator
    def validate_spec_content(cls, values):
        """Validate spec_content has required fields."""
        spec_content = values.get("spec_content", {})
        if not spec_content.get("title"):
            raise ValueError("spec_content must have a title field")
        if not spec_content.get("description"):
            raise ValueError("spec_content must have a description field")
        return values
    
    model_config = {
        "json_schema_extra": {
            "example": {
                "title": "My Agent",
                "description": "An example agent specification",
                "profile_tier": "prototype",
                "spec_content": {
                    "title": "My Agent",
                    "description": "An example agent specification"
                }
            }
        }
    }
