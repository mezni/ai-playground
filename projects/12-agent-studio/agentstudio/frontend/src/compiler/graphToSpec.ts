import type {
  AgentProjectSpec,
  EvalSuiteSpec,
  GitHubConfig,
  RuntimeConfig,
  WorkflowEdgeSpec,
  WorkflowNodeSpec,
} from "@/types/spec";
import type { StudioEdge, StudioNode } from "@/types/graph";

interface CompileGraphInput {
  projectName: string;
  projectDescription: string;
  github: GitHubConfig;
  runtime: RuntimeConfig;
  nodes: StudioNode[];
  edges: StudioEdge[];
  evals: EvalSuiteSpec[];
}

export function compileGraphToSpec(input: CompileGraphInput): AgentProjectSpec {
  const specNodes: WorkflowNodeSpec[] = input.nodes.map((node) => {
    const base: WorkflowNodeSpec = {
      id: node.id,
      name: node.data.label,
      type: node.data.kind,
    };

    if (node.data.kind === "agent") {
      base.model = node.data.model ?? "gpt-4o-mini";
      base.systemPrompt = node.data.systemPrompt ?? "";
      base.tools = node.data.tools ?? [];
      base.guardrails = node.data.guardrails ?? [];
    }

    if (node.data.kind === "parallel") {
      base.parallel = {
        branches: node.data.branches ?? [],
        joinNodeId: node.data.joinNodeId ?? "",
        joinPolicy: node.data.joinPolicy ?? "wait_all",
      };
    }

    if (node.data.kind === "human_approval" && node.data.approval) {
      base.approval = { ...node.data.approval };
    }

    return base;
  });

  const specEdges: WorkflowEdgeSpec[] = input.edges.map((edge) => ({
    id: edge.id,
    source: edge.source,
    target: edge.target,
    ...(edge.sourceHandle ? { sourceHandle: edge.sourceHandle } : {}),
    ...(edge.data?.condition ? { condition: edge.data.condition } : {}),
    ...(edge.data?.isDefault !== undefined
      ? { isDefault: edge.data.isDefault }
      : {}),
  }));

  return {
    apiVersion: "agentstudio.io/v1",
    kind: "AgentProject",
    metadata: {
      name: input.projectName,
      description: input.projectDescription,
      github: { ...input.github },
    },
    spec: {
      runtime: { ...input.runtime },
      nodes: specNodes,
      edges: specEdges,
      evals: input.evals.map((ev) => ({ ...ev, metrics: [...ev.metrics] })),
    },
  };
}
