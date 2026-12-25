"""SQLAlchemy ORM model for ToolPermission."""

from sqlalchemy import String, DateTime
from sqlalchemy.orm import Mapped, mapped_column

from agent_fabric.adapters.persistence.postgres.base import Base


class ToolPermissionModel(Base):
    __tablename__ = "tool_permissions"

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
    allowed_operations: Mapped[str] = mapped_column(
        String, nullable=False
    )
    granted_by: Mapped[str] = mapped_column(
        String(36), nullable=False
    )
    granted_at: Mapped[str] = mapped_column(
        String(36), nullable=False
    )
    expires_at: Mapped[str] = mapped_column(
        String(36), nullable=True
    )
    revoked_at: Mapped[str] = mapped_column(
        String(36), nullable=True
    )
