import { useMemo, useState } from "react";
import { Badge } from "../../components/ui/Badge";
import { Card } from "../../components/ui/Card";
import { PageHeader } from "../../components/ui/PageHeader";
import { demoTeams } from "./teams.data";
import type { Team, TeamStatus } from "./teams.types";
import { TeamDetails } from "./components/TeamDetails";
import { TeamStatusBadge } from "./components/TeamStatusBadge";
import "./teams.css";

type StatusFilter = "All" | TeamStatus;

export function TeamsPage() {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<StatusFilter>("All");
  const [selectedTeam, setSelectedTeam] = useState<Team | null>(null);

  const filteredTeams = useMemo(() => demoTeams.filter((team) => {
    const term = query.trim().toLowerCase();
    const matchesQuery = !term || [team.name, team.slug, team.owner, team.description].some((value) => value.toLowerCase().includes(term));
    return matchesQuery && (status === "All" || team.status === status);
  }), [query, status]);

  if (selectedTeam) {
    const current = demoTeams.find((team) => team.id === selectedTeam.id) ?? selectedTeam;
    return <div className="teams-page"><TeamDetails team={current} onBack={() => setSelectedTeam(null)} /></div>;
  }

  const activeCount = demoTeams.filter((team) => team.status === "Active").length;
  const memberTotal = demoTeams.reduce((sum, team) => sum + team.memberCount, 0);
  const agentTotal = demoTeams.reduce((sum, team) => sum + team.publishedAgents, 0);

  return (
    <div className="teams-page">
      <PageHeader
        title="Teams & administration"
        description="Manage team ownership, membership, and access scope across the platform."
      />
      <div className="teams-demo-banner"><span className="teams-demo-dot" /> DEMO DATA <span>Read-only preview — changes are not persisted.</span></div>

      <div className="teams-kpis">
        <Card><span className="team-metric-label">Total teams</span><strong>{demoTeams.length}</strong><small>Registered workspaces</small></Card>
        <Card><span className="team-metric-label">Active teams</span><strong>{activeCount}</strong><small>Currently enabled</small></Card>
        <Card><span className="team-metric-label">Team members</span><strong>{memberTotal}</strong><small>Summed directory counts</small></Card>
        <Card><span className="team-metric-label">Published agents</span><strong>{agentTotal}</strong><small>Across listed teams</small></Card>
      </div>

      <div className="teams-toolbar">
        <label className="teams-search"><span>⌕</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search teams, owners, descriptions..." aria-label="Search teams" /></label>
        <div className="teams-filters" role="group" aria-label="Filter teams by status">
          {(["All", "Active", "Pending", "Suspended"] as StatusFilter[]).map((item) => (
            <button type="button" key={item} className={status === item ? "selected" : ""} onClick={() => setStatus(item)}>{item}</button>
          ))}
        </div>
      </div>

      <div className="teams-list-heading"><div><h2>Team directory</h2><p>Browse teams and inspect their current configuration.</p></div><Badge>{filteredTeams.length} teams</Badge></div>

      {filteredTeams.length === 0 ? (
        <Card><div className="teams-empty"><strong>No teams found</strong><span>Try another search term or change the status filter.</span><button type="button" onClick={() => { setQuery(""); setStatus("All"); }}>Clear filters</button></div></Card>
      ) : (
        <div className="teams-grid">
          {filteredTeams.map((team) => (
            <button className="team-card" key={team.id} type="button" onClick={() => setSelectedTeam(team)}>
              <div className="team-card-top"><span className="team-card-icon">{team.name.split(" ").map((part) => part[0]).slice(0, 2).join("")}</span><TeamStatusBadge status={team.status} /></div>
              <h3>{team.name}</h3>
              <p>{team.description}</p>
              <div className="team-card-owner"><span>TEAM OWNER</span><strong>{team.owner}</strong></div>
              <div className="team-card-stats"><span><strong>{team.memberCount}</strong> members</span><span><strong>{team.publishedAgents}</strong> agents</span></div>
              <div className="team-card-footer"><span>/{team.slug}</span><span>View team details →</span></div>
            </button>
          ))}
        </div>
      )}
      <div className="teams-footnote">Team records and member details shown here are illustrative. Use server-side authorization for every administrative operation; never trust a team ID or role supplied by the browser.</div>
    </div>
  );
}
