"""Stage 5: Render target project tree.

Renders the complete project directory structure from the AgentSpec,
including base templates, custom stubs, and Kubernetes configuration.
"""

from __future__ import annotations

import json
import os
import shutil
import tempfile
from typing import Any, Dict, List, Optional, Any

from models.agent_spec import AgentSpec, ProfileTier


def render_project_tree(
    agent_spec: AgentSpec,
    output_dir: str,
    include_custom: bool = True,
    include_k8s: bool = True
) -> Tuple[bool, str]: """Render the complete project tree from AgentSpec.
    
    Creates the full directory structure including:
    - Base template files
    - Custom/ stubs (if specified and preserved)
    - Kubernetes configuration (if requested)
    - Configuration files (agent.yaml, requirements, etc.)
    
    Args:
        agent_spec: The AgentSpec instance driving generation.
        output_dir: Path where the project tree should be created.
        include_custom: Whether to include custom/ directory stubs.
        include_k8s: Whether to include Kubernetes configuration.
    
    Returns:
        Tuple of (success, message).
    """
    try:
        # Clean/create output directory
        if os.path.exists(output_dir):
            shutil.rmtree(output_dir)
        os.makedirs(output_dir, exist_ok=True)
        
        spec_content = agent_spec.spec_content or {}
        profile_tier = agent_spec.profile_tier
        
        # 1. Create base directory structure
        dirs_to_create = [
            "src",
            "tests",
            "docs",
            "config",
        ]
        
        if include_k8s and profile_tier != ProfileTier.PROTOTYPE:
            dirs_to_create.append("k8s")
        
        if include_custom:
            dirs_to_create.append("custom")
        
        for d in dirs_to_create:
            os.makedirs(os.path.join(output_dir, d), exist_ok=True)
        
        # 2. Create configuration files
        # agent.yaml - the specification file
        agent_yaml = {
            "title": agent_spec.title,
            "description": agent_spec.description,
            "profile_tier": agent_spec.profile_tier,
            "version": agent_spec.version,
            "governance": agent_spec.governance or {},
            "metadata": agent_spec.metadata or {}
        }
        
        with open(os.path.join(output_dir, "agent.yaml"), "w") as f:
            yaml_content = json.dumps(agent_yaml, indent=2)  # Simplified; real use would use yaml
            f.write(yaml_content)
        
        # 3. Create Python package structure
        src_dir = os.path.join(output_dir, "src")
        packages_dir = os.path.join(src_dir, "agent")
        os.makedirs(packages_dir, exist_ok=True)
        
        # __init__.py
        with open(os.path.join(packages_dir, "__init__.py"), "w") as f:
            f.write('"""Auto-generated agent package."""\n')
        
        # main.py - entry point
        with open(os.path.join(packages_dir, "main.py"), "w") as f:
            f.write('''"""Main entry point for the generated agent."""
from agent import app

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
''')
        
        # 4. Create requirements.txt
        with open(os.path.join(output_dir, "requirements.txt"), "w") as f:
            f.write("""# Auto-generated requirements
fastapi>=0.100.0
pydantic>=2.5.0
""")
        
        # 5. Create Kubernetes config (if requested and not prototype)
        if include_k8s and profile_tier != ProfileTier.PROTOTYPE:
            k8s_dir = os.path.join(output_dir, "k8s")
            
            # Deployment
            deployment = api_version = "apps/v1"
            with open(os.path.join(k8s_dir, "deployment.yaml"), "w") as f:
                f.write(f"""apiVersion: {api_version}/kind
kind: Deployment
metadata:
  name: {agent_spec.title.lower().replace(' ', '-')}
  labels:
    agent: {agent_spec.title}
spec:
  replicas: 1
  selector:
    matchLabels:
      agent: {agent_spec.title.lower().replace(' ', '-')}
  template:
    metadata:
      labels:
        agent: {agent_spec.title.lower().replace(' ', '-')}
    spec:
      containers:
      - name: agent
      - image: your-registry/{agent_spec.title.lower().replace(' ', '-')}:{{imageTag}}
        ports:
        - containerPort: 8000
        env:
        - name: AGENT_SPEC_ID
          value: "{agent_spec.id}"
""")
            
            # Service
            with open(os.path.join(k8s_dir, "service.yaml"), "w") as f:
                f.write(f"""apiVersion: v1
kind: Service
metadata:
  name: {agent_spec.title.lower().replace(' ', '-')}-service
spec:
  selector:
    agent: {agent_spec.title.lower().replace(' ', '-')}
  ports:
    - protocol: TCP
      port: 80
      target: 8000
  type: ClusterIP
""")
        
        # 5. Create custom/ stubs if present
        if include_custom and agent_spec.metadata.get("has_custom_hooks", False):
            custom_dir = os.path.join(output_dir, "custom")
            with open(os.path.join(custom_dir, "hooks.py"), "w") as f:
                f.write('''"""Custom hooks for the generated agent."""
def pre_start_hook():
    """Called before agent generation starts."""
    pass

def post_generate_hook():
    """Called after agent generation completes."""
    pass
''')
        
        return True, f"Project tree rendered successfully to {output_dir}"
    
    except Exception as e:
        return False, f"Failed to render project tree: {e}"
