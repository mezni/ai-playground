import { Card } from "../../../components/ui/Card";
import type { Team } from "../teams.types";
import { TeamStatusBadge } from "./TeamStatusBadge";

type Props = { team: Team; onBack: () => void };

export function TeamDetails({ team, onBack }: Props) {
  return (
    <div className="team-details">
      <button className="team-back" onClick={onBack} type="button">← All teams</button>
      <div className="team-detail-heading">
        <div>
          <div className="team-eyebrow">TEAM PROFILE / {team.slug}</div>
          <h2>{team.name}</h2>
          <p>{team.description}</p>
        </div>
        <TeamStatusBadge status={team.status} />
      </div>

      <div className="team-summary-grid">
        <Card><span className="team-metric-label">Members</span><strong>{team.memberCount}</strong><small>Directory count</small></Card>
        <Card><span className="team-metric-label">Published agents</span><strong>{team.publishedAgents}</strong><small>Owned by this team</small></Card>
        <Card><span className="team-metric-label">Environments</span><strong>{team.environments.length}</strong><small>{team.environments.join(" · ") || "None assigned"}</small></Card>
      </div>

      <section className="team-section">
        <div className="team-section-heading"><div><h3>Members</h3><p>Membership and team-level role assignments (demo data).</p></div><span>{team.members.length} shown</span></div>
        <Card>
          <div className="team-table-wrap">
            <table className="team-table">
              <thead><tr><th>Member</th><th>Team role</th><th>Status</th><th>Last active</th></tr></thead>
              <tbody>
                {team.members.map((member) => (
                  <tr key={member.id}>
                    <td><div className="team-member"><span className="team-avatar">{member.name.split(" ").map((part) => part[0]).slice(0, 2).join("")}</span><span><strong>{member.name}</strong><small>{member.email}</small></span></div></td>
                    <td>{member.role}</td>
                    <td><span className={`team-member-status ${member.status.toLowerCase()}`}>{member.status}</span></td>
                    <td>{member.lastActive}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </section>

      <section className="team-section">
        <div className="team-section-heading"><div><h3>Agent access grants</h3><p>Illustrative team grants; execution authorization is evaluated by the backend.</p></div><span>{team.agentGrants.length} grants</span></div>
        <Card>
          {team.agentGrants.length === 0 ? <div className="team-empty-inline">No agent grants are configured for this team.</div> : (
            <div className="team-grants">
              {team.agentGrants.map((grant) => (
                <div className="team-grant-row" key={`${grant.agentName}-${grant.agentVersion}`}>
                  <div><strong>{grant.agentName}</strong><small>{grant.agentVersion}</small></div>
                  <span className={`team-grant-access ${grant.access === "Allowed" ? "allowed" : "blocked"}`}>{grant.access}</span>
                  <span className="team-env-list">{grant.environments.length ? grant.environments.join(" · ") : "No environment scope"}</span>
                </div>
              ))}
            </div>
          )}
        </Card>
      </section>

      <div className="team-security-note"><strong>Authorization boundary</strong><span>Team membership is not, by itself, permission to execute an agent. The server must resolve the authenticated subject, verify team membership, evaluate approved agent grants, resource scope, and environment policy for every request.</span></div>
    </div>
  );
}
