"""users and architecture project fields"""
from alembic import op
import sqlalchemy as sa

revision = "0002"
down_revision = "0001"
branch_labels = None
depends_on = None

TEXT = ["business_objectives", "stakeholders", "expected_outcomes", "constraints"]
SHORT = ["business_domain", "business_owner"]


def upgrade() -> None:
    op.create_table(
        "users",
        sa.Column("id", sa.Integer, primary_key=True),
        sa.Column("email", sa.String(255), nullable=False, unique=True),
        sa.Column("password_hash", sa.String(255), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
    )
    op.alter_column("projects", "summary", new_column_name="description")
    op.alter_column("projects", "context", new_column_name="business_problem")
    op.add_column("projects", sa.Column("category", sa.String(100), nullable=False, server_default="Uncategorized"))
    for name in TEXT:
        op.add_column("projects", sa.Column(name, sa.Text, nullable=False, server_default=""))
    for name in SHORT:
        op.add_column("projects", sa.Column(name, sa.String(200), nullable=False, server_default=""))
    op.add_column("projects", sa.Column("owner_id", sa.Integer))
    op.create_foreign_key("fk_projects_owner", "projects", "users", ["owner_id"], ["id"], ondelete="CASCADE")
    op.create_index("ix_projects_owner_id", "projects", ["owner_id"])


def downgrade() -> None:
    op.drop_index("ix_projects_owner_id", "projects")
    op.drop_constraint("fk_projects_owner", "projects", type_="foreignkey")
    for name in ["owner_id", "category", *TEXT, *SHORT]:
        op.drop_column("projects", name)
    op.alter_column("projects", "description", new_column_name="summary")
    op.alter_column("projects", "business_problem", new_column_name="context")
    op.drop_table("users")
