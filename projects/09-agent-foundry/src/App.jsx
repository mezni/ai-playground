import React from 'react';
import { Dashboard } from './components/dashboard';
import { AgentCreationWizard } from './components/wizard';
import { AgentSettings } from './components/settings';

function App() {
  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900">
      <nav className="p-4 border-b border-neutral-200">
        <h1 className="text-2xl font-bold">Agent Foundry</h1>
      </nav>
      <main className="p-6">
        {/* Dashboard, wizard, and settings will be rendered based on app state */}
      </main>
    </div>
  );
}

export { App };
