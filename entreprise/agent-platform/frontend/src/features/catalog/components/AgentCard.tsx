import { ArrowUpRight, Bot, CheckCircle2, Clock3, Layers3 } from "lucide-react";
import { Card } from "../../../components/ui/Card";
import { AgentStatusBadge } from "./AgentStatusBadge";
import type { CatalogAgent } from "../catalog.types";

interface AgentCardProps {
  agent: CatalogAgent;
  onSelect: (agent: CatalogAgent) => void;
}

export function AgentCard({ agent, onSelect }: AgentCardProps) {
  return (
    <Card className="agent-card">
      <div className="agent-card__top">
        <span className="agent-card__icon"><Bot size={20} /></span>
        <AgentStatusBadge status={agent.lifecycle} />
      </div>
      <div className="agent-card__identity">
        <div className="agent-card__name-row">
          <h3>{agent.name}</h3>
          {agent.featured && <span className="featured-label">FEATURED</span>}
        </div>
        <p>{agent.description}</p>
      </div>
      <div className="agent-card__meta">
        <span><Layers3 size={13} />{agent.category}</span>
        <span><Clock3 size={13} />v{agent.version}</span>
      </div>
      <div className="agent-card__tags">
        {agent.technologies.map((technology) => <span key={technology}>{technology}</span>)}
      </div>
      <div className="agent-card__footer">
        <div className="agent-card__owner"><span className="owner-avatar">{agent.ownerTeam.slice(0, 1)}</span><span>{agent.ownerTeam}</span></div>
        {agent.lifecycle === "published" && (
          <span className="agent-card__success"><CheckCircle2 size={12} />{agent.successRate}%</span>
        )}
      </div>
      <button className="agent-card__open" type="button" onClick={() => onSelect(agent)}>
        View details <ArrowUpRight size={14} />
      </button>
    </Card>
  );
}
