import type { Edge, Node } from "@xyflow/react";
import type {
  GuardrailRule,
  HitlApprovalConfig,
  JoinPolicy,
  NodeKind,
} from "./spec";

export interface StudioNodeData extends Record<string, unknown> {
  label: string;
  kind: NodeKind;
  model?: string;
  systemPrompt?: string;
  tools?: string[];
  guardrails?: GuardrailRule[];
  branches?: string[];
  joinNodeId?: string;
  joinPolicy?: JoinPolicy;
  approval?: HitlApprovalConfig;
}

export type StudioNode = Node<StudioNodeData, NodeKind>;

export interface StudioEdgeData extends Record<string, unknown> {
  condition?: string;
  isDefault?: boolean;
}

export type StudioEdge = Edge<StudioEdgeData>;
