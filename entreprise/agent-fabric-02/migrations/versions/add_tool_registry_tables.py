"""add tool registry tables

Revision ID: add_tool_registry_tables
Revises: 65c289448ef3
Create Date: 2026-12-24 11:32:38.973813

"""
from __future__ import annotations

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = 'add_tool_registry_tables'
down_revision: Union[str, None] = '65c289448ef3'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # Create tool_definitions table
    op.create_table(
        "tool_definitions",
        sa.Column("id", sa.String(36), primary_key=True, comment="UUID as string"),
        sa.Column("name", sa.String(100), nullable=False, unique=True,
                  comment="Logical tool name"),
        sa.Column("description", sa.Text, nullable=False,
                  comment="Tool description"),
        sa.Column("category", sa.String(50), nullable=False,
                  comment="Tool category"),
        sa.Column("status", sa.String(20), nullable=False,
                  comment="Tool lifecycle status"),
        sa.Column("created_by", sa.String(36), nullable=False,
                  comment="User/agent who created the tool"),
        sa.Column("created_at", sa.String(36), nullable=False,
                  comment="Creation timestamp"),
        sa.CheckConstraint(
            "status IN ('draft', 'active', 'deprecated', 'archived')",
            name="ck_tool_definitions_status"
        ),
    )

    # Create tool_versions table
    op.create_table(
        "tool_versions",
        sa.Column("id", sa.String(36), primary_key=True, comment="UUID as string"),
        sa.Column("tool_id", sa.String(36), nullable=False,
                  index=True,
                  comment="FK to tool_definitions"),
        sa.Column("version", sa.Integer, nullable=False,
                  comment="Version number, must be positive"),
        sa.Column("input_schema", sa.JSON, nullable=False,
                  comment="JSON input schema"),
        sa.Column("output_schema", sa.JSON, nullable=False,
                  comment="JSON output schema"),
        sa.Column("adapter_type", sa.String(50), nullable=False,
                  comment="Adapter type for execution"),
        sa.Column("status", sa.String(20), nullable=False,
                  comment="Version lifecycle status"),
        sa.Column("published_at", sa.String(36), nullable=True,
                  comment="Timestamp when published"),
        sa.ForeignKeyConstraint(
            ["tool_id"],
            ["tool_definitions.id"],
            name="fk_tool_versions_tool_id_tool_definitions",
            ondelete="CASCADE",
        ),
        sa.CheckConstraint(
            "version >= 1",
            name="ck_tool_versions_version_positive"
        ),
        sa.CheckConstraint(
            "status IN ('draft', 'published', 'deprecated', 'retired')",
            name="ck_tool_versions_status"
        ),
    )

    # Create tool_installations table
    op.create_table(
        "tool_installations",
        sa.Column("id", sa.String(36), primary_key=True, comment="UUID as string"),
        sa.Column("tool_id", sa.String(36), nullable=False, index=True,
                  comment="FK to tool_definitions"),
        sa.Column("tool_version", sa.Integer, nullable=False,
                  comment="Version this installation is for"),
        sa.Column("environment", sa.String(50), nullable=False,
                  comment="Deployment environment"),
        sa.Column("configuration_reference", sa.String(255), nullable=True,
                  comment="Reference to managed configuration"),
        sa.Column("secret_reference", sa.String(255), nullable=True,
                  comment="Reference to managed secret"),
        sa.Column("status", sa.String(20), nullable=False,
                  comment="Installation status"),
        sa.ForeignKeyConstraint(
            ["tool_id"],
            ["tool_definitions.id"],
            name="fk_tool_installations_tool_id_tool_definitions",
            ondelete="CASCADE",
        ),
    )

    # Create tenant_tool_assignments table
    op.create_table(
        "tenant_tool_assignments",
        sa.Column("id", sa.String(36), primary_key=True, comment="UUID as string"),
        sa.Column("tenant_id", sa.String(36), nullable=False, index=True,
                  comment="Tenant identifier"),
        sa.Column("tool_id", sa.String(36), nullable=False, index=True,
                  comment="FK to tool_definitions"),
        sa.Column("status", sa.String(20), nullable=False,
                  comment="Assignment lifecycle status"),
        sa.ForeignKeyConstraint(
            ["tool_id"],
            ["tool_definitions.id"],
            name="fk_tenant_tool_assignments_tool_id_tool_definitions",
            ondelete="RESTRICT",
        ),
        sa.CheckConstraint(
            "status IN ('pending', 'active', 'suspended', 'revoked')",
            name="ck_tenant_tool_assignments_status"
        ),
    )

    # Create agent_tool_requirements table
    op.create_table(
        "agent_tool_requirements",
        sa.Column("id", sa.String(36), primary_key=True, comment="UUID as string"),
        sa.Column("tenant_id", sa.String(36), nullable=False, index=True,
                  comment="Tenant identifier"),
        sa.Column("agent_id", sa.String(36), nullable=False, index=True,
                  comment="Agent identifier"),
        sa.Column("tool_id", sa.String(36), nullable=False, index=True,
                  comment="FK to tool_definitions"),
        sa.Column("version", sa.Integer, nullable=False,
                  comment="Required tool version"),
        sa.Column("operations", sa.String, nullable=False,
                  comment="Comma-separated or JSON array of operations"),
        sa.ForeignKeyConstraint(
            ["tool_id"],
            ["tool_definitions.id"],
            name="fk_agent_tool_requirements_tool_id_tool_definitions",
            ondelete="RESTRICT",
        ),
        sa.CheckConstraint(
            "version >= 1",
            name="ck_agent_tool_requirements_version_positive"
        ),
    )

    # Create tool_permissions table
    op.create_table(
        "tool_permissions",
        sa.Column("id", sa.String(36), primary_key=True, comment="UUID as string"),
        sa.Column("tenant_id", sa.String(36), nullable=False, index=True,
                  comment="Tenant identifier"),
        sa.Column("agent_id", sa.String(36), nullable=False, index=True,
                  comment="Agent identifier"),
        sa.Column("tool_id", sa.String(36), nullable=False, index=True,
                  comment="FK to tool_definitions"),
        sa.Column("allowed_operations", sa.String, nullable=False,
                  comment="Comma-separated operation names"),
        sa.Column("granted_by", sa.String(36), nullable=False,
                  comment="Who granted the permission"),
        sa.Column("granted_at", sa.String(36), nullable=False,
                  comment="Timestamp of grant"),
        sa.Column("expires_at", sa.String(36), nullable=True,
                  comment="Optional expiration timestamp"),
        sa.Column("revoked_at", sa.String(36), nullable=True,
                  comment="Optional revocation timestamp"),
        sa.CheckConstraint(
            "expires_at IS NULL OR expires_at > granted_at",
            name="ck_tool_permissions_validity"
        ),
    )

    # Create RLS policies for tenant-owned tables
    # Enable RLS on tenant_tool_assignments
    op.execute(
        "ALTER TABLE tenant_tool_assignments ENABLE ROW LEVEL SECURITY"
    )
    op.execute(
        "ALTER TABLE tenant_tool_assignments FORCE ROW LEVEL SECURITY"
    )

    # Create isolation policy for tenant_tool_assignments
    op.execute(
        """CREATE POLICY tenant_assignment_isolation
        ON tenant_tool_assignments
        USING (
            tenant_id = current_setting('app.tenant_id', true)::uuid
        )
        WITH CHECK (
            tenant_id = current_setting('app.tenant_id', true)::uuid
        )"""
    )

    # Enable RLS on agent_tool_requirements
    op.execute(
        "ALTER TABLE agent_tool_requirements ENABLE ROW LEVEL SECURITY"
    )
    op.execute(
        "ALTER TABLE agent_tool_requirements FORCE ROW LEVEL SECURITY"
    )

    # Create isolation policy for agent_tool_requirements
    op.execute(
        """CREATE POLICY agent_requirement_isolation
        ON agent_tool_requirements
        USING (
            tenant_id = current_setting('app.tenant_id', true)::uuid
        )
        WITH CHECK (
            tenant_id = current_setting('app.tenant_id', true)::uuid
        )"""
    )

    # Enable RLS on tool_permissions
    op.execute(
        "ALTER TABLE tool_permissions ENABLE ROW LEVEL SECURITY"
    )
    op.execute(
        "ALTER TABLE tool_permissions FORCE ROW LEVEL SECURITY"
    )

    # Create isolation policy for tool_permissions
    op.execute(
        """CREATE POLICY permission_isolation
        ON tool_permissions
        USING (
            tenant_id = current_setting('app.tenant_id', true)::uuid
        )
        WITH CHECK (
            tenant_id = current_setting('app.tenant_id', true)::uuid
        )"""
    )

    # Create trigger for published-version immutability
    op.execute(
        """CREATE OR REPLACE FUNCTION prevent_published_tool_version_update()
        RETURNS TRIGGER AS \$\$ BEGIN
            IF OLD.status IN ('published', 'deprecated', 'retired')
               AND (
                   NEW.tool_id IS DISTINCT FROM OLD.tool_id
                   OR NEW.version IS DISTINCT FROM OLD.version
                   OR NEW.input_schema IS DISTINCT FROM OLD.input_schema
                   OR NEW.output_schema IS DISTINCT FROM OLD.output_schema
                   OR NEW.adapter_type IS DISTINCT FROM OLD.adapter_type
               )
            THEN
                RAISE EXCEPTION 'Published tool version contract is immutable';
            END IF;
            RETURN NEW;
        END;
        \$\$ LANGUAGE plpgsql"""
    )

    op.execute(
        """CREATE TRIGGER trg_immutable_tool_version
        BEFORE UPDATE ON tool_versions
        FOR EACH ROW
        EXECUTE FUNCTION prevent_published_tool_version_update()"""
    )


def downgrade() -> None:
    # Drop trigger and function
    op.execute(
        "DROP TRIGGER IF EXISTS trg_immutable_tool_version ON tool_versions"
    )
    op.execute(
        "DROP FUNCTION IF EXISTS prevent_published_tool_version_update()"
    )

    # Drop RLS policies
    op.execute("DROP POLICY IF EXISTS permission_isolation ON tool_permissions")
    op.execute("DROP POLICY IF EXISTS agent_requirement_isolation ON agent_tool_requirements")
    op.execute("DROP POLICY IF EXISTS tenant_assignment_isolation ON tenant_tool_assignments")

    # Disable RLS
    op.execute("ALTER TABLE tool_permissions DISABLE ROW LEVEL SECURITY")
    op.execute("ALTER TABLE agent_tool_requirements DISABLE ROW LEVEL SECURITY")
    op.execute("ALTER TABLE tenant_tool_assignments DISABLE ROW LEVEL SECURITY")

    # Drop tables (in reverse order due to foreign keys)
    op.drop_table("tool_permissions")
    op.drop_table("agent_tool_requirements")
    op.drop_table("tenant_tool_assignments")
    op.drop_table("tool_installations")
    op.drop_table("tool_versions")
    op.drop_table("tool_definitions")
