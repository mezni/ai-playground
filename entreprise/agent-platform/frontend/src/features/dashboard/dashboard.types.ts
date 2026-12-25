export interface DashboardTeam {
  id: string;
  name: string;
  slug: string;
  role: string;
}

export interface DashboardSummary {
  user_display_name: string;
  active_team_count: number;
  active_membership_count: number;
  teams: DashboardTeam[];
  unavailable_modules: string[];
}
