import { create } from "zustand";
import { addEdge, type Connection, type EdgeChange, type NodeChange } from "@xyflow/react";
import type {
  EvalSuiteSpec,
  GitHubConfig,
  GuardrailRule,
  NodeKind,
  RuntimeConfig,
  ViewMode,
} from "@/types/spec";
import type { StudioEdge, StudioNode, StudioNodeData } from "@/types/graph";
import type { ValidationIssue } from "@/types/validation";
import { createEntityId } from "@/lib/utils";
import {
  DEFAULT_EVALS,
  DEFAULT_GITHUB_CONFIG,
  DEFAULT_RUNTIME_CONFIG,
  INITIAL_EDGES,
  INITIAL_NODES,
  INITIAL_SPEC_METADATA,
} from "./presets";
import { validateWorkflowGraph } from "@/compiler/validator";
import { compileGraphToSpec } from "@/compiler/graphToSpec";
import { dumpSpecToYaml, parseYamlToSpec } from "@/compiler/yamlSerializer";
import { hydrateSpecToGraph } from "@/compiler/specToGraph";

interface StudioState {
  projectName: string;
  projectDescription: string;
  github: GitHubConfig;
  runtime: RuntimeConfig;
  nodes: StudioNode[];
  edges: StudioEdge[];
  evals: EvalSuiteSpec[];
  selectedNodeId: string | null;
  selectedEdgeId: string | null;
  viewMode: ViewMode;
  activeDrawer: "none" | "github" | "evals" | "validation";
  yamlError: string | null;

  // Graph & selection actions
  onNodesChange: (changes: NodeChange<StudioNode>[]) => void;
  onEdgesChange: (changes: EdgeChange<StudioEdge>[]) => void;
  onConnect: (connection: Connection) => void;
  addNode: (kind: NodeKind, position?: { x: number; y: number }) => string;
  updateNodeData: (nodeId: string, patch: Partial<StudioNodeData>) => void;
  removeNode: (nodeId: string) => void;
  updateEdgeData: (
    edgeId: string,
    patch: { condition?: string; isDefault?: boolean }
  ) => void;
  selectNode: (nodeId: string | null) => void;
  selectEdge: (edgeId: string | null) => void;

  // Guardrails & Evals actions
  addGuardrailToNode: (nodeId: string, rule: GuardrailRule) => void;
  removeGuardrailFromNode: (nodeId: string, ruleId: string) => void;
  addEvalSuite: (suite: EvalSuiteSpec) => void;
  removeEvalSuite: (suiteId: string) => void;

  // Project, GitHub, View & YAML sync actions
  setProjectMeta: (name: string, description: string) => void;
  setGithubConfig: (github: GitHubConfig) => void;
  setViewMode: (mode: ViewMode) => void;
  setActiveDrawer: (
    drawer: "none" | "github" | "evals" | "validation"
  ) => void;
  setNodesAndEdges: (nodes: StudioNode[], edges: StudioEdge[]) => void;
  exportYaml: () => string;
  importYaml: (rawYaml: string) => boolean;

  // Derived helpers
  getValidationIssues: () => ValidationIssue[];
}

function defaultDataForKind(kind: NodeKind, count: number): StudioNodeData {
  switch (kind) {
    case "start":
      return { label: `Start ${count}`, kind: "start" };
    case "router":
      return { label: `Router ${count}`, kind: "router" };
    case "parallel":
      return {
        label: `Parallel Block ${count}`,
        kind: "parallel",
        branches: [],
        joinNodeId: "",
        joinPolicy: "wait_all",
      };
    case "human_approval":
      return {
        label: `Approval Gate ${count}`,
        kind: "human_approval",
        approval: {
          required: true,
          triggerWhen: "amount > 100",
          timeoutMinutes: 60,
          onTimeout: "reject",
          escalationChannel: "#approvals",
        },
      };
    case "agent":
    default:
      return {
        label: `Agent ${count}`,
        kind: "agent",
        model: "gpt-4o-mini",
        systemPrompt: "You are a helpful specialist agent.",
        tools: [],
        guardrails: [],
      };
  }
}

