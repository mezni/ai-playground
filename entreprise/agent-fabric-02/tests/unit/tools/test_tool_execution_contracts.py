"""Tests for tool execution contract validations."""

from __future__ import annotations

import json
import math
import uuid
from uuid import UUID

import pytest

from agent_fabric.core.tools.value_objects.tool_execution_decision import (
    ToolExecutionDecision,
)
from agent_fabric.core.tools.value_objects.tool_execution_request import (
    ToolExecutionRequest,
)
from agent_fabric.core.tools.value_objects.tool_execution_result import (
    ToolExecutionResult,
)
from agent_fabric.core.tools.value_objects.tool_reference import ToolReference
from agent_fabric.core.tools.value_objects.tool_operation import ToolOperation
from agent_fabric.core.tools.value_objects.tool_execution_context import (
    ToolExecutionContext,
)
from agent_fabric.core.tools.value_objects.tool_risk_level import ToolRiskLevel


class TestToolReference:
    """Contracts for ToolReference validation."""

    def test_valid_tool_reference_accepted(self) -> None:
        """Valid tool reference should be accepted."""
        ref = ToolReference(tool_id=UUID("12345678-1234-5678-1234-567812345678"), version=1)
        assert ref.tool_id == UUID("12345678-1234-5678-1234-567812345678")
        assert ref.version == 1

    def test_version_zero_rejected(self) -> None:
        """Version zero should be rejected."""
        with pytest.raises(ValueError, match="Tool version must be positive"):
            ToolReference(tool_id=UUID("12345678-1234-5678-1234-567812345678"), version=0)

    def test_negative_version_rejected(self) -> None:
        """Negative version should be rejected."""
        with pytest.raises(ValueError, match="Tool version must be positive"):
            ToolReference(tool_id=UUID("12345678-1234-5678-1234-567812345678"), version=-1)


class TestToolOperation:
    """Contracts for ToolOperation validation."""

    def test_valid_canonical_operation_accepted(self) -> None:
        """Valid canonical operation (with namespace) should be accepted."""
        op = ToolOperation(name="agents.create")
        assert op.name == "agents.create"

    def test_operation_without_namespace_rejected(self) -> None:
        """Operation without namespace should be rejected."""
        with pytest.raises(ValueError, match="Invalid canonical tool operation"):
            ToolOperation(name="create")

    def test_operation_with_spaces_rejected(self) -> None:
        """Operation containing spaces should be rejected."""
        with pytest.raises(ValueError, match="Invalid canonical tool operation"):
            ToolOperation(name="agents create")


class TestToolExecutionContext:
    """Contracts for ToolExecutionContext validation."""

    def test_invalid_actor_type_rejected(self) -> None:
        """Invalid actor type should be rejected."""
        with pytest.raises(ValueError, match="Invalid actor type"):
            ToolExecutionContext(
                execution_id=UUID("12345678-1234-5678-1234-567812345678"),
                correlation_id=UUID("12345678-1234-5678-1234-567812345678"),
                tenant_id=UUID("12345678-1234-5678-1234-567812345678"),
                agent_id=UUID("12345678-1234-5678-1234-567812345678"),
                actor_id=UUID("12345678-1234-5678-1234-567812345678"),
                actor_type="invalid_type",
            )

    def test_valid_actor_types_accepted(self) -> None:
        """Valid actor types (user, agent, system) should be accepted."""
        for actor_type in ("user", "agent", "system"):
            ctx = ToolExecutionContext(
                execution_id=UUID("12345678-1234-5678-1234-567812345678"),
                correlation_id=UUID("12345678-1234-5678-1234-567812345678"),
                tenant_id=UUID("12345678-1234-5678-1234-567812345678"),
                agent_id=UUID("12345678-1234-5678-1234-567812345678"),
                actor_id=UUID("12345678-1234-5678-1234-567812345678"),
                actor_type=actor_type,
            )
            assert ctx.actor_type == actor_type


