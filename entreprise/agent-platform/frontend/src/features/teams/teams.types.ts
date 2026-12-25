export type TeamStatus = "Active" | "Pending" | "Suspended";
export type TeamRole = "Team Owner" | "Team Admin" | "Developer" | "Viewer";
export type AccessLevel = "Allowed" | "Not granted";

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: TeamRole;
  status: "Active" | "Invited";
  lastActive: string;
}

export interface AgentGrant {
  agentName: string;
  agentVersion: string;
  access: AccessLevel;
  environments: string[];
}

export interface Team {
  id: string;
  name: string;
  slug: string;
  description: string;
  owner: string;
  status: TeamStatus;
  memberCount: number;
  publishedAgents: number;
  createdAt: string;
  environments: string[];
  members: TeamMember[];
  agentGrants: AgentGrant[];
}
