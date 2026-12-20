
import {
  Blocks,
  FolderKanban,
  Plus,
  Workflow,
  Settings,
  PanelLeftClose,
} from "lucide-react";

import "./NavigationRail.css";

interface NavigationRailProps {
  onToggleDrawer: () => void;
}

export default function NavigationRail({
  onToggleDrawer,
}: NavigationRailProps) {
  return (
    <aside className="navigation-rail">
      <div className="rail-brand" title="Project Starter">
        <Blocks size={23} strokeWidth={2.2} />
      </div>

      <div className="rail-navigation">
        <button
          className="rail-button active"
          onClick={onToggleDrawer}
          title="Toggle workspace drawer"
          aria-label="Toggle workspace drawer"
        >
          <PanelLeftClose size={20} />
        </button>

        <div className="rail-divider" />

        <button
          className="rail-button"
          title="Projects"
          aria-label="Projects"
        >
          <FolderKanban size={20} />
        </button>

        <button
          className="rail-button"
          title="Workflows"
          aria-label="Workflows"
        >
          <Workflow size={20} />
        </button>

        <button
          className="rail-button"
          title="Create new"
          aria-label="Create new"
        >
          <Plus size={20} />
        </button>
      </div>

      <div className="rail-bottom">
        <button
          className="rail-button"
          title="Settings"
          aria-label="Settings"
        >
          <Settings size={20} />
        </button>
      </div>
    </aside>
  );
}

