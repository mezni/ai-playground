
import {
  ChevronDown,
  CircleHelp,
  FileText,
  FolderKanban,
  LayoutDashboard,
  Plus,
  Sparkles,
} from "lucide-react";

import "./WorkspaceDrawer.css";

interface WorkspaceDrawerProps {
  open: boolean;
}

export default function WorkspaceDrawer({
  open,
}: WorkspaceDrawerProps) {
  return (
    <aside
      className={`workspace-drawer ${open ? "open" : "closed"}`}
      aria-hidden={!open}
    >
      <div className="drawer-header">
        <div className="workspace-identity">
          <div className="workspace-avatar">P</div>

          <div className="workspace-info">
            <span className="workspace-label">Workspace</span>
            <strong>My Workspace</strong>
          </div>
        </div>

        <ChevronDown size={16} className="drawer-chevron" />
      </div>

      <div className="drawer-content">
        <div className="drawer-section-header">
          <span>WORKSPACE</span>
        </div>

        <nav className="drawer-navigation">
          <button className="drawer-link active">
            <LayoutDashboard size={17} />
            <span>Overview</span>
          </button>

          <button className="drawer-link">
            <FolderKanban size={17} />
            <span>My Projects</span>
          </button>

          <button className="drawer-link">
            <FileText size={17} />
            <span>Documents</span>
          </button>
        </nav>

        <div className="drawer-section-header projects-header">
          <span>PROJECTS</span>

          <button
            className="drawer-add-button"
            title="Add project"
            aria-label="Add project"
          >
            <Plus size={16} />
          </button>
        </div>

        <div className="drawer-empty">
          <FolderKanban size={22} />
          <span>No projects yet</span>
          <small>Your projects will appear here.</small>
        </div>

        <div className="drawer-section-header blueprint-header">
          <span>QUICK START</span>
        </div>

        <button className="drawer-link">
          <Sparkles size={17} />
          <span>Templates</span>
        </button>
      </div>

      <div className="drawer-footer">
        <CircleHelp size={16} />
        <span>Help and support</span>
      </div>
    </aside>
  );
}

