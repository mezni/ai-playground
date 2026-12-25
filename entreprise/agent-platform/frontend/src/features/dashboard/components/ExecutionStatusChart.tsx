import { Card } from "../../../components/ui/Card";

const segments = [
  { label: "Succeeded", value: 78, color: "var(--chart-green)", count: "1,436" },
  { label: "Running", value: 12, color: "var(--chart-blue)", count: "221" },
  { label: "Failed", value: 6, color: "var(--chart-red)", count: "110" },
  { label: "Queued", value: 4, color: "var(--chart-amber)", count: "75" },
];

export function ExecutionStatusChart() {
  return (
    <Card className="dashboard-panel">
      <div className="panel-heading">
        <div><h2>Execution overview</h2><p>Execution status distribution · Last 30 days</p></div>
        <span className="panel-period">Last 30 days</span>
      </div>
      <div className="status-chart">
        <div className="status-chart__ring" role="img" aria-label="78 percent succeeded, 12 percent running, 6 percent failed, 4 percent queued">
          <div className="status-chart__center"><strong>1,842</strong><span>Executions</span></div>
        </div>
        <div className="status-legend">
          {segments.map((segment) => (
            <div className="status-legend__item" key={segment.label}>
              <span className="status-legend__dot" style={{ background: segment.color }} />
              <span className="status-legend__label">{segment.label}</span>
              <strong>{segment.count}</strong>
              <small>{segment.value}%</small>
            </div>
          ))}
        </div>
      </div>
      <p className="demo-note">Illustrative distribution — demo data</p>
    </Card>
  );
}
