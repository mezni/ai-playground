"""SQLAlchemy ORM model for ToolInstallation."""

from sqlalchemy import String
from sqlalchemy.orm import Mapped, mapped_column

from agent_fabric.adapters.persistence.postgres.base import Base


class ToolInstallationModel(Base):
    __tablename__ = "tool_installations"

    id: Mapped[UUID] = mapped_column(
        String(36), primary_key=True
    )
    tool_id: Mapped[str] = mapped_column(
        String(36), nullable=False, index=True
    )
    tool_version: Mapped[int] = mapped_column(
        Integer, nullable=False
    )
    environment: Mapped[str] = mapped_column(
        String(50), nullable=False
    )
    configuration_reference: Mapped[str] = mapped_column(
        String(255), nullable=True
    )
    secret_reference: Mapped[str] = mapped_column(
        String(255), nullable=True
    )
    status: Mapped[str] = mapped_column(
        String(20), nullable=False, default="installed"
    )
