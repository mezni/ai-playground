from enum import Enum

class ProfileTier(str, Enum):
    PROTOTYPE = "prototype"
    STANDARD = "standard"
    REGULATED = "regulated"


class AgentSpec:
    def __init__(self, id: str, title: str, version: str = "1.0.0"):
        self.id = id
        self.title = title
        self.version = version