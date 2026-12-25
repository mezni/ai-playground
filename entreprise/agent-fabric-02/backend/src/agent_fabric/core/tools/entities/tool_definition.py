"""Tool Definition entity governing logical tool identity and lifecycle."""

from datetime import datetime, timezone
from enum import StrEnum
from uuid import UUID


class ToolDefinitionStatus(StrEnum):
    DRAFT = "draft"
    ACTIVE = "active"
    DEPRECATED = "deprecated"
    ARCHIVED = "archived"


class ToolDefinition:
    """Logical identity, name, description, category, ownership."""

    def __init__(
        self,
        id: UUID,
        name: str,
        description: str,
        category: str,
        created_by: UUID,
        created_at: datetime,
        status: ToolDefinitionStatus = ToolDefinitionStatus.DRAFT,
    ) -> None:
        self.id = id
        self.name = name
        self.description = description
        self.category = category
        self.created_by = created_by
        self.created_at = created_at
        self.status = status

    def activate(self) -> None:
        """Draft tools can be activated."""
        if self.status != ToolDefinitionStatus.DRAFT:
            raise ValueError("Only draft tools can be activated")
        self.status = ToolDefinitionStatus.ACTIVE

    def deprecate(self) -> None:
        """Active tools can be deprecated."""
        if self.status != ToolDefinitionStatus.ACTIVE:
            raise ValueError("Only active tools can be deprecated")
        self.status = ToolDefinitionStatus.DEPRECATED

    def archive(self) -> None:
        """Tools in DRAFT or DEPRECATED state can be archived."""
        if self.status not in {
            ToolDefinitionStatus.DRAFT,
            ToolDefinitionStatus.DEPRECATED,
        }:
            raise ValueError("Tool cannot be archived in current state")
        self.status = ToolDefinitionStatus.ARCHIVED
