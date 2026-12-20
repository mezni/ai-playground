import { NavLink } from "react-router-dom";
import {
  Activity,
  Bot,
  Boxes,
  LayoutDashboard,
  Network,
  ShieldCheck,
  Wrench,
} from "lucide-react";

const navigation = [
  {
    label: "Workspace",
    items: [
      { label: "Overview", path: "/", icon: LayoutDashboard },
      { label: "Agents", path: "/agents", icon: Bot },
      { label: "Workflows", path: "/workflows", icon: Network },
    ],
  },
  {
    label: "Platform",
    items: [
      { label: "Tools & MCP", path: "/tools", icon: Wrench },
      { label: "Governance", path: "/governance", icon: ShieldCheck },
      { label: "Observability", path: "/observability", icon: Activity },
    ],
  },
];

export function Sidebar() {
  return (
    <aside className="flex h-screen w-64 shrink-0 flex-col border-r border-border bg-surface-1">
      <div className="flex h-16 items-center gap-3 border-b border-border px-5">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600">
          <Boxes size={20} className="text-white" />
        </div>

        <div>
          <div className="font-semibold tracking-wide text-text-primary">FOUNDRY</div>
          <div className="text-xs text-text-secondary">Agent Execution Platform</div>
        </div>
      </div>

      <nav className="flex-1 space-y-7 overflow-y-auto px-3 py-6">
        {navigation.map((group) => (
          <div key={group.label}>
            <div className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-text-secondary">
              {group.label}
            </div>

            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;

                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end={item.path === "/"}
                    className={({ isActive }) =>
                      [
                        "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors",
                        isActive
                          ? "bg-accent-subtle text-indigo-300"
                          : "text-text-secondary hover:bg-surface-3 hover:text-text-primary",
                      ].join(" ")
                    }
                  >
                    <Icon size={18} />
                    {item.label}
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t border-border p-4">
        <div className="text-xs text-text-secondary">Foundry Platform</div>
        <div className="mt-1 text-xs text-text-secondary">Development · v0.1.0</div>
      </div>
    </aside>
  );
}
