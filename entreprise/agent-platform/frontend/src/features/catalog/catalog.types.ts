export type AgentLifecycle = "published" | "draft" | "deprecated";
export type AgentVisibility = "enterprise" | "team" | "private";

export interface CatalogAgent {
  id: string;
  name: string;
  description: string;
  category: string;
  technologies: string[];
  ownerTeam: string;
  version: string;
  lifecycle: AgentLifecycle;
  visibility: AgentVisibility;
  updatedAt: string;
  executions30d: number;
  successRate: number;
  featured?: boolean;
}
