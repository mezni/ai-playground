"""SQLAlchemy ORM model for ToolVersion."""

from sqlalchemy import (
    ForeignKey,
    Integer,
    JSON,
    String,
    UniqueConstraint,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from agent_fabric.adapters.persistence.postgres.base import Base


class ToolVersionModel(Base):
    __tablename__ = "tool_versions"

    __table_args__ = (
        UniqueConstraint(
            "tool_id",
            "version",
            name="uq_tool_version_tool_id_version",
        ),
    )

    id: Mapped[UUID] = mapped_column(
        String(36), primary_key=True
    )
    tool_id: Mapped[str] = mapped_column(
        String(36),
        ForeignKey("tool_definitions.id"),
        nullable=False,
        index=True,
    )
    version: Mapped[int] = mapped_column(
        Integer, nullable=False
    )
    input_schema: Mapped[dict] = mapped_column(
        JSON, nullable=False
    )
    output_schema: Mapped[dict] = mapped_column(
        JSON, nullable=False
    )
    adapter_type: Mapped[str] = mapped_column(
        String(50), nullable=False
    )
    status: Mapped[str] = mapped_column(
        String(20), nullable=False
    )

    tool: Mapped["ToolDefinitionModel"] = relationship(
        back_populates="versions"
    )
