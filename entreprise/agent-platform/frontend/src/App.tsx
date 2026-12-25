import { useState } from "react";
import { AppShell } from "./layouts/AppShell";
import { DashboardPage } from "./features/dashboard/DashboardPage";
import { PlaceholderPage } from "./features/placeholders/PlaceholderPage";
import "./styles/tokens.css";
import "./styles/globals.css";
import "./features/dashboard/dashboard.css";

const pages: Record<string, { title: string; description: string; phase: string }> = {
  "/agents": { title: "Agent Catalog", description: "Discover and explore agents available to your organization.", phase: "MVP 1" },
  "/executions": { title: "Executions", description: "Monitor agent runs, execution status and outcomes.", phase: "MVP 2" },
  "/teams": { title: "Teams", description: "Manage organizational teams and their workspace access.", phase: "MVP 1" },
  "/governance": { title: "Governance", description: "Explore platform standards, policies and security controls.", phase: "MVP 3" },
  "/settings": { title: "Settings", description: "Manage your workspace preferences and platform configuration.", phase: "MVP 1" },
};

export default function App() {
  const [path, setPath] = useState(window.location.pathname);

  const navigate = (nextPath: string) => {
    window.history.pushState({}, "", nextPath);
    setPath(nextPath);
  };

  window.onpopstate = () => setPath(window.location.pathname);

  const page = pages[path];

  return (
    <AppShell currentPath={path} onNavigate={navigate}>
      {path === "/" ? <DashboardPage /> : page ? (
        <PlaceholderPage {...page} />
      ) : <PlaceholderPage title="Page not found" description="The requested workspace page does not exist." phase="Unavailable" />}
    </AppShell>
  );
}
