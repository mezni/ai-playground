from enum import Enum, auto
from datetime import datetime


class ProjectStatus(Enum):
    INITIALIZING = "initializing"
    ACTIVE = "active"
    ARCHIVED = "archived"


class Project:
    def __init__(self, id: str, title: str, description: str,
                 agent_spec_id: str, profile_tier: str = "prototype",
                 status: str = "initializing", tenant_id: str = None):
        self.id = id
        self.title = title
        self.description = description
        self.agent_spec_id = agent_spec_id
        self.profile_tier = profile_tier
        self.status = ProjectStatus(status) if isinstance(status, str) else status
        self.tenant_id = tenant_id
        self.version = "0.1.0"
        self.created_at = datetime.utcnow()
        self.updated_at = datetime.utcnow()