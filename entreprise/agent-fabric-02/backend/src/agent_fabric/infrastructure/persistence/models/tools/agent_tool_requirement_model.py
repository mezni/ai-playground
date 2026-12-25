"""SQLAlchemy ORM model for AgentToolRequirement."""

from sqlalchemy import String
from sqlalchemy.orm import Mapped, mapped_column

from agent_fabric.adapters.persistence.postgres.base import Base


class AgentToolRequirementModel(Base):
    __tablename__ = "agent_tool_requirements"

    __table_args__ = (
        UniqueConstraint(
            "tenant_id",
            "agent_id",
            "tool_id",
            "version",
            name="uq_agent_tool_requirement_tenant_agent_tool_version",
        ),
    )

    id: Mapped[UUID] = mapped_column(
        String(36), primary_key=True
    )
    tenant_id: Mapped[str] = mapped_column(
        String(36), nullable=False, index=True
    )
    agent_id: Mapped[str] = mapped_column(
        String(36), nullable=False, index=True
    )
    tool_id: Mapped[str] = mapped_column(
        String(36), nullable=False, index=True
    )
    version: Mapped[int] = mapped_column(
        Integer, nullable=False
    )
    operations: Mapped[str] = mapped_column(
        String, nullable=False
    )
