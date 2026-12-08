import type { StudioEdge, StudioNode } from "@/types/graph";
import type { ValidationIssue } from "@/types/validation";

export function validateWorkflowGraph(
  nodes: StudioNode[],
  edges: StudioEdge[]
): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));

  const hasStart = nodes.some((n) => n.data.kind === "start");
  if (!hasStart) {
    issues.push({
      id: "val_no_start",
      severity: "error",
      code: "MISSING_START_NODE",
      message: "Workflow requires a Start trigger node as its entrypoint.",
    });
  }

  for (const node of nodes) {
    const hasIncoming = edges.some((e) => e.target === node.id);
    const hasOutgoing = edges.some((e) => e.source === node.id);

    if (node.data.kind !== "start" && !hasIncoming && !hasOutgoing) {
      issues.push({
        id: `val_orphan_${node.id}`,
        severity: "warning",
        code: "DISCONNECTED_NODE",
        message: `"${node.data.label}" is not connected to any incoming or outgoing edge.`,
        nodeId: node.id,
      });
    }

    if (node.data.kind === "router") {
      const outgoing = edges.filter((e) => e.source === node.id);
      const hasDefault = outgoing.some(
        (e) => e.data?.isDefault || e.data?.condition === "default"
      );
      if (outgoing.length > 0 && !hasDefault) {
        issues.push({
          id: `val_router_default_${node.id}`,
          severity: "warning",
          code: "ROUTER_MISSING_DEFAULT",
          message: `Router "${node.data.label}" has no default fallback route.`,
          nodeId: node.id,
        });
      }
    }

    if (node.data.kind === "parallel") {
      const branches = node.data.branches ?? [];
      if (branches.length < 2) {
        issues.push({
          id: `val_parallel_branches_${node.id}`,
          severity: "error",
          code: "PARALLEL_EMPTY_BRANCHES",
          message: `Parallel node "${node.data.label}" needs at least 2 concurrent branch targets.`,
          nodeId: node.id,
        });
      }
      if (!node.data.joinNodeId || !nodeMap.has(node.data.joinNodeId)) {
        issues.push({
          id: `val_parallel_join_${node.id}`,
          severity: "warning",
          code: "PARALLEL_MISSING_JOIN",
          message: `Parallel node "${node.data.label}" does not reference a valid join target node.`,
          nodeId: node.id,
        });
      }
    }

    if (node.data.kind === "human_approval") {
      const trigger = node.data.approval?.triggerWhen?.trim() ?? "";
      if (!trigger) {
        issues.push({
          id: `val_hitl_trigger_${node.id}`,
          severity: "error",
          code: "HITL_MISSING_TRIGGER",
          message: `HITL gate "${node.data.label}" requires a triggerWhen expression.`,
          nodeId: node.id,
        });
      }
    }
  }

  return issues;
}
