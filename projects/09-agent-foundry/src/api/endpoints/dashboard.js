/**
 * Dashboard API Endpoints
 * FR-005: Preserve preferences across sessions
 * Contracts: GET /users/me/dashboard/config, PATCH /users/me/dashboard/config
 */

import { loadConfig, saveConfig, updateConfig } from '../models/DashboardConfigurationModel';

export async function getDashboardConfig() {
  return loadConfig();
}

export async function updateDashboardConfig(updates) {
  const current = loadConfig();
  return saveConfig(updateConfig(current, updates));
}

export async function refreshDashboardConfig() {
  // Reload from localStorage
  return loadConfig();
}
