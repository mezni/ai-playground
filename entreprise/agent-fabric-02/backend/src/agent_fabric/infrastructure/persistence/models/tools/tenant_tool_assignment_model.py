"""SQLAlchemy ORM model for TenantToolAssignment."""

from sqlalchemy import String
from sqlalchemy.orm import Mapped, mapped_column

from agent_fabric.adapters.persistence.postgres.base import Base


class TenantToolAssignmentModel(Base):
    __tablename__ = "tenant_tool_assignments"

    __table_args__ = (
        UniqueConstraint(
            "tenant_id",
            "tool_id",
            name="uq_tenant_tool_assignment_tenant_id_tool_id",
        ),
    )

    id: Mapped[UUID] = mapped_column(
        String(36), primary_key=True
    )
    tenant_id: Mapped[str] = mapped_column(
        String(36), nullable=False, index=True
    )
    tool_id: Mapped[str] = mapped_column(
        String(36), nullable=False, index=True
    )
    status: Mapped[str] = mapped_column(
        String(20), nullable=False, default="pending"
    )
