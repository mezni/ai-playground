import type { Team } from "./teams.types";

export const demoTeams: Team[] = [
  {
    id: "team-platform",
    name: "Platform Engineering",
    slug: "platform-engineering",
    description: "Builds and operates shared developer platforms, runtime services, and engineering enablement.",
    owner: "Olivia Chen",
    status: "Active",
    memberCount: 8,
    publishedAgents: 4,
    createdAt: "2026-03-12",
    environments: ["DEV", "TEST", "PROD"],
    members: [
      { id: "u-001", name: "Olivia Chen", email: "olivia.chen@example.com", role: "Team Owner", status: "Active", lastActive: "Today" },
      { id: "u-002", name: "Noah Williams", email: "noah.williams@example.com", role: "Team Admin", status: "Active", lastActive: "Today" },
      { id: "u-003", name: "Ava Patel", email: "ava.patel@example.com", role: "Developer", status: "Active", lastActive: "Yesterday" },
      { id: "u-004", name: "Liam Martin", email: "liam.martin@example.com", role: "Developer", status: "Active", lastActive: "Dec 21, 2026" },
      { id: "u-005", name: "Mia Thompson", email: "mia.thompson@example.com", role: "Viewer", status: "Invited", lastActive: "—" }
    ],
    agentGrants: [
      { agentName: "Code Review Agent", agentVersion: "v1.4.0", access: "Allowed", environments: ["DEV", "TEST"] },
      { agentName: "API Design Assistant", agentVersion: "v1.2.1", access: "Allowed", environments: ["DEV"] },
      { agentName: "Release Notes Agent", agentVersion: "v1.0.0", access: "Not granted", environments: [] }
    ]
  },
  {
    id: "team-data",
    name: "Data & Analytics",
    slug: "data-analytics",
    description: "Develops governed data products, analytics capabilities, and business intelligence solutions.",
    owner: "Ethan Brooks",
    status: "Active",
    memberCount: 12,
    publishedAgents: 3,
    createdAt: "2026-02-08",
    environments: ["DEV", "TEST"],
    members: [
      { id: "u-011", name: "Ethan Brooks", email: "ethan.brooks@example.com", role: "Team Owner", status: "Active", lastActive: "Today" },
      { id: "u-012", name: "Isabella Garcia", email: "isabella.garcia@example.com", role: "Team Admin", status: "Active", lastActive: "Yesterday" },
      { id: "u-013", name: "Lucas Wilson", email: "lucas.wilson@example.com", role: "Developer", status: "Active", lastActive: "Dec 22, 2026" }
    ],
    agentGrants: [
      { agentName: "SQL Assistant", agentVersion: "v2.0.0", access: "Allowed", environments: ["DEV", "TEST"] },
      { agentName: "KPI Explainer", agentVersion: "v1.1.0", access: "Allowed", environments: ["DEV"] }
    ]
  },
  {
    id: "team-architecture",
    name: "Enterprise Architecture",
    slug: "enterprise-architecture",
    description: "Maintains architecture standards, reference patterns, and solution governance.",
    owner: "Sophia Laurent",
    status: "Active",
    memberCount: 6,
    publishedAgents: 2,
    createdAt: "2026-01-19",
    environments: ["DEV", "TEST", "PROD"],
    members: [
      { id: "u-021", name: "Sophia Laurent", email: "sophia.laurent@example.com", role: "Team Owner", status: "Active", lastActive: "Today" },
      { id: "u-022", name: "James Anderson", email: "james.anderson@example.com", role: "Developer", status: "Active", lastActive: "Dec 20, 2026" }
    ],
    agentGrants: [
      { agentName: "Architecture Review Agent", agentVersion: "v1.3.2", access: "Allowed", environments: ["DEV", "TEST", "PROD"] }
    ]
  },
  {
    id: "team-innovation",
    name: "AI Innovation Lab",
    slug: "ai-innovation-lab",
    description: "Explores and validates new AI capabilities and agent patterns.",
    owner: "Daniel Kim",
    status: "Pending",
    memberCount: 3,
    publishedAgents: 0,
    createdAt: "2026-12-10",
    environments: ["DEV"],
    members: [
      { id: "u-031", name: "Daniel Kim", email: "daniel.kim@example.com", role: "Team Owner", status: "Active", lastActive: "Today" },
      { id: "u-032", name: "Emma Davis", email: "emma.davis@example.com", role: "Developer", status: "Invited", lastActive: "—" }
    ],
    agentGrants: []
  }
];
