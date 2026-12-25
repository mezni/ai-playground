import type {
  ActivityItem,
  DashboardMetrics,
  PopularAgent,
  RecentExecution,
} from "./dashboard.types";

// Demonstration fixtures only. Replace this module with API-backed hooks in MVP1-09.
export const demoMetrics: DashboardMetrics = {
  publishedAgents: 24,
  totalExecutions: 1842,
  successRate: 98.4,
  activeTeams: 8,
  executionsTrend: 12.8,
  successRateTrend: 1.2,
};

export const demoExecutions: RecentExecution[] = [
  { id: "EX-2048", agentName: "Code Review Agent", teamName: "Platform Engineering", status: "succeeded", startedAt: "2 min ago", duration: "18s" },
  { id: "EX-2047", agentName: "Security Assessment", teamName: "Security", status: "running", startedAt: "5 min ago", duration: "—" },
  { id: "EX-2046", agentName: "SQL Assistant", teamName: "Data & Analytics", status: "failed", startedAt: "12 min ago", duration: "42s" },
  { id: "EX-2045", agentName: "Documentation Agent", teamName: "Platform Engineering", status: "succeeded", startedAt: "18 min ago", duration: "31s" },
  { id: "EX-2044", agentName: "Requirements Analyst", teamName: "Enterprise Apps", status: "queued", startedAt: "21 min ago", duration: "—" },
];

export const demoPopularAgents: PopularAgent[] = [
  { id: "AG-001", name: "Code Review Agent", category: "Development", executions: 642, successRate: 99.2 },
  { id: "AG-002", name: "Documentation Agent", category: "Productivity", executions: 418, successRate: 98.7 },
  { id: "AG-003", name: "SQL Assistant", category: "Data", executions: 306, successRate: 96.4 },
  { id: "AG-004", name: "Security Assessment", category: "Security", executions: 221, successRate: 99.6 },
];

export const demoActivity: ActivityItem[] = [
  { id: "AC-01", title: "Code Review Agent published", description: "Version 1.4.0 · Platform Engineering", occurredAt: "Today, 10:42 AM", kind: "published" },
  { id: "AC-02", title: "Execution completed", description: "EX-2048 · Code Review Agent", occurredAt: "Today, 10:39 AM", kind: "execution" },
  { id: "AC-03", title: "Approval required", description: "Production deployment · Security Assessment", occurredAt: "Today, 10:31 AM", kind: "approval" },
  { id: "AC-04", title: "Policy updated", description: "Default tool access policy · Security", occurredAt: "Today, 9:58 AM", kind: "policy" },
];
