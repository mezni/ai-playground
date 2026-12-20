export const projectRoutes = {
  overview: (projectId: string) => `/projects/${projectId}`,

  requirements: (projectId: string) =>
    `/projects/${projectId}/requirements`,

  architecture: (projectId: string) =>
    `/projects/${projectId}/architecture`,

  components: (projectId: string) =>
    `/projects/${projectId}/architecture/components`,

  diagrams: (projectId: string) =>
    `/projects/${projectId}/architecture/diagrams`,

  decisions: (projectId: string) =>
    `/projects/${projectId}/architecture/decisions`,

  security: (projectId: string) =>
    `/projects/${projectId}/security`,

  findings: (projectId: string) =>
    `/projects/${projectId}/security/findings`,

  costing: (projectId: string) =>
    `/projects/${projectId}/costing`,

  costComparison: (projectId: string) =>
    `/projects/${projectId}/costing/comparison`,

  documents: (projectId: string) =>
    `/projects/${projectId}/documents`,
};
