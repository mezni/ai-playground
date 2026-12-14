
import type { Project } from "../types/project";

export const mockProjects: Project[] = [
  {
    id: "PRJ-001",
    name: "Customer Portal",
    description: "Enterprise customer self-service platform.",
    status: "in_progress",
    createdAt: "2026-11-20T10:00:00Z",
    updatedAt: "2026-12-10T14:30:00Z",
  },
  {
    id: "PRJ-002",
    name: "AI Knowledge Assistant",
    description: "Internal knowledge management using RAG.",
    status: "in_progress",
    createdAt: "2026-11-18T09:00:00Z",
    updatedAt: "2026-12-09T11:00:00Z",
  },
  {
    id: "PRJ-003",
    name: "Data Platform",
    description: "Modern enterprise data platform.",
    status: "draft",
    createdAt: "2026-12-01T08:00:00Z",
    updatedAt: "2026-12-08T16:00:00Z",
  },
  {
    id: "PRJ-004",
    name: "Payment API",
    description: "Secure payment integration services.",
    status: "completed",
    createdAt: "2026-10-10T10:00:00Z",
    updatedAt: "2026-11-25T12:00:00Z",
  },
  {
    id: "PRJ-005",
    name: "Mobile Banking",
    description: "Mobile banking application architecture.",
    status: "draft",
    createdAt: "2026-12-05T10:00:00Z",
    updatedAt: "2026-12-06T13:00:00Z",
  },
];

