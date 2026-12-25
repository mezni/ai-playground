import { useCallback, useEffect, useState } from "react";
import { Activity, Bot, RefreshCw, Users } from "lucide-react";
import { Badge } from "../../components/ui/Badge";
import { PageHeader } from "../../components/ui/PageHeader";
import { MetricCard } from "./components/MetricCard";
import { DashboardApiError, getDashboardSummary } from "./dashboard.api";
import type { DashboardSummary } from "./dashboard.types";
import "./dashboard.css";
import "./dashboard.live.css";

type LoadState =
  | { status: "loading" }
  | { status: "ready"; data: DashboardSummary }
  | { status: "error"; message: string; code: number };

export function DashboardPage() {
  const [state, setState] = useState<LoadState>({ status: "loading" });
  const [reloadKey, setReloadKey] = useState(0);

  const load = useCallback(async (signal: AbortSignal) => {
    setState({ status: "loading" });
    try {
      const data = await getDashboardSummary(signal);
      if (!signal.aborted) setState({ status: "ready", data });
    } catch (error) {
      if (signal.aborted) return;
      const apiError =
        error instanceof DashboardApiError
          ? error
          : new DashboardApiError("An unexpected error occurred.", -1);
      setState({ status: "error", message: apiError.message, code: apiError.status });
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void load(controller.signal);
    return () => controller.abort();
  }, [load, reloadKey]);

  const retry = () => setReloadKey((value) => value + 1);

  return (
    <div className="dashboard-page">
      <PageHeader
        eyebrow="OVERVIEW"
        title="Dashboard"
        description="Your access to the agent platform, based on your active team memberships."
        actions={<Badge tone="success"><span className="live-indicator" />Live data</Badge>}
      />

      {state.status === "loading" && (
        <section className="dashboard-state" aria-live="polite">
          <span className="dashboard-spinner" />
          <div><strong>Loading dashboard</strong><p>Retrieving your authorized team data…</p></div>
        </section>
      )}

      {state.status === "error" && (
        <section className="dashboard-state dashboard-state--error" role="alert">
          <div>
            <strong>{state.code === 401 ? "Sign-in required" : state.code === 403 ? "Access denied" : "Dashboard unavailable"}</strong>
            <p>{state.message}</p>
          </div>
          {state.code !== 401 && state.code !== 403 && (
            <button className="dashboard-retry" onClick={retry} type="button">
              <RefreshCw size={14} /> Retry
            </button>
          )}
        </section>
      )}

      {state.status === "ready" && (
        <>
          <div className="dashboard-welcome">
            <div>
              <span className="welcome-kicker">YOUR WORKSPACE</span>
              <h2>Welcome, {state.data.user_display_name}</h2>
              <p>Live summary of the teams you are currently authorized to access.</p>
            </div>
            <div className="welcome-date">Authenticated session <span>·</span> Live API</div>
          </div>

          <section className="metrics-grid metrics-grid--live" aria-label="Your platform metrics">
            <MetricCard
              label="Active teams"
              value={String(state.data.active_team_count)}
              helper="Teams with your active membership"
              icon={Users}
              tone="blue"
            />
            <MetricCard
              label="Active memberships"
              value={String(state.data.active_membership_count)}
              helper="Memberships currently granting team access"
              icon={Users}
              tone="green"
            />
            <MetricCard
              label="Agent registry"
              value="—"
              helper="Not connected in this MVP step"
              icon={Bot}
              tone="violet"
            />
            <MetricCard
              label="Executions"
              value="—"
              helper="Not connected in this MVP step"
              icon={Activity}
              tone="amber"
            />
          </section>

          <section className="dashboard-panel dashboard-team-panel">
            <div className="panel-heading">
              <div><h2>Your teams</h2><p>Only active memberships and active teams are shown.</p></div>
              <span className="panel-period">{state.data.teams.length} accessible</span>
            </div>
            {state.data.teams.length === 0 ? (
              <div className="dashboard-empty">
                <Users size={20} />
                <strong>No active team memberships</strong>
                <p>Ask a platform administrator to grant access to a team.</p>
              </div>
            ) : (
              <div className="dashboard-team-list">
                {state.data.teams.map((team) => (
                  <div className="dashboard-team-row" key={team.id}>
                    <div className="dashboard-team-avatar">{team.name.slice(0, 1).toUpperCase()}</div>
                    <div className="dashboard-team-main"><strong>{team.name}</strong><small>{team.slug}</small></div>
                    <span className="dashboard-team-role">{team.role}</span>
                  </div>
                ))}
              </div>
            )}
          </section>
          <p className="dashboard-disclaimer">
            Team figures are retrieved from the API. Agent, execution, approval, and activity metrics are
            intentionally unavailable until those domain modules are implemented and connected.
          </p>
        </>
      )}
    </div>
  );
}
