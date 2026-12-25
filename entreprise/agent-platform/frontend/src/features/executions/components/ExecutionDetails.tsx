import { ArrowLeft, Clock3, Copy, GitBranch, Layers3, ShieldCheck, UserRound } from "lucide-react";
import { ExecutionStatusBadge } from "./ExecutionStatusBadge";
import type { ExecutionRecord } from "../executions.types";

const stepTone = {
  completed: "completed",
  running: "running",
  failed: "failed",
  pending: "pending",
} as const;

export function ExecutionDetails({ execution, onBack }: { execution: ExecutionRecord; onBack: () => void }) {
  const copyCorrelation = async () => {
    try { await navigator.clipboard.writeText(execution.correlationId); } catch { /* Clipboard access may be unavailable in an insecure context. */ }
  };

  return (
    <div className="execution-details">
      <button type="button" className="execution-back" onClick={onBack}><ArrowLeft size={15} /> Back to executions</button>
      <div className="execution-detail-header">
        <div>
          <div className="execution-detail-kicker">EXECUTION DETAILS</div>
          <h2>{execution.id}</h2>
          <p>{execution.agentName} <span>·</span> v{execution.agentVersion}</p>
        </div>
        <ExecutionStatusBadge status={execution.status} />
      </div>
      <div className="execution-facts">
        <div><UserRound /><span>Initiated by</span><strong>{execution.initiatedBy}</strong></div>
        <div><Clock3 /><span>Started</span><strong>{execution.startedAt}</strong></div>
        <div><Layers3 /><span>Environment</span><strong>{execution.environment}</strong></div>
        <div><GitBranch /><span>Trigger</span><strong>{execution.trigger}</strong></div>
        <div><ShieldCheck /><span>Owner team</span><strong>{execution.teamName}</strong></div>
        <div><Clock3 /><span>Duration</span><strong>{execution.duration}</strong></div>
      </div>
      <section className="execution-detail-section">
        <div className="execution-section-heading"><div><h3>Execution summary</h3><p>Result overview</p></div></div>
        <p className="execution-summary-text">{execution.summary}</p>
      </section>
      <section className="execution-detail-section">
        <div className="execution-section-heading"><div><h3>Execution timeline</h3><p>Processing stages recorded for this execution</p></div><span className="timeline-count">{execution.steps.length} steps</span></div>
        <div className="execution-timeline">
          {execution.steps.map((step, index) => (
            <div className={`timeline-step timeline-step--${stepTone[step.status]}`} key={step.id}>
              <div className="timeline-step__marker">{index + 1}</div>
              <div className="timeline-step__content">
                <div className="timeline-step__heading"><strong>{step.name}</strong><span className={`timeline-step__status timeline-step__status--${step.status}`}>{step.status}</span></div>
                <p>{step.detail}</p>
                <small>{step.startedAt} <span>·</span> {step.duration}</small>
              </div>
            </div>
          ))}
        </div>
      </section>
      <section className="execution-detail-section correlation-section">
        <div><h3>Correlation ID</h3><p>Use this identifier to correlate logs and traces across platform services.</p></div>
        <code>{execution.correlationId}</code>
        <button type="button" onClick={copyCorrelation} aria-label="Copy correlation ID"><Copy size={14} /></button>
      </section>
      <p className="execution-detail-disclaimer">Read-only demonstration. Timeline events and execution metadata are sample content, not live telemetry.</p>
    </div>
  );
}