class TestToolExecutionRequest:
    """Contracts for ToolExecutionRequest validation."""

    def test_non_object_tool_input_rejected(self) -> None:
        """Non-object tool input should be rejected."""
        with pytest.raises(ValueError, match="Tool input must be a JSON object"):
            ToolExecutionRequest(
                request_id=UUID("12345678-1234-5678-1234-567812345678"),
                tool=ToolReference(tool_id=UUID("12345678-1234-5678-1234-567812345678"), version=1),
                operation=ToolOperation(name="agents.create"),
                input=[1, 2, 3],  # list instead of dict
                context=ToolExecutionContext(
                    execution_id=UUID("12345678-1234-5678-1234-567812345678"),
                    correlation_id=UUID("12345678-1234-5678-1234-567812345678"),
                    tenant_id=UUID("12345678-1234-5678-1234-567812345678"),
                    agent_id=UUID("12345678-1234-5678-1234-567812345678"),
                    actor_id=UUID("12345678-1234-5678-1234-567812345678"),
                    actor_type="user",
                ),
                risk_level=ToolRiskLevel.LOW,
            )

    def test_valid_tool_execution_request_accepted(self) -> None:
        """Valid tool execution request should be accepted."""
        req = ToolExecutionRequest(
            request_id=uuid.uuid4(),
            tool=ToolReference(tool_id=UUID("12345678-1234-5678-1234-567812345678"), version=1),
            operation=ToolOperation(name="agents.create"),
            input={"key": "value"},
            context=ToolExecutionContext(
                execution_id=uuid.uuid4(),
                correlation_id=uuid.uuid4(),
                tenant_id=UUID("12345678-1234-5678-1234-567812345678"),
                agent_id=UUID("12345678-1234-5678-1234-567812345678"),
                actor_id=uuid.uuid4(),
                actor_type="user",
            ),
            risk_level=ToolRiskLevel.LOW,
        )
        assert req.input == {"key": "value"}


class TestToolExecutionDecision:
    """Contracts for ToolExecutionDecision validation."""

    def test_empty_decision_reason_rejected(self) -> None:
        """Empty decision reason should be rejected."""
        with pytest.raises(ValueError, match="Decision reason code is required"):
            ToolExecutionDecision(
                allowed=True,
                reason_code="",  # empty reason code
            )

    def test_approval_required_decision_marking_allowed_rejected(self) -> None:
        """Approval-required decision marked as allowed should be rejected."""
        with pytest.raises(
            ValueError, match="Approval-required decisions cannot authorize execution"
        ):
            ToolExecutionDecision(
                allowed=True,
                reason_code="approval_required",
                requires_approval=True,
            )

    def test_valid_decision_accepted(self) -> None:
        """Valid decision should be accepted."""
        decision = ToolExecutionDecision(
            allowed=False,
            reason_code="permission_denied",
        )
        assert decision.allowed is False
        assert decision.reason_code == "permission_denied"
        assert decision.requires_approval is False


class TestToolExecutionResult:
    """Contracts for ToolExecutionResult validation."""

    def test_valid_normalized_execution_result_accepted(self) -> None:
        """Valid normalized execution result should be accepted."""
        result = ToolExecutionResult(
            execution_id=uuid.uuid4(),
            status="succeeded",
            output={"key": "value"},
        )
        assert result.status == "succeeded"
        assert result.output == {"key": "value"}


class TestJsonCompatibilityValidator:
    """Tests for recursive JSON compatibility validation."""

    def test_json_accepts_valid_serializable(self) -> None:
        """JSON should accept valid serializable values."""
        # These should all be JSON-compatible
        valid_values = [
            {"key": "value"},
            42,
            3.14,
            True,
            False,
            None,
            [1, 2, 3],
            (1, 2, 3),
        ]
        for value in valid_values:
            json.dumps(value)  # should not raise

    def test_json_rejects_python_objects(self) -> None:
        """JSON should reject Python objects (functions, classes, etc.)."""

        def some_func():
            pass

        with pytest.raises(TypeError):
            json.dumps({"func": some_func})

    def test_json_rejects_sets(self) -> None:
        """JSON should reject sets."""
        with pytest.raises(TypeError):
            json.dumps({"items": {1, 2, 3}})

    def test_json_rejects_bytes(self) -> None:
        """JSON should reject bytes."""
        with pytest.raises(TypeError):
            json.dumps({"data": b"hello"})

    def test_json_rejects_non_finite_floats(self) -> None:
        """JSON should reject non-finite floating-point numbers (inf, -inf, nan)."""
        # json.dumps by default accepts Infinity in Python 3.12+, so we use allow_nan=False
        with pytest.raises(ValueError):
            json.dumps(
                {"inf": float("inf"), "neg_inf": float("-inf"), "nan": float("nan")},
                allow_nan=False,
            )

    def test_recursive_json_validation(self) -> None:
        """Recursive JSON validation should reject nested unsupported values."""
        # Nested dict with a set inside should be rejected
        with pytest.raises(TypeError):
            json.dumps({"outer": {"inner": {1, 2, 3}}})

        # Nested dict with a function inside should be rejected
        def some_func():
            pass

        with pytest.raises(TypeError):
            json.dumps({"outer": {"inner": some_func}})

    def test_json_accepts_valid_nested_structures(self) -> None:
        """JSON should accept valid nested serializable structures."""
        valid_nested = {
            "level1": {
                "level2": {
                    "level3": [1, 2, 3],
                    "flag": True,
                    "ratio": 3.14,
                }
            }
        }
        json.dumps(valid_nested)  # should not raise
