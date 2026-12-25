import { ArrowUpRight, Clock3 } from "lucide-react";
import { Badge } from "../../../components/ui/Badge";
import { Card } from "../../../components/ui/Card";
import type { RecentExecution } from "../dashboard.types";

const statusLabel = {
  succeeded: "Succeeded",
  running: "Running",
  failed: "Failed",
  queued: "Queued",
} as const;

export function ExecutionTable({ executions }: { executions: RecentExecution[] }) {
  return (
    <Card className="dashboard-panel execution-panel">
      <div className="panel-heading">
        <div><h2>Recent executions</h2><p>Latest activity across your teams</p></div>
        <a className="text-link" href="/executions">View all <ArrowUpRight size={14} /></a>
      </div>
      <div className="table-scroll">
        <table className="data-table">
          <thead><tr><th>Execution</th><th>Agent</th><th>Team</th><th>Status</th><th>Started</th><th>Duration</th></tr></thead>
          <tbody>
            {executions.map((execution) => (
              <tr key={execution.id}>
                <td className="mono-cell">{execution.id}</td>
                <td className="agent-cell">{execution.agentName}</td>
                <td>{execution.teamName}</td>
                <td><Badge tone={execution.status === "succeeded" ? "success" : execution.status === "failed" ? "danger" : execution.status === "running" ? "info" : "warning"}>{statusLabel[execution.status]}</Badge></td>
                <td>{execution.startedAt}</td>
                <td><span className="duration-cell"><Clock3 size={13} />{execution.duration}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mobile-executions">
        {executions.map((execution) => (
          <div className="mobile-execution" key={execution.id}>
            <div><strong>{execution.agentName}</strong><small>{execution.id} · {execution.teamName}</small></div>
            <Badge tone={execution.status === "succeeded" ? "success" : execution.status === "failed" ? "danger" : execution.status === "running" ? "info" : "warning"}>{statusLabel[execution.status]}</Badge>
          </div>
        ))}
      </div>
    </Card>
  );
}
