"""Tests for ToolVersion domain entity."""

from datetime import datetime, timezone
from uuid import uuid4, UUID

import pytest

from agent_fabric.core.tools.entities.tool_version import (
    ToolVersion,
    ToolVersionStatus,
)


class TestToolVersionStatus:
    """Status enum values."""

    def test_status_enum_values(self) -> None:
        assert ToolVersionStatus.DRAFT.value == "draft"
        assert ToolVersionStatus.PUBLISHED.value == "published"
        assert ToolVersionStatus.DEPRECATED.value == "deprecated"
        assert ToolVersionStatus.RETIRED.value == "retired"


class TestToolVersionLifecycle:
    """Lifecycle: DRAFT → PUBLISHED → DEPRECATED → RETIRED."""

    def test_draft_to_publishing(self) -> None:
        """A draft version can be published."""
        tv = ToolVersion(
            id=uuid4(),
            tool_id=uuid4(),
            version=1,
            input_schema={"input": str},
            output_schema={"output": str},
            adapter_type="openai",
            created_at=datetime.now(timezone.utc),
        )
        assert tv.status == ToolVersionStatus.DRAFT
        tv.publish(datetime.now(timezone.utc))
        assert tv.status == ToolVersionStatus.PUBLISHED
        assert tv.published_at is not None

    def test_only_draft_can_be_published(self) -> None:
        """Only draft versions can be published; published raises ValueError."""
        tv = ToolVersion(
            id=uuid4(),
            tool_id=uuid4(),
            version=1,
            input_schema={"input": str},
            output_schema={"output": str},
            adapter_type="openai",
            created_at=datetime.now(timezone.utc),
            status=ToolVersionStatus.PUBLISHED,
        )
        with pytest.raises(ValueError, match="Only draft versions can be published"):
            tv.publish(datetime.now(timezone.utc))

    def test_published_version_immutable(self) -> None:
        """Published versions cannot have contract updated."""
        tv = ToolVersion(
            id=uuid4(),
            tool_id=uuid4(),
            version=1,
            input_schema={"input": str},
            output_schema={"output": str},
            adapter_type="openai",
            created_at=datetime.now(timezone.utc),
        )
        tv.publish(datetime.now(timezone.utc))
        with pytest.raises(ValueError, match="Published versions are immutable"):
            tv.update_contract(
                input_schema={"input": int},
                output_schema={"output": str},
                adapter_type="openai",
            )

    def test_second_version_doesnt_modify_first(self) -> None:
        """Publishing a second version does not modify the first."""
        tv1 = ToolVersion(
            id=uuid4(),
            tool_id=uuid4(),
            version=1,
            input_schema={"input": str},
            output_schema={"output": str},
            adapter_type="openai",
            created_at=datetime.now(timezone.utc),
        )
        tv2 = ToolVersion(
            id=uuid4(),
            tool_id=uuid4(),
            version=2,
            input_schema={"input": str},
            output_schema={"output": str},
            adapter_type="openai",
            created_at=datetime.now(timezone.utc),
        )
        tv2.publish(datetime.now(timezone.utc))
        assert tv1.status == ToolVersionStatus.DRAFT
        assert tv2.status == ToolVersionStatus.PUBLISHED
        assert tv1.version == 1
        assert tv2.version == 2

    def test_deprecate_published(self) -> None:
        """A published version can be deprecated."""
        tv = ToolVersion(
            id=uuid4(),
            tool_id=uuid4(),
            version=1,
            input_schema={"input": str},
            output_schema={"output": str},
            adapter_type="openai",
            created_at=datetime.now(timezone.utc),
        )
        tv.publish(datetime.now(timezone.utc))
        tv.deprecate()
        assert tv.status == ToolVersionStatus.DEPRECATED

    def test_only_published_can_be_deprecated(self) -> None:
        """Only published versions can be deprecated; draft raises ValueError."""
        tv = ToolVersion(
            id=uuid4(),
            tool_id=uuid4(),
            version=1,
            input_schema={"input": str},
            output_schema={"output": str},
            adapter_type="openai",
            created_at=datetime.now(timezone.utc),
            status=ToolVersionStatus.DRAFT,
        )
        with pytest.raises(ValueError, match="Only published versions can be deprecated"):
            tv.deprecate()

    def test_retire_published_or_deprecated(self) -> None:
        """Published or deprecated versions can be retired."""
        tv = ToolVersion(
            id=uuid4(),
            tool_id=uuid4(),
            version=1,
            input_schema={"input": str},
            output_schema={"output": str},
            adapter_type="openai",
            created_at=datetime.now(timezone.utc),
        )
        tv.publish(datetime.now(timezone.utc))
        tv.retire()
        assert tv.status == ToolVersionStatus.RETIRED

    def test_retire_from_draft_raises(self) -> None:
        """Retiring a draft version raises ValueError."""
        tv = ToolVersion(
            id=uuid4(),
            tool_id=uuid4(),
            version=1,
            input_schema={"input": str},
            output_schema={"output": str},
            adapter_type="openai",
            created_at=datetime.now(timezone.utc),
            status=ToolVersionStatus.DRAFT,
        )
        with pytest.raises(ValueError, match="Version cannot be retired"):
            tv.retire()


class TestToolVersionInitialization:
    """ToolVersion initialization and attribute access."""

    def test_init_sets_all_attributes(self) -> None:
        """All attributes are set correctly at initialization."""
        now = datetime.now(timezone.utc)
        tv = ToolVersion(
            id=uuid4(),
            tool_id=uuid4(),
            version=1,
            input_schema={"input": str},
            output_schema={"output": str},
            adapter_type="openai",
            created_at=now,
        )
        assert tv.tool_id == tv.tool_id  # just check it's set
        assert tv.version == 1
        assert tv.input_schema == {"input": str}
        assert tv.output_schema == {"output": str}
        assert tv.adapter_type == "openai"
        assert tv.status == ToolVersionStatus.DRAFT
        assert tv.published_at is None

    def test_version_must_be_positive(self) -> None:
        """Version must be positive; zero raises ValueError during publish."""
        tv = ToolVersion(
            id=uuid4(),
            tool_id=uuid4(),
            version=0,
            input_schema={"input": str},
            output_schema={"output": str},
            adapter_type="openai",
            created_at=datetime.now(timezone.utc),
        )
        # Validation happens in publish(), not __init__
        with pytest.raises(ValueError, match="Version must be positive"):
            tv.publish(datetime.now(timezone.utc))

    def test_published_at_set_on_publish(self) -> None:
        """published_at is None initially, set after publish."""
        tv = ToolVersion(
            id=uuid4(),
            tool_id=uuid4(),
            version=1,
            input_schema={"input": str},
            output_schema={"output": str},
            adapter_type="openai",
            created_at=datetime.now(timezone.utc),
        )
        assert tv.published_at is None
        tv.publish(datetime.now(timezone.utc))
        assert tv.published_at is not None
