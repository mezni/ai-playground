/**
 * DashboardConfiguration Model - Snapshot of dashboard layout and configuration
 * FR-005: Preserve user preferences across sessions via localStorage
 * Constitution Principle IV: Immutable snapshots
 * 30-day retention per FR-007
 */

export const DASHBOARD_CONFIG_KEY = 'agentfoundry:dashboard-config-current';

/** Default dashboard configuration */
export const DEFAULT_CONFIG = {
  id: DASHBOARD_CONFIG_KEY,
  layout: {},
  theme: 'light',
  widgetOrder: [],
  lastUpdated: null,
  retentionExpiry: null,
};

/**
 * Load dashboard configuration from localStorage
 * @param {string} key - storage key (default: DASHBOARD_CONFIG_KEY)
 * @returns {Object} configuration object or defaults
 */
export function loadConfig(key = DASHBOARD_CONFIG_KEY) {
  try {
    const stored = localStorage.getItem(key);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (e) {
    console.warn('Failed to load dashboard config from localStorage', e);
  }
  return { ...DEFAULT_CONFIG };
}

/**
 * Save dashboard configuration to localStorage
 * @param {Object} config - configuration object to save
 * @param {string} key - storage key (default: DASHBOARD_CONFIG_KEY)
 */
export function saveConfig(config, key = DASHBOARD_CONFIG_KEY) {
  try {
    localStorage.setItem(key, JSON.stringify(config));
  } catch (e) {
    console.warn('Failed to save dashboard config to localStorage', e);
  }
}

/**
 * Update configuration with new values
 * @param {Object} config - existing configuration
 * @param {Object} updates - partial updates
 * @returns {Object} updated configuration
 */
export function updateConfig(config, updates) {
  const updated = {
    ...config,
    ...updates,
    lastUpdated: new Date().toISOString(),
    retentionExpiry: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days
  };
  return updated;
}

/**
 * Check if configuration has expired (past retentionExpiry)
 * @param {Object} config - configuration to check
 * @returns {boolean} true if expired
 */
function hasExpired(config) {
  if (!config.retentionExpiry) return false;
  return new Date() > new Date(config.retentionExpiry);
}

export default { loadConfig, saveConfig, updateConfig, hasExpired };
