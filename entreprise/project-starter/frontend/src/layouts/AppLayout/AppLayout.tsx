
import { useState } from "react";

import NavigationRail from "../../components/navigation/NavigationRail/NavigationRail";
import WorkspaceDrawer from "../../components/navigation/WorkspaceDrawer/WorkspaceDrawer";
import MainWorkspace from "../../components/workspace/MainWorkspace/MainWorkspace";

import "./AppLayout.css";

export default function AppLayout() {
  const [drawerOpen, setDrawerOpen] = useState(true);

  const toggleDrawer = () => {
    setDrawerOpen((current) => !current);
  };

  return (
    <div className="app-layout">
      <NavigationRail onToggleDrawer={toggleDrawer} />

      <WorkspaceDrawer open={drawerOpen} />

      <MainWorkspace />
    </div>
  );
}

