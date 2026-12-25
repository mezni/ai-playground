import { ArrowUpRight, Bot, CheckCircle2 } from "lucide-react";
import { Card } from "../../../components/ui/Card";
import type { PopularAgent } from "../dashboard.types";

export function PopularAgents({ agents }: { agents: PopularAgent[] }) {
  return (
    <Card className="dashboard-panel">
      <div className="panel-heading">
        <div><h2>Popular agents</h2><p>Most used agents in the last 30 days</p></div>
        <a className="text-link" href="/catalog">Explore catalog <ArrowUpRight size={14} /></a>
      </div>
      <div className="popular-list">
        {agents.map((agent, index) => (
          <div className="popular-agent" key={agent.id}>
            <span className="popular-agent__rank">{String(index + 1).padStart(2, "0")}</span>
            <span className="popular-agent__icon"><Bot size={18} /></span>
            <div className="popular-agent__main"><strong>{agent.name}</strong><small>{agent.category}</small></div>
            <div className="popular-agent__stats"><strong>{agent.executions.toLocaleString()}</strong><small>runs</small></div>
            <div className="popular-agent__success"><CheckCircle2 size={13} />{agent.successRate}%</div>
          </div>
        ))}
      </div>
    </Card>
  );
}
