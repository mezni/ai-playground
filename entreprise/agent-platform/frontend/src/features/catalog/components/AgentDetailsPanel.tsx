import { ArrowLeft, Bot, CheckCircle2, Clock3, Code2, Eye, Globe2, Layers3, Users } from "lucide-react";
import { AgentStatusBadge } from "./AgentStatusBadge";
import type { CatalogAgent } from "../catalog.types";

export function AgentDetailsPanel({ agent, onBack }: { agent: CatalogAgent; onBack: () => void }) {
  return (
    <section className="agent-details">
      <button type="button" className="back-link" onClick={onBack}><ArrowLeft size={15} /> Back to catalog</button>
      <div className="agent-details__header">
        <span className="agent-details__icon"><Bot size={27} /></span>
        <div className="agent-details__title">
          <div className="agent-details__name"><h2>{agent.name}</h2><AgentStatusBadge status={agent.lifecycle} /></div>
          <p>{agent.description}</p>
          <div className="agent-details__id">Agent ID: <code>{agent.id}</code> <span>·</span> Version <code>{agent.version}</code></div>
        </div>
      </div>
      <div className="agent-details__grid">
        <div className="detail-card"><Users size={16} /><span>Owner team</span><strong>{agent.ownerTeam}</strong></div>
        <div className="detail-card"><Eye size={16} /><span>Visibility</span><strong>{agent.visibility}</strong></div>
        <div className="detail-card"><Clock3 size={16} /><span>Last updated</span><strong>{agent.updatedAt}</strong></div>
        <div className="detail-card"><Globe2 size={16} /><span>Category</span><strong>{agent.category}</strong></div>
      </div>
      <div className="agent-details__section">
        <h3><Code2 size={16} /> Technologies and integrations</h3>
        <div className="agent-card__tags">{agent.technologies.map((technology) => <span key={technology}>{technology}</span>)}</div>
      </div>
      <div className="agent-details__section">
        <h3><Layers3 size={16} /> Usage summary</h3>
        <div className="usage-summary">
          <div><strong>{agent.executions30d.toLocaleString()}</strong><span>Executions · last 30 days</span></div>
          <div><strong>{agent.lifecycle === "draft" ? "—" : `${agent.successRate}%`}</strong><span>Success rate</span></div>
          {agent.lifecycle === "published" && <div className="usage-health"><CheckCircle2 size={15} /> Published version</div>}
        </div>
      </div>
      <div className="details-notice">
        <strong>Catalog preview</strong>
        <p>This detail view is read-only in MVP1-04. Invocation, version management, and access requests will be implemented in later milestones.</p>
      </div>
    </section>
  );
}
