# Contracts and API reference

## Agent invocation

`POST /executions` with `{ "agent": "code-review-agent", "teamId": "backend", "environment": "DEV", "input": {"fileName":"sample.py", "code":"..."}}`.

Result: `executionId`, `agent`, `agentVersion`, `teamId`, `environment`, `standardsSnapshot`, `durationMs`, `status`, `findings`, `diagnostics`.

## Agent worker JSON contract

The worker receives `{ "agent": "...", "input": {"code":"...","fileName":"..."}, "standards": {"version":"...","rules":[],"digest":"sha256:..."} }` on stdin and returns `{ "status":"succeeded", "findings":[], "diagnostics":[] }` on stdout.

## Findings

Fields: `ruleId`, `severity`, `message`, `file`, `line`, `source`. `status=succeeded` means the execution completed, not that the reviewed code passed all rules.

## MCP tools

`list_agents`, `invoke_agent(agent, code, file_name)`, `get_execution(execution_id)`; all forward to Platform API.

## Demonstration restrictions

The `X-Demo-Team` header is **not authentication**. Agent manifests are examples and the seed registry is not a full lifecycle manager. Production requires identity delegation, artifact signing, runtime isolation and permission enforcement at external resource boundaries.
