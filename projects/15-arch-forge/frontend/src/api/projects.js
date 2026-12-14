import { request } from "./client.js";

export const listProjects = () => request("/projects");
export const getProject = (id) => request(`/projects/${id}`);
export const createProject = (data) => request("/projects", "POST", data);
export const updateProject = (id, data) => request(`/projects/${id}`, "PATCH", data);
export const deleteProject = (id) => request(`/projects/${id}`, "DELETE");
