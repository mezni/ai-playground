import type { AgentProjectSpec } from "@/types/spec";
import type { StudioEdge, StudioNode } from "@/types/graph";

export function hydrateSpecToGraph(spec: AgentProjectSpec): {
  nodes: StudioNode[];
  edges: StudioEdge[];
} {
  const nodes: StudioNode[] = spec.spec.nodes.map((n, index) => {
    const col = index % 3;
    const row = Math.floor(index / 3);

    return {
      id: n.id,
      type: n.type,
      position: { x: 80 + col * 290, y: 80 + row * 190 },
      data: {
        label: n.name,
        kind: n.type,
        model: n.model,
        systemPrompt: n.systemPrompt,
        tools: n.tools ?? [],
        guardrails: n.guardrails ?? [],
        branches: n.parallel?.branches,
        joinNodeId: n.parallel?.joinNodeId,
        joinPolicy: n.parallel?.joinPolicy,
        approval: n.approval,
      },
    };
  });

  const edges: StudioEdge[] = spec.spec.edges.map((e) => ({
    id: e.id,
    source: e.source,
    target: e.target,
    sourceHandle: e.sourceHandle,
    data: {
      condition: e.condition,
      isDefault: e.isDefault,
    },
  }));

  return { nodes, edges };
}
