
import { Bell, Search, Plus } from "lucide-react";

import "./MainWorkspace.css";

export default function MainWorkspace() {
  return (
    <main className="main-workspace">
      <header className="workspace-topbar">
        <div className="topbar-breadcrumb">
          <span>Workspace</span>
          <span className="breadcrumb-separator">/</span>
          <strong>Overview</strong>
        </div>

        <div className="topbar-actions">
          <button
            className="topbar-icon-button"
            aria-label="Search"
            title="Search"
          >
            <Search size={19} />
          </button>

          <button
            className="topbar-icon-button"
            aria-label="Notifications"
            title="Notifications"
          >
            <Bell size={19} />
          </button>

          <div className="user-avatar" title="User profile">
            U
          </div>
        </div>
      </header>

      <section className="workspace-page">
        <div className="page-heading">
          <div>
            <h1>Welcome to your workspace</h1>
            <p>
              Organize your work and build projects from one place.
            </p>
          </div>

          <button className="primary-button">
            <Plus size={17} />
            New Project
          </button>
        </div>

        <div className="welcome-panel">
          <div className="welcome-icon">
            <Plus size={26} />
          </div>

          <h2>Your workspace is ready</h2>

          <p>
            Create your first project to start organizing your work.
          </p>

          <button className="primary-button">
            <Plus size={17} />
            Create your first project
          </button>
        </div>
      </section>
    </main>
  );
}

