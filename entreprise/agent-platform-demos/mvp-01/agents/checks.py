"""Deterministic demo checks. Never use as a production security scanner."""
import ast
import re

def analyze(agent, code, file_name, enabled):
    findings=[]
    if agent in ("code-review-agent","security-agent") and "SEC-001" in enabled:
        for n,line in enumerate(code.splitlines(),1):
            if re.search(r"\b(?:API_KEY|SECRET_KEY)\s*=\s*(['\"])[^'\"]+\1",line):
                findings.append(dict(ruleId="SEC-001",severity="high",message="Potential hardcoded credential",file=file_name,line=n,source="demo-check"))
    if agent=="code-review-agent" and "QUAL-001" in enabled:
        for n,line in enumerate(code.splitlines(),1):
            if "TODO" in line:
                findings.append(dict(ruleId="QUAL-001",severity="low",message="TODO marker",file=file_name,line=n,source="demo-check"))
    if agent=="python-api-agent" and "PY-001" in enabled:
        try:
            tree=ast.parse(code)
            for node in ast.walk(tree):
                if isinstance(node,ast.FunctionDef) and node.name.startswith("get_") and node.returns is None:
                    findings.append(dict(ruleId="PY-001",severity="medium",message="Function lacks return annotation",file=file_name,line=node.lineno,source="ast"))
        except SyntaxError:
            findings.append(dict(ruleId="PY-001",severity="high",message="Invalid Python syntax",file=file_name,line=1,source="ast"))
    return findings
