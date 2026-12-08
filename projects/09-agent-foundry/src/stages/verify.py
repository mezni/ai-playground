"""Stage 6: AST/static/security/hook verification (FR-006).

Performs AST/static/security/hook verification on the generated project,
checking for common security issues, validated custom hooks, and structural correctness.
"""

from __future__ import annotations

import ast
import os
import re
from typing import Any, Dict, List, Tuple, Optional

from models.agent_spec import AgentSpec


def verify_generated_project(
    generated_dir: str,
    agent_spec: AgentSpec
) -> Tuple[int, List[str], List[str]]: """Verify the generated project for issues.
    
    Checks:
    - AST validity of Python files
    - Common security issues (hardcoded secrets, etc.)
    - Custom hook validation
    - Structural correctness
    
    Returns:
        Tuple of (issue_count, issues, warnings).
    """
    issues: List[str] = []
    warnings: List[str] = []
    
    # Check Python files for AST validity
    python_files: List[str] = []
    for root, dirs, files in os.walk(generated_dir):
        for file in files:
            if file.endswith(".py"):
                python_files.append(os.path.join(root, file))
    
    for py_file in python_files:
        try:
            with open(py_file, "r") as f:
                content = f.read()
            ast.parse(content)
        except SyntaxError as e:
            issues.append(f"Python syntax error in {py_file}: {e}")
        except Exception as e:
            warnings.append(f"Could not parse {py_file}: {e}")
    
    # Check for hardcoded secrets in generated files
    secret_patterns = [
        r'(?i)(?:api[_-]?key|apikey|secret[_-]?key)\s*=\s*["\'][^"\']{20,}["\']',
        r'(?i)bearer\s+["\'][^"\']{20,}["\']',
    ]
    
    for py_file in python_files:
        try:
            with open(py_file, "r") as f:
                content = f.read()
            for pattern in secret_patterns:
                matches = re.findall(pattern, content)
                for match in matches:
                    warnings.append(f"Potential hardcoded secret in {py_file}: {match[:50]}...")
        except Exception:
            pass
    
    # Validate custom/ hooks if present
    custom_dir = os.path.join(generated_dir, "custom")
    if os.path.exists(custom_dir):
        hooks_file = os.path.join(custom_dir, "hooks.py")
        if os.path.exists(hooks_file):
            try:
                with open(hooks_file, "r") as f:
                    content = f.read()
                ast.parse(content)  # Verify Python syntax
            except SyntaxError as e:
                issues.append(f"Custom hooks syntax error in {hooks_file}: {e}")
            except Exception as e:
                warnings.append(f"Could not parse custom hooks in {hooks_file}: {e}")
    
    # Check for required configuration files
    required_files = ["agent.yaml", "requirements.txt"]
    for req_file in required_files:
        if not os.path.exists(os.path.join(generated_dir, req_file)):
            warnings.append(f"Missing recommended file: {req_file}")
    
    return len(issues), issues, warnings


def check_custom_hook_validity(
    generated_dir: str,
    agent_spec: AgentSpec
) -> Tuple[bool, List[str]]: """Validate custom hooks against specification.
    
    Args:
        generated_dir: Path to the generated project directory.
        agent_spec: The original AgentSpec.
    
    Returns:
        Tuple of (is_valid, validity_issues).
    """
    issues: List[str] = []
    
    custom_dir = os.path.join(generated_dir, "custom")
    if not os.path.exists(custom_dir):
        return True, []  # No custom hooks to validate
    
    hooks_file = os.path.join(custom_dir, "hooks.py")
    if os.path.exists(hooks_file):
        # Check that hooks follow the expected pattern
        try:
            with open(hooks_file, "r") as f:
                content = f.read()
            
            # Check for expected hook functions
            has_pre_start = "pre_start_hook" in content
            has_post_generate = "post_generate_hook" in content
            
            if not has_pre_start:
                issues.append("Custom hooks missing pre_start_hook function")
            if not has_post_generate:
                issues.append("Custom hooks missing post_generate_hook function")
        except Exception as e:
            issues.append(f"Error reading custom hooks: {e}")
    
    return len(issues) == 0, issues
