import { useMemo, useState } from "react";
import { Activity, AlertCircle, CheckCircle2, Clock3, Search, SlidersHorizontal, XCircle } from "lucide-react";
import { PageHeader } from "../../components/ui/PageHeader";
import { Badge } from "../../components/ui/Badge";
import { Card } from "../../components/ui/Card";
import { ExecutionDetails } from "./components/ExecutionDetails";
import { ExecutionStatusBadge } from "./components/ExecutionStatusBadge";
import { demoExecutions } from "./executions.data";
import type { ExecutionRecord, ExecutionStatus } from "./executions.types";
import "./executions.css";

const statusOptions = ["All statuses", "succeeded", "running", "failed", "queued", "cancelled"] as const;
const environmentOptions = ["All environments", "DEV", "TEST", "PROD"] as const;

export function ExecutionsPage() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<(typeof statusOptions)[number]>("All statuses");
  const [environment, setEnvironment] = useState<(typeof environmentOptions)[number]>("All environments");
  const [selected, setSelected] = useState<ExecutionRecord | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return demoExecutions.filter((item) => {
      const matchesSearch = !q || [item.id, item.agentName, item.teamName, item.initiatedBy, item.correlationId].some((v) => v.toLowerCase().includes(q));
      return matchesSearch && (status === "All statuses" || item.status === status) && (environment === "All environments" || item.environment === environment);
    });
  }, [search, status, environment]);

  const count = (value: ExecutionStatus) => demoExecutions.filter((item) => item.status === value).length;
  const clear = () => { setSearch(""); setStatus("All statuses"); setEnvironment("All environments"); };

  if (selected) return <ExecutionDetails execution={selected} onBack={() => setSelected(null)} />;

  return (
    <div className="executions-page">
      <PageHeader
        eyebrow="OBSERVABILITY"
        title="Executions"
        description="Monitor agent runs, inspect execution timelines, and troubleshoot failures."
        actions={<Badge tone="warning"><span className="demo-indicator" />Demo data</Badge>}
      />
      <section className="execution-metrics">
        <Card className="execution-metric"><span className="execution-metric__icon execution-metric__icon--blue"><Activity size={17} /></span><div><strong>{demoExecutions.length}</strong><span>Total shown</span></div></Card>
        <Card className="execution-metric"><span className="execution-metric__icon execution-metric__icon--green"><CheckCircle2 size={17} /></span><div><strong>{count("succeeded")}</strong><span>Succeeded</span></div></Card>
        <Card className="execution-metric"><span className="execution-metric__icon execution-metric__icon--violet"><Clock3 size={17} /></span><div><strong>{count("running") + count("queued")}</strong><span>Active / queued</span></div></Card>
        <Card className="execution-metric"><span className="execution-metric__icon execution-metric__icon--red"><AlertCircle size={17} /></span><div><strong>{count("failed")}</strong><span>Failed</span></div></Card>
      </section>
      <Card className="executions-list-panel">
        <div className="executions-toolbar">
          <div><h2>Execution history</h2><p>Browse and inspect execution records</p></div>
          <div className="executions-filter-controls">
            <label className="execution-search"><Search size={15} /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search executions..." aria-label="Search executions" />{search && <button onClick={() => setSearch("")} aria-label="Clear search"><XCircle size={14} /></button>}</label>
            <span className="execution-filter-label"><SlidersHorizontal size={13} /> Filter</span>
            <select value={status} onChange={(e) => setStatus(e.target.value as typeof status)} aria-label="Filter by status">
              {statusOptions.map((v) => <option key={v} value={v}>{v === "All statuses" ? v : v[0].toUpperCase() + v.slice(1)}</option>)}
            </select>
            <select value={environment} onChange={(e) => setEnvironment(e.target.value as typeof environment)} aria-label="Filter by environment">
              {environmentOptions.map((v) => <option key={v} value={v}>{v === "All environments" ? v : v}</option>)}
            </select>
          </div>
        </div>
        <div className="execution-table-wrap">
          <table className="execution-table">
            <thead><tr><th>Execution ID</th><th>Agent</th><th>Team</th><th>Environment</th><th>Status</th><th>Trigger</th><th>Started</th><th>Duration</th><th /></tr></thead>
            <tbody>
              {filtered.map((item) => (
                <tr key={item.id}>
                  <td><code>{item.id}</code></td>
                  <td className="execution-agent-name">{item.agentName}<small>v{item.agentVersion}</small></td>
                  <td>{item.teamName}</td>
                  <td><span className={`environment-pill environment-pill--${item.environment.toLowerCase()}`}>{item.environment}</span></td>
                  <td><ExecutionStatusBadge status={item.status} /></td>
                  <td>{item.trigger}</td>
                  <td>{item.startedAt}</td>
                  <td>{item.duration}</td>
                  <td><button className="execution-view-button" type="button" onClick={() => setSelected(item)}>View</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="execution-mobile-list">
          {filtered.map((item) => (
            <button type="button" className="execution-mobile-row" key={item.id} onClick={() => setSelected(item)}>
              <div><strong>{item.agentName}</strong><small>{item.id} · {item.environment} · {item.startedAt}</small></div>
              <ExecutionStatusBadge status={item.status} />
            </button>
          ))}
        </div>
        {!filtered.length && <div className="execution-empty"><span><Search size={21} /></span><strong>No executions found</strong><p>Adjust your search or filters and try again.</p><button type="button" onClick={clear}>Clear filters</button></div>}
        <div className="execution-list-footer"><span>Showing {filtered.length} of {demoExecutions.length} demo records</span>{(search || status !== "All statuses" || environment !== "All environments") && <button type="button" onClick={clear}>Reset filters</button>}</div>
      </Card>
      <p className="executions-disclaimer">All execution records and metrics are illustrative demo data. This screen does not query a runtime or trigger execution actions.</p>
    </div>
  );
}
