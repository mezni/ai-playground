"""Tool Version entity governing versioned contracts and lifecycle."""

from datetime import datetime
from enum import StrEnum
from uuid import UUID


class ToolVersionStatus(StrEnum):
    DRAFT = "draft"
    PUBLISHED = "published"
    DEPRECATED = "deprecated"
    RETIRED = "retired"


class ToolVersion:
    """Versioned contract, schemas, adapter type, lifecycle status."""

    def __init__(
        self,
        id: UUID,
        tool_id: UUID,
        version: int,
        input_schema: dict,
        output_schema: dict,
        adapter_type: str,
        created_at: datetime,
        published_at: datetime | None = None,
        status: ToolVersionStatus = ToolVersionStatus.DRAFT,
    ) -> None:
        self.id = id
        self.tool_id = tool_id
        self.version = version
        self.input_schema = input_schema
        self.output_schema = output_schema
        self.adapter_type = adapter_type
        self.created_at = created_at
        self.published_at = published_at
        self.status = status

    def publish(self, published_at: datetime) -> None:
        """Draft versions can be published. Publishing is immutable."""
        if self.status != ToolVersionStatus.DRAFT:
            raise ValueError("Only draft versions can be published")
        if self.version < 1:
            raise ValueError("Version must be positive")
        self.status = ToolVersionStatus.PUBLISHED
        self.published_at = published_at

    def deprecate(self) -> None:
        """Published versions can be deprecated."""
        if self.status != ToolVersionStatus.PUBLISHED:
            raise ValueError("Only published versions can be deprecated")
        self.status = ToolVersionStatus.DEPRECATED

    def retire(self) -> None:
        """Published or deprecated versions can be retired."""
        if self.status not in {
            ToolVersionStatus.PUBLISHED,
            ToolVersionStatus.DEPRECATED,
        }:
            raise ValueError("Version cannot be retired")
        self.status = ToolVersionStatus.RETIRED

    def update_contract(
        self,
        *,
        input_schema: dict,
        output_schema: dict,
        adapter_type: str,
    ) -> None:
        """Only draft versions can have their contract updated; published versions are immutable."""
        if self.status != ToolVersionStatus.DRAFT:
            raise ValueError("Published versions are immutable")
        self.input_schema = input_schema
        self.output_schema = output_schema
        self.adapter_type = adapter_type
