"""Stage 3: Readiness scoring & profile blocker evaluation (FR-003).

Evaluates readiness scoring using weighted math from the readiness rules
profile, identifying profile blocker rules that prevent generation.
"""

from __future__ import annotations

import json
from typing import Any, Dict, List, Tuple, Optional

from models.agent_spec import AgentSpec, ProfileTier


def calculate_readiness_score(
    agent_spec: AgentSpec,
    dependencies: Dict[str, str],
    custom_hooks: Optional[List[str]] = None
) -> Tuple[int, Dict[str, Any]]: """Calculate readiness score for an AgentSpec.
    
    The score is weighted from multiple components:
    - Schema validation: 0-30 points
    - Dependency resolution: 0-25 points
    - Profile compliance: 0-25 points
    - Custom hook preservation: 0-20 points
    
    Args:
        agent_spec: The AgentSpec instance.
        dependencies: Resolved dependencies dict.
        custom_hooks: List of custom hook names (optional).
    
    Returns:
        Tuple of (readiness_score_0_100, score_breakdown_dict).
    """
    breakdown: Dict[str, Any] = {
        "schema_validation": 0,
        "dependency_resolution": 0,
        "profile_compliance": 0,
        "custom_hook_preservation": 0
    }
    
    score = 0
    
    # Component 1: Schema validation (0-30 points)
    schema_issues: List[str] = []
    
    # Check spec content has required fields
    spec_content = agent_spec.spec_content or {}
    if spec_content.get("title"):
        breakdown["schema_validation"] += 10
        score += 10
    else:
        schema_issues.append("Missing title in spec content")
    
    if spec_content.get("description"):
        breakdown["schema_validation"] += 10
        score += 10
    else:
        schema_issues.append("Missing description in spec content")
    
    if spec_content.get("profile_tier"):
        breakdown["schema_validation"] += 10
        score += 10
    else:
        schema_issues.append("Missing profile_tier in spec content")
    
    breakdown["schema_validation_details"] = "; ".join(schema_issues) if schema_issues else "Passed"
    
    # Component 2: Dependency resolution (0-25 points)
    dep_score = 0
    if dependencies:
        dep_score = min(25, len(dependencies) * 5)  # Up to 5 points per dep
    breakdown["dependency_resolution"] = dep_score
    score += dep_score
    
    # Component 3: Profile compliance (0-25 points)
    profile_score = 0
    if agent_spec.profile_tier == ProfileTier.PROTOTYPE:
        profile_score = 25  # Prototype has fewest restrictions
    elif agent_spec.profile_tier == ProfileTier.STANDARD:
        profile_score = 20  # Standard has some restrictions
    elif agent_spec.profile_tier == ProfileTier.REGULATED:
        profile_score = 15  # Regulated has most restrictions (but base score is 15)
    breakdown["profile_compliance"] = profile_score
    score += profile_score
    
    # Component 4: Custom hook preservation (0-20 points)
    hook_score = 0
    if custom_hooks is not None:
        if len(custom_hooks) > 0:
            hook_score = min(20, len(custom_hooks) * 5)  # Up to 5 points per hook
    breakdown["custom_hook_preservation"] = hook_score
    score += hook_score
    
    # Cap at 100
    score = min(100, max(0, score))
    
    return score, breakdown


def evaluate_profile_blockers(
    agent_spec: AgentSpec,
    readiness_score: int
) -> Tuple[bool, List[Dict[str, Any]]]: """Evaluate profile blocker rules.
    
    Critical blockers prevent generation entirely. Warnings are informational.
    
    Args:
        agent_spec: The AgentSpec instance.
        readiness_score: The calculated readiness score.
    
    Returns:
        Tuple of (has_critical_blockers, blocker_list).
    """
    blockers: List[Dict[str, Any]] = []
    has_critical_blockers = False
    
    profile_tier = agent_spec.profile_tier
    spec_content = agent_spec.spec_content or {}
    
    # Critical blocker: Regulated profile without governance compliance
    if profile_tier == ProfileTier.REGULATED:
        compliance_frameworks = spec_content.get("governance", {}).get("compliance_frameworks", [])
        if not compliance_frameworks:
            has_critical_blockers = True
            blockers.append({
                "id": "BLOCKER-001",
                "severity": "critical",
                "rule": "REGULATED_GOVERNANCE_COMPLIANCE",
                "message": "Regulated profile requires declared compliance frameworks (gdpr, soc2, hipaa)",
                "action": "Add governance.compliance section to agent.yaml specification"
            })
    
    # Critical blocker: Missing required schema fields
    if not spec_content.get("title"):
        has_critical_blockers = True
        blockers.append({
            "id": "BLOCKER-002",
            "severity": "critical",
            "rule": "MISSING_SPEC_TITLE",
            "message": "Agent specification must have a title",
            "action": "Add title to agent.yaml specification"
        })
    
    if not spec_content.get("description"):
        has_critical_blockers = True if not blockers else has_critical_blockers
        blockers.append({
            "id": "BLOCKER-003",
            "severity": "critical",
            "rule": "MISSING_SPEC_DESCRIPTION",
            "message": "Agent specification must have a description",
            "action": "Add description to agent.yaml specification"
        })
    
    # Warning: Low readiness score
    if readiness_score < 50 and not has_critical_blockers:
        blockers.append({
            "id": "WARNING-001",
            "severity": "warning",
            "rule": "LOW_READINESS_SCORE",
            "message": f"Readiness score {readiness_score}% is below 50%",
            "action": "Review and resolve readiness findings before generation"
        })
    
    # Warning: Many dependency conflicts
    if len(agent_spec.spec_content.get("dependencies", [])) > 10 and not has_critical_blockers:
        blockers.append({
            "id": "WARNING-002",
            "severity": "warning",
            "rule": "HIGH_DEPENDENCY_COUNT",
            "message": f"Specification has {len(agent_spec.spec_content.get('dependencies', []))} dependencies - review for conflicts",
            "action": "Review and optimize dependency graph"
        })
    
    return has_critical_blockers, blockers
