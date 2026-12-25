import type { CatalogAgent } from "./catalog.types";

// Static demonstration fixtures. Replace with an authenticated API query in a later step.
export const demoCatalogAgents: CatalogAgent[] = [
  {
    id: "AG-001", name: "Code Review Agent",
    description: "Reviews pull requests for maintainability, correctness, and engineering standards.",
    category: "Development", technologies: ["GitHub", "Python", "TypeScript"],
    ownerTeam: "Platform Engineering", version: "1.4.0", lifecycle: "published",
    visibility: "enterprise", updatedAt: "Dec 18, 2026", executions30d: 642, successRate: 99.2, featured: true,
  },
  {
    id: "AG-002", name: "Documentation Agent",
    description: "Generates and maintains technical documentation from approved project sources.",
    category: "Productivity", technologies: ["Markdown", "Python", "Git"],
    ownerTeam: "Platform Engineering", version: "2.1.0", lifecycle: "published",
    visibility: "enterprise", updatedAt: "Dec 16, 2026", executions30d: 418, successRate: 98.7,
  },
  {
    id: "AG-003", name: "SQL Assistant",
    description: "Helps analysts explore data and draft governed, read-only SQL queries.",
    category: "Data", technologies: ["SQL", "PostgreSQL", "Python"],
    ownerTeam: "Data & Analytics", version: "1.2.3", lifecycle: "published",
    visibility: "team", updatedAt: "Dec 15, 2026", executions30d: 306, successRate: 96.4,
  },
  {
    id: "AG-004", name: "Security Assessment",
    description: "Assesses application designs against security controls and organizational standards.",
    category: "Security", technologies: ["OWASP", "Python", "REST"],
    ownerTeam: "Security", version: "1.0.2", lifecycle: "published",
    visibility: "enterprise", updatedAt: "Dec 12, 2026", executions30d: 221, successRate: 99.6, featured: true,
  },
  {
    id: "AG-005", name: "Requirements Analyst",
    description: "Structures business requirements, identifies gaps, and proposes acceptance criteria.",
    category: "Business Analysis", technologies: ["Python", "Jira", "REST"],
    ownerTeam: "Enterprise Apps", version: "0.8.0", lifecycle: "draft",
    visibility: "team", updatedAt: "Dec 20, 2026", executions30d: 0, successRate: 0,
  },
  {
    id: "AG-006", name: "Legacy Modernization Advisor",
    description: "Analyzes legacy application characteristics and outlines modernization options.",
    category: "Architecture", technologies: ["Java", "Azure", "Python"],
    ownerTeam: "Architecture", version: "0.9.1", lifecycle: "draft",
    visibility: "private", updatedAt: "Dec 19, 2026", executions30d: 0, successRate: 0,
  },
  {
    id: "AG-007", name: "Test Case Generator",
    description: "Proposes test scenarios and test cases from requirements and code context.",
    category: "Development", technologies: ["Playwright", "Pytest", "TypeScript"],
    ownerTeam: "Quality Engineering", version: "1.7.0", lifecycle: "deprecated",
    visibility: "team", updatedAt: "Nov 28, 2026", executions30d: 55, successRate: 94.5,
  },
  {
    id: "AG-008", name: "Incident Triage Agent",
    description: "Classifies operational incidents and prepares a structured investigation summary.",
    category: "Operations", technologies: ["Azure", "REST", "Python"],
    ownerTeam: "Cloud Operations", version: "1.1.0", lifecycle: "published",
    visibility: "enterprise", updatedAt: "Dec 10, 2026", executions30d: 189, successRate: 97.8,
  },
];
