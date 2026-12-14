import { request } from "./client.js";

export const listRules = (projectId, type) => request(`/projects/${projectId}/rules?type=${type}`);
export const createRule = (projectId, data) => request(`/projects/${projectId}/rules`, "POST", data);
export const updateRule = (id, text) => request(`/rules/${id}`, "PATCH", { text });
export const deleteRule = (id) => request(`/rules/${id}`, "DELETE");
