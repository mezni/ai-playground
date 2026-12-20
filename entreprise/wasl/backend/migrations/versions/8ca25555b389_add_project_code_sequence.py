"""add project code sequence

Revision ID: 8ca25555b389
Revises: 0c445b2397cb
Create Date: 2026-12-15 09:53:27.694577

"""

from alembic import op

revision = "8ca25555b389"
down_revision = "0c445b2397cb"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.execute("CREATE SEQUENCE project_code_seq START WITH 1 INCREMENT BY 1")


def downgrade() -> None:
    op.execute("DROP SEQUENCE IF EXISTS project_code_seq")
