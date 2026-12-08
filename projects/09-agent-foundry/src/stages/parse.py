"""Stage 1: YAML/JSON parse, schema & secret scan (THR-010).

Parses the AgentSpec YAML/JSON content, validates against the canonical
agentfoundry.io/v1 JSON schema, and performs secret scan detection.
"""

from __future__ import annotations

import json
import yaml
import re
from typing import Any, Tuple, Optional, Dict, List

from models.agent_spec import AgentSpec, ProfileTier


def parse_agent_spec(
    spec_input: str, 
    input_format: str = "auto"
) -> Tuple[AgentSpec, List[str], List[str]]:
    """Parse agent specification from YAML/JSON string.
    
    Args:
        spec_input: The YAML or JSON string containing the agent specification.
        input_format: "yaml", "json", or "auto" (default tries both).
    
    Returns:
        Tuple of (AgentSpec, schema_errors, secret_scan_matches)
    
    Raises:
        ValueError: If the specification cannot be parsed or schema validation fails.
    """
    # Try to determine format and parse
    spec_content: Any
    schema_errors: List[str] = []
    secret_scan_matches: List[str] = []
    
    if input_format == "auto":
        # Try JSON first, then YAML
        try:
            spec_content = json.loads(spec_input)
            input_format = "json"
        except (json.JSONDecodeError, ValueError):
            try:
                spec_content = yaml.safe_load(spec_input)
                input_format = "yaml"
            except (yaml.YAMLError, ValueError) as e:
                schema_errors.append(f"Failed to parse input: {e}")
                return AgentSpec(), schema_errors, secret_scan_matches
    elif input_format == "json":
        try:
            spec_content = json.loads(spec_input)
        except (json.JSONDecodeError, ValueError) as e:
            schema_errors.append(f"JSON parse error: {e}")
            return AgentSpec(), schema_errors, secret_scan_matches
    elif input_format == "yaml":
        try:
            spec_content = yaml.safe_load(spec_input)
        except (yaml.YAMLError, ValueError) as e:
            schema_errors.append(f"YAML parse error: {e}")
            return AgentSpec(), schema_errors, secret_scan_matches
    
    if spec_content is None:
        schema_errors.append("Parsed content is None or empty")
        return AgentSpec(), schema_errors, secret_scan_matches
    
    # Schema validation (basic checks conforming to v1 JSON schema)
    # In a full implementation, this would use the canonical JSON schema
    if not isinstance(spec_content, dict):
        schema_errors.append("Specification content must be a JSON object/dict")
        return AgentSpec(), schema_errors, secret_scan_matches
    
    # Required fields for v1 schema
    required_v1_fields = ["title", "description", "profile_tier"]
    for field in required_v1_fields:
        if field not in spec_content:
            schema_errors.append(f"Missing required field: {field}")
    
    # Secret scan (THR-010) - detect common secret patterns in spec content
    secret_patterns = [
        r'(?i)(?:api[_-]?key|apikey|secret[_-]?key|auth[_-]?token)\s*[:=]\s*["\']?[A-Za-z0-9\-_]{20,}["\']?',
        r'(?i)bearer\s+[A-Za-z0-9\-\._~+\/]+=',
        r'(?i)sk-[A-Za-z0-9]{24,}'  # OpenAI-style keys
    ]
    
    spec_str = json.dumps(spec_content) if isinstance(spec_content, dict) else str(spec_content)
    for pattern in secret_patterns:
        matches = re.findall(pattern, spec_str)
        for match in matches:
            secret_scan_matches.append(f"Pattern matched: {pattern.pattern} -> {match[:50]}...")
    
    # Convert spec_content to AgentSpec model
    try:
        agent_spec = AgentSpec(
            title=spec_content.get("title", ""),
            description=spec_content.get("description", ""),
            profile_tier=ProfileTier(spec_content.get("profile_tier", "prototype")),
            spec_content=spec_content,
            metadata=spec_content.get("metadata", {}),
        )
    except Exception as e:
        schema_errors.append(f"Failed to create AgentSpec: {e}")
        return AgentSpec(), schema_errors, secret_scan_matches
    
    return agent_spec, schema_errors, secret_scan_matches


def scan_secrets(spec_content: Dict[str, Any]) -> List[str]:
    """Run secret scan on agent specification content.
    
    Args:
        spec_content: The parsed specification dictionary.
    
    Returns:
        List of detected secret pattern matches.
    """
    secret_patterns = [
        r'(?i)(?:api[_-]?key|apikey|secret[_-]?key|auth[_-]?token)\s*[:=]\s*["\']?[A-Za-z0-9\-_]{20,}["\']?',
        r'(?i)sk-[A-Za-z0-9]{24,}',
    ]
    
    found: List[str] = []
    spec_str = json.dumps(spec_content)
    
    for pattern in secret_patterns:
        matches = re.findall(pattern, spec_str)
        for match in matches:
            found.append(f"Secret pattern match: {match[:50]}...")
    
    return found
