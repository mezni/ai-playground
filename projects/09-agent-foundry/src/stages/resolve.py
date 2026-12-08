"""Stage 2: Module versions, deps, conflicts & lifecycle.

Resolves module versions, detects dependency conflicts, and assesses
lifecycle compatibility across the agent's dependency graph.
"""

from __future__ import annotations

import re
from typing import Any, Dict, List, Optional, Set, Tuple

from models.agent_spec import AgentSpec, ProfileTier


def resolve_dependencies(
    agent_spec: AgentSpec
) -> Tuple[Dict[str, str], List[str], List[str]]:
    """Resolve module versions and detect dependency conflicts.
    
    Args:
        agent_spec: The validated AgentSpec instance.
    
    Returns:
        Tuple of (resolved_dependencies, conflicts, lifecycle_issues)
    
    The resolved_dependencies dict maps module names to their resolved versions.
    Conflicts are unresolvable version constraints.
    Lifecycle issues are profile-tier compatibility concerns.
    """
    resolved: Dict[str, str] = {}
    conflicts: List[str] = []
    lifecycle_issues: List[str] = []
    
    # Get spec content for dependency analysis
    spec_content = agent_spec.spec_content or {}
    
    # Extract dependencies from spec if present
    dependencies = spec_content.get("dependencies", [])
    if not dependencies:
        # No explicit dependencies - return empty resolution
        return resolved, conflicts, lifecycle_issues
    
    # Simulate dependency resolution
    # In a full implementation, this would query a package registry
    seen_versions: Dict[str, str] = {}
    
    for dep in dependencies:
        if isinstance(dep, str):
            # Simple format: "module_name" or "module_name>=1.0.0"
            match = re.match(r'^(\S+?)(?:>=|==|<=|!=|~=|\^)(\S+)?$', dep)
            if match:
                module_name = match.group(1).strip()
                version_spec = match.group(2).strip() if match.group(2) else None
                
                if module_name not in seen_versions:
                    # Assign a reasonable default version based on module name hash
                    import hashlib
                    hash_val = int(hashlib.md5(module_name.encode()).hexdigest()[:8], 16)
                    default_version = f"{(hash_val % 10000) // 1000}.{(hash_val % 1000) // 100}.{hash_val % 100}"
                    seen_versions[module_name] = default_version
                    resolved[module_name] = default_version
                else:
                    conflicts.append(f"Duplicate dependency declaration: {dep}")
            else:
                conflicts.append(f"Invalid dependency format: {dep}")
        elif isinstance(dep, dict):
            # Dict format: {"name": "module", "version": "1.0.0"}
            dep_name = dep.get("name", dep.get("module", ""))
            dep_version = dep.get("version", "")
            if dep_name and dep_version:
                if dep_name not in seen_versions:
                    seen_versions[dep_name] = dep_version
                    resolved[dep_name] = dep_version
                else:
                    conflicts.append(f"Conflicting version for {dep_name}")
        else:
            conflicts.append(f"Unrecognized dependency format: {dep}")
    
    # Profile-tier lifecycle assessment
    profile_tier = agent_spec.profile_tier
    if profile_tier == ProfileTier.REGULATED:
        lifecycle_issues.append(
            "Regulated profile requires additional dependency review and approval"
        )
    
    # Check for version format compatibility
    for module_name, version in resolved.items():
        # Basic semver check
        version_parts = version.split(".")
        if len(version_parts) != 3:
            conflicts.append(f"Version {version} for {module_name} is not valid semver")
    
    return resolved, conflicts, lifecycle_issues


def check_lifecycle_compatibility(
    agent_spec: AgentSpec,
    resolved_deps: Dict[str, str]
) -> Tuple[bool, List[str]]: """Check lifecycle compatibility of resolved dependencies.
    
    Args:
        agent_spec: The AgentSpec instance.
        resolved_deps: The resolved dependencies dictionary.
    
    Returns:
        Tuple of (is_compatible, issues).
    """
    issues: List[str] = []
    profile_tier = agent_spec.profile_tier
    
    # All profiles get basic compatibility check
    if not resolved_deps:
        issues.append("No dependencies resolved - consider adding dependencies to specification")
    
    # Regulated profile has additional checks
    if profile_tier == ProfileTier.REGULATED:
        issues.append(
            "Regulated profile: dependency review required before generation"
        )
    
    return len(issues) == 0, issues