export const useStudioStore = create<StudioState>((set, get) => ({
  projectName: INITIAL_SPEC_METADATA.name,
  projectDescription: INITIAL_SPEC_METADATA.description,
  github: { ...DEFAULT_GITHUB_CONFIG },
  runtime: { ...DEFAULT_RUNTIME_CONFIG },
  nodes: INITIAL_NODES,
  edges: INITIAL_EDGES,
  evals: [...DEFAULT_EVALS],
  selectedNodeId: "agent_fraud",
  selectedEdgeId: null,
  viewMode: "canvas",
  activeDrawer: "none",
  yamlError: null,

  onNodesChange: (changes) =>
    set((state) => ({
      nodes: changes.applyTo(state.nodes),
    })),

  onEdgesChange: (changes) =>
    set((state) => ({
      edges: changes.applyTo(state.edges),
    })),

  onConnect: (connection) =>
    set((state) => ({
      edges: addEdge<StudioEdge>(
        {
          ...connection,
          id: createEntityId("edge"),
          data: { isDefault: true },
        },
        state.edges
      ),
    })),

  addNode: (kind, position = { x: 240, y: 160 }) => {
    const id = createEntityId(kind);
    const count = get().nodes.filter((n) => n.data.kind === kind).length + 1;
    const newNode: StudioNode = {
      id,
      type: kind,
      position,
      data: defaultDataForKind(kind, count),
    };
    set((state) => ({
      nodes: [...state.nodes, newNode],
      selectedNodeId: id,
      selectedEdgeId: null,
    }));
    return id;
  },

  updateNodeData: (nodeId, patch) =>
    set((state) => ({
      nodes: state.nodes.map((node) =>
        node.id === nodeId
          ? { ...node, data: { ...node.data, ...patch } }
          : node
      ),
    })),

  removeNode: (nodeId) =>
    set((state) => ({
      nodes: state.nodes.filter((n) => n.id !== nodeId),
      edges: state.edges.filter(
        (e) => e.source !== nodeId && e.target !== nodeId
      ),
      selectedNodeId:
        state.selectedNodeId === nodeId ? null : state.selectedNodeId,
    })),

  updateEdgeData: (edgeId, patch) =>
    set((state) => ({
      edges: state.edges.map((edge) =>
        edge.id === edgeId
          ? { ...edge, data: { ...edge.data, ...patch } }
          : edge
      ),
    })),

  selectNode: (nodeId) =>
    set({ selectedNodeId: nodeId, selectedEdgeId: null }),

  selectEdge: (edgeId) =>
    set({ selectedEdgeId: edgeId, selectedNodeId: null }),

  addGuardrailToNode: (nodeId, rule) =>
    set((state) => ({
      nodes: state.nodes.map((node) => {
        if (node.id !== nodeId) return node;
        const current = node.data.guardrails ?? [];
        return {
          ...node,
          data: { ...node.data, guardrails: [...current, rule] },
        };
      }),
    })),

  removeGuardrailFromNode: (nodeId, ruleId) =>
    set((state) => ({
      nodes: state.nodes.map((node) => {
        if (node.id !== nodeId) return node;
        const current = node.data.guardrails ?? [];
        return {
          ...node,
          data: {
            ...node.data,
            guardrails: current.filter((g) => g.id !== ruleId),
          },
        };
      }),
    })),

  addEvalSuite: (suite) =>
    set((state) => ({ evals: [...state.evals, suite] })),

  removeEvalSuite: (suiteId) =>
    set((state) => ({ evals: state.evals.filter((e) => e.id !== suiteId) })),

  setProjectMeta: (name, description) =>
    set({ projectName: name, projectDescription: description }),

  setGithubConfig: (github) => set({ github }),

  setViewMode: (viewMode) => set({ viewMode }),

  setActiveDrawer: (activeDrawer) => set({ activeDrawer }),

  setNodesAndEdges: (nodes, edges) => set({ nodes, edges }),

  exportYaml: () => {
    const s = get();
    const spec = compileGraphToSpec({
      projectName: s.projectName,
      projectDescription: s.projectDescription,
      github: s.github,
      runtime: s.runtime,
      nodes: s.nodes,
      edges: s.edges,
      evals: s.evals,
    });
    return dumpSpecToYaml(spec);
  },

  importYaml: (rawYaml) => {
    const result = parseYamlToSpec(rawYaml);
    if (!result.ok) {
      set({ yamlError: result.error });
      return false;
    }
    const { spec } = result;
    const { nodes, edges } = hydrateSpecToGraph(spec);
    set({
      projectName: spec.metadata.name,
      projectDescription: spec.metadata.description ?? "",
      github: { ...DEFAULT_GITHUB_CONFIG, ...spec.metadata.github },
      runtime: { ...DEFAULT_RUNTIME_CONFIG, ...spec.spec.runtime },
      evals: spec.spec.evals ?? [],
      nodes,
      edges,
      yamlError: null,
    });
    return true;
  },

  getValidationIssues: () => {
    const s = get();
    return validateWorkflowGraph(s.nodes, s.edges);
  },
}));
