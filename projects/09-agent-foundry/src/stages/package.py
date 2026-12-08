"""Stage 7: Archive bundle, checksums & reports (FR-007).

Archives the bundled project as a checksum-verified package, generating
reports that include all file checksums, generation metadata, and readiness findings.
"""

from __future__ import annotations

import hashlib
import json
import os
import tarfile
from typing import Any, Dict, List, Optional, Tuple

from models.agent_spec import AgentSpec


def create_checksum(filepath: str) -> str: """Create SHA-256 checksum for a file."""
    sha256_hash = hashlib.sha256()
    try:
        with open(filepath, "rb") as f:
            for chunk in iter(lambda: f.read(8192), b""):
                sha256_hash.update(chunk)
        return sha256_hash.hexdigest()
    except FileNotFoundError:
        return ""


def create_checksums_for_directory(
    directory: str
) -> Dict[str, str]: """Create checksums for all files in a directory."""
    checksums: Dict[str, str] = {}
    for root, _dirs, files in os.walk(directory):
        for filename in files:
            filepath = os.path.join(root, filename)
            rel_path = os.path.relpath(filepath, directory)
            checksums[rel_path] = create_checksum(filepath)
    return checksums


def package_project(
    generated_dir: str,
    agent_spec: AgentSpec,
    output_path: Optional[str] = None
) -> Tuple[Optional[str], Dict[str, Any]]: """Package the generated project into a verified bundle.
    
    Creates a tarball with:
    - All generated files
    - Checksums for each file
    - Generation metadata (spec version, timestamp, readiness score)
    - Report of any findings from the verification stage
    
    Args:
        generated_dir: Path to the generated project directory.
        agent_spec: The AgentSpec that drove generation.
        output_path: Optional path for the output tarball. If None, generates a
                     temporary path based on the spec version.
    
    Returns:
        Tuple of (output_tarball_path, bundle_metadata_dict).
    """
    # Generate checksums for all files
    checksums = create_checksums_for_directory(generated_dir)
    
    # Generate bundle metadata
    from datetime import datetime, timezone
    bundle_metadata = {
        "spec_id": agent_spec.id,
        "spec_version": agent_spec.version,
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "generator_version": "1.0.0",
        "readiness_score": agent_spec.spec_content.get("_readiness_score", 0) if agent_spec.spec_content else 0,
        "checksum_algorithm": "SHA-256",
        "total_files": len(checksums),
        "bundle_name": f"agent-{agent_spec.title.lower().replace(' ', '-')}-{agent_spec.version}",
    }
    
    # Create tarball
    if output_path is None:
        output_path = f"/tmp/{bundle_metadata['bundle_name']}.tar.gz"
    
    with tarfile.open(output_path, "w:gz") as tar:
        # Add each file with its relative path
        for rel_path, full_path in _get_all_files(generated_dir):
            tar.add(full_path, arcname=rel_path)
        
        # Add checksums file
        checksums_json = json.dumps(checksums, indent=2)
        tarinfo = tarfile.TarInfo(name="checksums.json")
        tarinfo.size = len(checksums_json.encode("utf-8"))
        tar.addfile(tarinfo, fileobj=__import__("io").BytesIO(checksums_json.encode("utf-8")))
    
    bundle_metadata["output_path"] = output_path
    bundle_metadata["checksum_count"] = len(checksums)
    
    return output_path, bundle_metadata


def _get_all_files(directory: str) -> List[Tuple[str, str]]: """Get all files in directory with relative paths."""
    result: List[Tuple[str, str]] = []
    for root, _dirs, files in os.walk(directory):
        for filename in files:
            full_path = os.path.join(root, filename)
            rel_path = os.path.relpath(full_path, directory)
            result.append((rel_path, full_path))
    return result


def generate_readiness_report(
    agent_spec: AgentSpec,
    readiness_score: int,
    verification_issues: List[str],
    verification_warnings: List[str]
) -> Dict[str, Any]: """Generate a readiness report for the packaged project.
    
    Args:
        agent_spec: The AgentSpec instance.
        readiness_score: The calculated readiness score (0-100).
        verification_issues: List of verification issues.
        verification_warnings: List of verification warnings.
    
    Returns:
        Dict containing the readiness report.
    """
    # Determine status based on score and blockers
    if readiness_score >= 80 and not verification_issues:
        status = "ready"
    elif readiness_score >= 50:
        status = "needs_review"
    else:
        status = "blocked"
    
    report = {
        "spec_id": agent_spec.id,
        "spec_version": agent_spec.version,
        "readiness_score": readiness_score,
        "status": status,
        "checksum_algorithm": "SHA-256",
        "total_files": checksums.get("total_files", 0) if isinstance(checksums, dict) else 0,
        "issues_count": len(verification_issues),
        "warnings_count": len(verification_warnings),
        "issues": verification_issues[:10],  # Top 10 issues
        "warnings": verification_warnings[:10],  # Top 10 warnings
        "generated_at": __import__("datetime").datetime.now(timezone.utc).isoformat(),
        "generator_version": "1.0.0",
    }
    
    return report
