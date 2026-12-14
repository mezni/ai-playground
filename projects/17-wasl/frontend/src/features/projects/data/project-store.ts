
import { mockProjects } from "@/features/dashboard/data/mock-projects";
import type {
  Project,
  ProjectType,
} from "@/features/dashboard/types/project";

const STORAGE_KEY = "wasl.projects";

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

export function getProjects(): Project[] {
  if (!isBrowser()) return mockProjects;

  const stored = localStorage.getItem(STORAGE_KEY);

  if (!stored) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(mockProjects));
    return mockProjects;
  }

  try {
    return JSON.parse(stored) as Project[];
  } catch {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(mockProjects));
    return mockProjects;
  }
}

function saveProjects(projects: Project[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));

  window.dispatchEvent(new Event("wasl:projects-updated"));
}

export function createProject(input: {
  name: string;
  description: string;
  type: ProjectType;
}): Project {
  const now = new Date().toISOString();

  const project: Project = {
    id: crypto.randomUUID(),
    name: input.name.trim(),
    description: input.description.trim(),
    type: input.type,
    status: "draft",
    createdAt: now,
    updatedAt: now,
  };

  const projects = getProjects();
  saveProjects([project, ...projects]);

  return project;
}

export interface UpdateProjectInput {
  name: string;
  description: string;
  type: ProjectType;
}

export function updateProject(
  projectId: string,
  input: UpdateProjectInput,
) {
  const projects = getProjects();
  const projectIndex = projects.findIndex(
    (project) => project.id === projectId,
  );

  if (projectIndex === -1) return null;

  const updatedProject = {
    ...projects[projectIndex],
    name: input.name.trim(),
    description: input.description.trim(),
    type: input.type,
    updatedAt: new Date().toISOString(),
  };

  const updatedProjects = [...projects];
  updatedProjects[projectIndex] = updatedProject;

  localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedProjects));
  window.dispatchEvent(new Event("wasl:projects-updated"));

  return updatedProject;
}

export function archiveProject(projectId: string) {
  const projects = getProjects();

  const projectIndex = projects.findIndex(
    (project) => project.id === projectId,
  );

  if (projectIndex === -1) return null;

  const project = projects[projectIndex];

  if (project.status === "archived") return project;

  const now = new Date().toISOString();

  const updatedProject = {
    ...project,
    statusBeforeArchive: project.status,
    status: "archived" as const,
    archivedAt: now,
    updatedAt: now,
  };

  const updatedProjects = [...projects];
  updatedProjects[projectIndex] = updatedProject;

  localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedProjects));
  window.dispatchEvent(new Event("wasl:projects-updated"));

  return updatedProject;
}

export function restoreProject(projectId: string) {
  const projects = getProjects();

  const projectIndex = projects.findIndex(
    (project) => project.id === projectId,
  );

  if (projectIndex === -1) return null;

  const project = projects[projectIndex];

  if (project.status !== "archived") return project;

  const now = new Date().toISOString();

  const updatedProject = {
    ...project,
    status: project.statusBeforeArchive ?? "draft",
    statusBeforeArchive: undefined,
    archivedAt: undefined,
    updatedAt: now,
  };

  const updatedProjects = [...projects];
  updatedProjects[projectIndex] = updatedProject;

  localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedProjects));
  window.dispatchEvent(new Event("wasl:projects-updated"));

  return updatedProject;
}

