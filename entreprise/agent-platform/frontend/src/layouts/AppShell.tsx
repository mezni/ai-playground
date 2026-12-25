import { useState, type ReactNode } from "react";
import { Boxes, ChevronDown, Menu, Search, X } from "lucide-react";
import { navigationItems } from "../app/navigation";

type AppShellProps = {
  currentPath: string;
  onNavigate: (path: string) => void;
  children: ReactNode;
};

export function AppShell({ currentPath, onNavigate, children }: AppShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navigate = (path: string) => {
    onNavigate(path);
    setMobileOpen(false);
  };

  return (
    <div className="app-shell">
      {mobileOpen && <button className="sidebar-backdrop" aria-label="Close navigation" onClick={() => setMobileOpen(false)} />}
      <aside className={`sidebar ${mobileOpen ? "sidebar--open" : ""}`}>
        <div className="brand">
          <div className="brand__mark"><Boxes size={21} /></div>
          <div className="brand__copy">
            <strong>Agent Platform</strong>
            <span>ENTERPRISE WORKSPACE</span>
          </div>
          <button className="icon-button sidebar__close" aria-label="Close navigation" onClick={() => setMobileOpen(false)}><X size={18} /></button>
        </div>

        <div className="sidebar__section-label">WORKSPACE</div>
        <nav className="sidebar__nav" aria-label="Main navigation">
          {navigationItems.map(({ label, path, icon: Icon }) => {
            const active = path === "/" ? currentPath === "/" : currentPath.startsWith(path);
            return (
              <button
                type="button"
                key={path}
                className={`nav-item ${active ? "nav-item--active" : ""}`}
                aria-current={active ? "page" : undefined}
                onClick={() => navigate(path)}
              >
                <Icon size={18} strokeWidth={1.8} />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar__bottom">
          <div className="environment-card">
            <span className="status-dot" />
            <div><strong>Development</strong><small>Local environment</small></div>
            <ChevronDown size={15} />
          </div>
          <div className="sidebar__version">ENTERPRISE AGENT PLATFORM <span>v0.1.0</span></div>
        </div>
      </aside>

      <div className="app-main">
        <header className="topbar">
          <div className="topbar__left">
            <button className="icon-button mobile-menu" aria-label="Open navigation" onClick={() => setMobileOpen(true)}><Menu size={20} /></button>
            <div className="breadcrumbs"><span>Workspace</span><i>/</i><strong>{navigationItems.find((item) => item.path === currentPath)?.label ?? navigationItems.find((item) => currentPath.startsWith(item.path) && item.path !== "/")?.label ?? "Workspace"}</strong></div>
          </div>
          <div className="topbar__right">
            <button className="icon-button topbar__search" aria-label="Search"><Search size={18} /></button>
            <span className="topbar__divider" />
            <button className="profile-button" type="button">
              <span className="profile-avatar">PA</span>
              <span className="profile-copy"><strong>Platform Admin</strong><small>Administrator</small></span>
              <ChevronDown size={15} />
            </button>
          </div>
        </header>
        <main className="page-content">{children}</main>
      </div>
    </div>
  );
}
