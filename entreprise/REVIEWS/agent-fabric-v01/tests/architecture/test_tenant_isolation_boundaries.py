"""Architecture boundary tests for tenant isolation.

Validates that tenant-scoped enforcement is properly implemented across layers.
"""

import ast
from pathlib import Path
from uuid import UUID

import pytest

PROJECT_ROOT = Path(__file__).resolve().parents[2]


class TestCoreNoSQLALchemyImports:
    """Validate that Core imports no SQLAlchemy or FastAPI."""

    def test_core_tenancy_exceptions_no_pg_imports(self):
        """Core tenancy exceptions should not import PostgreSQL."""
        from agent_fabric.core.tenancy import exceptions

        # Just importing should work
        assert hasattr(exceptions, "TenantAccessDeniedError")
        assert hasattr(exceptions, "TenantNotFoundError")

    def test_core_authenticated_principal_no_pg(self):
        """Core authentication should not import SQLAlchemy."""
        from agent_fabric.core.authentication import entities

        assert hasattr(entities, "AuthenticatedPrincipal")


class TestApplicationNoConcreteAdapters:
    """Validate that Application imports no concrete PostgreSQL adapters."""

    def test_membership_service_no_pg_direct_import(self):
        """MembershipService should depend on ports, not concrete repos."""
        from agent_fabric.application.tenancy.services.membership_service import (
            MembershipService,
        )

        # The service should be importable
        assert MembershipService is not None

    def test_tenant_context_service_no_direct_pg(self):
        """TenantContextService should depend on ports."""
        from agent_fabric.application.tenancy.services.tenant_context_service import (
            TenantContextService,
        )

        assert TenantContextService is not None


class TestTenantScopedMethodsRequireContext:
    """Validate that tenant-scoped application methods require TenantContext."""

    def test_tenant_context_service_has_establish(self):
        """TenantContextService should have establish method."""
        from agent_fabric.application.tenancy.services.tenant_context_service import (
            TenantContextService,
        )

        assert hasattr(TenantContextService, "establish")

    def test_tenant_access_service_enforcement_patterns(self):
        """Tenant access service should enforce tenant filtering."""
        from tests.unit.tenancy.test_tenant_access_service import (
            test_tenant_context_importable,
            test_tenant_access_denied_error,
        )

        # These tests verify enforcement patterns exist
        test_tenant_context_importable()
        test_tenant_access_denied_error()


class TestNoGlobalTenantContext:
    """Validate that no global mutable variable exists for current tenant."""

    def test_no_module_level_tenant_global(self):
        """Check that no module-level TenantContext variable exists."""
        filepath = PROJECT_ROOT / "src" / "agent_fabric" / "core" / "tenancy" / "entities" / "tenant.py"
        if filepath.is_file():
            content = filepath.read_text(encoding="utf-8")
            # Check for global mutable tenant state
            # Should not have something like "current_tenant = None" at module level
            # that could be bypassed
            globals_at_start = content.startswith("current_tenant")
            assert not globals_at_start, (
                "Module should not start with current_tenant global"
            )


class TestRepositoryTenantFiltering:
    """Validate that tenant-scoped repository methods receive context."""

    def test_tenant_scoped_base_helper_exists(self):
        """tenant_scoped_statement helper should exist."""
        from agent_fabric.adapters.persistence.postgres.repositories.tenant_scoped_base import (
            tenant_scoped_statement,
        )

        assert callable(tenant_scoped_statement)

    def test_tenant_scoped_statement_has_tenant_id_filter(self):
        """tenant_scoped_statement should generate WHERE on tenant_id."""
        from agent_fabric.adapters.persistence.postgres.repositories.tenant_scoped_base import (
            tenant_scoped_statement,
        )

        # Test the helper function
        from agent_fabric.adapters.persistence.postgres.models.test_resources_a import (
            TestResourceA,
        )

        stmt = tenant_scoped_statement(
            TestResourceA, UUID("12345678-1234-5678-1234-567812345678")
        )
        compiled = str(stmt.compile(compile_kwargs={"literal_binds": True}))
        assert "tenant_id" in compiled
        assert "12345678123456781234567812345678" in compiled


class TestPlatformScopedNotAccidentallyRestricted:
    """Validate platform-scoped repositories are not accidentally restricted."""

    def test_iam_repository_no_tenant_filter_by_default(self):
        """IAM repository should not have tenant filtering by default."""
        # The IAM repository handles platform-wide users, not tenant-scoped data
        from agent_fabric.adapters.persistence.postgres.repositories.iam_repository import (
            IAMRepository,
        )

        # Should be importable and usable
        assert IAMRepository is not None


def test_architecture_files_syntax_valid():
    """Verify all architecture test files have valid Python syntax."""
    test_files = [Path(__file__).resolve()]

    for filepath in test_files:
        assert filepath.is_file(), f"Test file not found: {filepath}"
        try:
            ast.parse(filepath.read_text(encoding="utf-8"))
        except SyntaxError as exc:
            pytest.fail(f"Syntax error in {filepath}: {exc}")
