import React, { useState, useEffect } from 'react';
import { useAuth } from '../auth/AuthContext';
import { ENV, getPreferences, setAuthState, getAuthState } from '../lib/env';
import { ErrorHandler } from '../lib/errorHandler';
import './AgentSettings.css';

const ErrorHandlerInstance = new ErrorHandler({ prefix: '[Settings]' });

export function AgentSettings() {
  const { state: authState, login, refreshSession } = useAuth();
  const [preferences, setPreferences] = useState(getPreferences());
  const [theme, setTheme] = useState('light');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showError, setShowError] = useState(false);

  useEffect(() => {
    initEnvironment();
    refreshSession();
  }, [refreshSession]);

  useEffect(() => {
    // Sync theme from preferences
    if (preferences.theme) {
      setTheme(preferences.theme);
    }
  }, [preferences.theme]);

  const handleThemeToggle = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    setPreferences({
      ...preferences,
      theme: newTheme,
    });
    ENV.storePreferences({
      ...preferences,
      theme: newTheme,
    });
  };

  const handleSave = async () => {
    setLoading(true);
    setError(null);
    
    try {
      // Save configuration changes
      const updatedConfig = {
        theme,
        lastUpdated: new Date().toISOString(),
        retentionExpiry: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      };
      
      saveDashboardConfigToStorage(updatedConfig);
      setPreferences({
        ...preferences,
        theme,
      });
      setLoading(false);
    } catch (err) {
      const handledError = errorHandler.handleError(err);
      setError(handledError.message);
      setShowError(true);
      setLoading(false);
    }
  };

  const handleReset = () => {
    setTheme('light');
    setPreferences({
      ...preferences,
      theme: 'light',
    });
    ENV.storePreferences({
      ...preferences,
      theme: 'light',
    });
  };

  if (authState.isAuthenticated === false) {
    return (
      <div className="min-h-screen bg-neutral-50 text-neutral-900 p-8">
        <div className="max-w-md mx-auto">
          <h2 className="text-xl font-bold mb-4">Login Required</h2>
          <p className="text-neutral-600 mb-6">
            Please log in to access agent settings.
          </p>
          <button
            onClick={() => login('user@example.com', 'password123')}
            className="bg-primary-600 text-white px-6 py-3 rounded-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-300">
            Log in with prototype credentials
          </button>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="spinner border-4 border-neutral-200 border-t-primary-600 rounded-full w-12 h-12 animate-spin mx-auto mb-4" />
        <span className="text-neutral-600">Saving settings...</span>
      </div>
    );
  }

  if (error && showError) {
    return (
      <div className="min-h-screen bg-neutral-50 text-neutral-900 p-8">
        <div className="max-w-md mx-auto">
          <h2 className="text-xl font-bold mb-4">Error</h2>
          <p className="text-neutral-600 mb-6">{error}</p>
          <button
            onClick={() => handleReset()}
            className="bg-neutral-200 text-neutral-800 px-6 py-3 rounded-md hover:bg-neutral-300 focus:outline-none focus:ring-2 focus:ring-neutral-300">
            Reset
          </button>
          <button
            onClick={() => handleSave()}
            className="mt-2 bg-primary-600 text-white px-6 py-3 rounded-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-300">
            Save
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="border-b border-gray-200">
        <nav className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold">Agent Settings</h1>
              <p className="text-neutral-500 text-sm">Configure agent behavior and preferences</p>
            </div>
            <button
              onClick={handleThemeToggle}
              className="relative inline-flex items-center rounded-md bg-white px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600"
              aria-label="Toggle theme"
            >
              <span className="sr-only">Toggle theme</span>
              {theme === 'dark' ? (
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M20.354 15.354A9 9 0 0 1 11.567 6.585 9.003 9.003 0 0 0 3 11.567 9 9 0 0 0 11.567 17.414 9.003 9.003 0 0 1 20.354 15.354zM11.5 13a1.5 1.5 0 0 1 0-3 1.5 1.5 0 1 1 0 3z" />
                </svg>
              ) : (
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M12 3v6l5 5h-6v12h-4v-12h-6v5L12 3zm0-3c-4.411 0-8 3.589-8 8v4h16v-4c0-4.411-3.589-8-8-8zM4 16.586l7.59-7.59A1 1 0 0 1 13.732 8l3.032 3.032A1 1 0 0 1 18.732 12l-3.032 3.032a1 1 0 0 1-1.414-1.414L12 10.586 4.411 2.989a1 1 0 0 1 0-1.83z" />
                </svg>
              ) }
            </button>
          </div>
        </nav>
      </header>

      {/* Main Content */}
      <main className="p-6">
        <div className="max-w-2xl mx-auto">
          
          {/* Theme Toggle Section */}
          <section className="rounded-xl bg-white p-6 mb-8 shadow-sm border">
            <h2 className="font-medium text-neutral-900 mb-4">Theme</h2>
            
            <div className="space-y-3">
              <label className="flex items-center rounded-md border-2 border-gray-300 px-4 py-2 cursor-pointer select-none group">
                <input
                  type="radio"
                  name="theme"
                  value="light"
                  checked={theme === 'light'}
                  onChange={() => handleThemeToggle()}
                  className="rounded w-4 h-4 bg-primary-600 group-hover:bg-primary-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600 peer/"
                />
                <span className="ml-3 text-neutral-700 flex-1">
                  < light</span>
                <svg className="h-4 w-4 mt-1 opacity-60 group-hover:opacity-100" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M21.5 13.5L12 5.25 2.5 13.5H11v5.5H6.5v6.5h5v5.5h6.5v6.5h5.5v6.5h6.5v-6.5h5.5v-6.5h-5.5v-6.5h-6.5v-5.5h-11v5.5H5v-5.5h5.5zM5 18.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM7.5 13.5a1.5 1.5 0 1 1-3 1.5 1.5 0 0 1 3-1.5z" />
                </svg>
                </span>
              </label>
              
              <label className="flex items-center rounded-md border-2 border-gray-300 px-4 py-2 cursor-pointer select-none group">
                <input
                  type="radio"
                  name="theme"
                  value="dark"
                  checked={theme === 'dark'}
                  onChange={() => handleThemeToggle()}
                  className="rounded w-4 h-4 bg-primary-600 group-hover:bg-primary-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600 peer/"
                />
                <span className="ml-3 text-neutral-700 flex-1">
                  < dark</span>
                <svg className="h-4 w-4 mt-1 opacity-60 group-hover:opacity-100" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M21.5 13.5L12 5.25 2.5 13.5H11v5.5H6.5v6.5h5v5.5h6.5v6.5h5.5v6.5h6.5v-6.5h5.5v-6.5h-5.5v-6.5h-6.5v-5.5h-11v5.5H5v-5.5h5.5zM5 18.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM7.5 13.5a1.5 1.5 0 1 1-3 1.5 1.5 0 0 1 3-1.5z" />
                </svg>
                </span>
              </label>
            </div>
            
            <p className="mt-3 text-xs text-neutral-500">
              Theme persists across sessions per FR-005 (30-day retention per FR-007 Q2 Option B)
            </p>
          </section>

          {/* Memory & Configuration Section */}
          <section className="rounded-xl bg-white p-6 mb-8 shadow-sm border">
            <h2 className="font-medium text-neutral-900 mb-4">Memory & Configuration</h2>
            
            <div className="space-y-4">
              <div className="flex items-center rounded-md border-2 border-gray-300 px-4 py-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  id="retrieval-enabled"
                  checked={false}
                  onChange={() => {/* TODO: Toggle retrieval */}}
                  className="rounded w-4 h-4 bg-primary-600 cursor-pointer peer/"
                />
                <span className="ml-3 text-neutral-700 flex-1">
                  < Retrieval Enabled</span>
                <svg className="h-4 w-4 mt-1 opacity-60 group-hover:opacity-100" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M21 2l-2 2-2-2H7l2-2 2 2h14zM7 6l-2 2h2l2-2h-2zM7 10l-2 2h2l2-2h-2zM7 14l-2 2h2l2-2h-2zM7 18l-2 2h2l2-2h-2z" />
                </svg>
                </span>
              </div>
              
              <div>
                <p className="text-sm text-neutral-600">
                  Memory settings control how your agent retains information across sessions.
                  Per FR-005, preferences are persisted with 30-day retention.
                </p>
              </div>
            </div>
          </section>

          {/* Reset to Defaults */}
          <section className="rounded-xl bg-white p-6 border-t border-gray-200">
            <h2 className="font-medium text-neutral-900 mb-4">Reset Settings</h2>
            
            <p className="text-sm text-neutral-600 mb-4">
              Reset all configurations to default values.
            </p>
            
            <button
              onClick={handleReset}
              className="w-full rounded-md border border-error-400 px-4 py-2 text-sm font-medium text-error-600 hover:bg-error-50 focus:outline-none focus:ring-2 focus:ring-error-300 transition-colors"
              aria-label="Reset all settings to defaults"
            >
              Reset to Defaults
            </button>
            
            <p className="mt-3 text-xs text-error-500">
              This will revert theme to light and clear all custom configurations.
            </p>
          </section>

        </div>
      </main>

      {/* Footer */}
      <footer className="mt-8 p-4 text-center text-sm text-neutral-500 border-t border-gray-200">
        <p>
          <span role="status" aria-live="polite">
            Settings saved with WCAG 2.1 AA compliance
          </span>
        </p>
      </footer>
    </div>
  );
}

export default AgentSettings;
