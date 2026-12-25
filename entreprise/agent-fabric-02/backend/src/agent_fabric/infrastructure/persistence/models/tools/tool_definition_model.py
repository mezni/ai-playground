"""SQLAlchemy ORM model for ToolDefinition."""

from sqlalchemy import String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from agent_fabric.adapters.persistence.postgres.base import Base


class ToolDefinitionModel(Base):
    __tablename__ = "tool_definitions"

    id: Mapped[UUID] = mapped_column(
        String(36), primary_key=True
    )
    name: Mapped[str] = mapped_column(
        String(100), unique=True, nullable=False
    )
    description: Mapped[str] = mapped_column(
        Text, nullable=False
    )
    category: Mapped[str] = mapped_column(
        String(50), nullable=False
    )
    status: Mapped[str] = mapped_column(
        String(20), nullable=False
    )
    created_by: Mapped[str] = mapped_column(
        String(36), nullable=False
    )
    created_at: Mapped[str] = mapped_column(
        String(36), nullable=False
    )

    versions: Mapped[list["ToolVersionModel"]] = relationship(
        back_populates="tool",
        cascade="save-update, merge",
    )
