import { beforeEach, describe, expect, it } from "vitest";
import {
  archiveProject,
  createProject,
  getProjects,
  restoreProject,
  updateProject,
} from "./project-store";

describe("project store", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("initializes projects and persists them in localStorage", () => {
    const projects = getProjects();

    expect(projects.length).toBeGreaterThan(0);

    const persistedProjects = JSON.parse(
      localStorage.getItem("wasl.projects") ?? "[]",
    );

    expect(persistedProjects).toHaveLength(projects.length);
  });

  it("creates a project with draft status", () => {
    const project = createProject({
      name: "New Test Project",
      description: "Project created by an automated test.",
      type: "web_application",
    });

    expect(project.id).toBeTruthy();
    expect(project.name).toBe("New Test Project");
    expect(project.status).toBe("draft");
    expect(project.type).toBe("web_application");
    expect(project.createdAt).toBeTruthy();
    expect(project.updatedAt).toBe(project.createdAt);

    expect(getProjects()).toContainEqual(project);
  });

  it("updates project information without changing its identity or status", () => {
    const original = getProjects()[0];

    const updated = updateProject(original.id, {
      name: "Updated Test Project",
      description: "Updated description.",
      type: "api_backend",
    });

    expect(updated).not.toBeNull();
    expect(updated?.id).toBe(original.id);
    expect(updated?.name).toBe("Updated Test Project");
    expect(updated?.description).toBe("Updated description.");
    expect(updated?.type).toBe("api_backend");
    expect(updated?.status).toBe(original.status);
    expect(updated?.createdAt).toBe(original.createdAt);
    expect(updated?.updatedAt).toBeTruthy();
  });

  it("returns null when updating a project that does not exist", () => {
    const updated = updateProject("missing-project", {
      name: "Unknown Project",
      description: "",
      type: "other",
    });

    expect(updated).toBeNull();
  });

  it("archives a project and preserves its previous status", () => {
    const original = getProjects()[0];

    const archived = archiveProject(original.id);

    expect(archived).not.toBeNull();
    expect(archived?.status).toBe("archived");
    expect(archived?.statusBeforeArchive).toBe(original.status);
    expect(archived?.archivedAt).toBeTruthy();
    expect(archived?.updatedAt).toBe(archived?.archivedAt);
    expect(archived?.id).toBe(original.id);
    expect(archived?.createdAt).toBe(original.createdAt);
  });

  it("restores a project to its previous status", () => {
    const original = getProjects()[0];

    archiveProject(original.id);
    const restored = restoreProject(original.id);

    expect(restored).not.toBeNull();
    expect(restored?.status).toBe(original.status);
    expect(restored?.statusBeforeArchive).toBeUndefined();
    expect(restored?.archivedAt).toBeUndefined();
    expect(restored?.id).toBe(original.id);
    expect(restored?.createdAt).toBe(original.createdAt);
  });

  it("returns null when archiving or restoring a missing project", () => {
    expect(archiveProject("missing-project")).toBeNull();
    expect(restoreProject("missing-project")).toBeNull();
  });

  it("persists archive and restore changes", () => {
    const original = getProjects()[0];

    archiveProject(original.id);

    const archivedFromStorage = getProjects().find(
      (project) => project.id === original.id,
    );

    expect(archivedFromStorage?.status).toBe("archived");

    restoreProject(original.id);

    const restoredFromStorage = getProjects().find(
      (project) => project.id === original.id,
    );

    expect(restoredFromStorage?.status).toBe(original.status);
  });
});
