
export type ProjectStatus =
  | "draft"
  | "in_progress"
  | "completed"
  | "archived";

export type ProjectType =
  | "web_application"
  | "mobile_application"
  | "api_backend"
  | "data_platform"
  | "ai_ml"
  | "enterprise_solution"
  | "other";

export interface Project {
  id: string;
  name: string;
  description: string;
  status: ProjectStatus;
  type?: ProjectType;
  createdAt: string;
  updatedAt: string;

  // Lifecycle information
  statusBeforeArchive?: Exclude<ProjectStatus, "archived">;
  archivedAt?: string;
}

export interface DashboardStats {
  totalProjects: number;
  inProgress: number;
  completed: number;
  drafts: number;
}

