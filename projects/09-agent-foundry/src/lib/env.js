/**
 * Environment Configuration Management
 * FR-005: Preserve user preferences across sessions using localStorage
 * FR-007: 30-day retention per Q2 Option B
 * Constitution Principle III: Safe by Default
 * 
 * Manages environment variables, localStorage keys, and retention enforcement
 */

// LocalStorage keys
export const STORAGE_KEYS = {
  PREFERENCES: 'agentfoundry:prefs',
  AUTH: 'agentfoundry:auth',
  DASHBOARD_CONFIG: 'agentfoundry:dashboard-config-current',
  AGENTS: 'agentfoundry:agents',
  USER_PROFILE: 'agentfoundry:user-profile',
};

// Environment detection
export const ENV = {
  // Check if running in development mode
  get isDevelopment() {
    return typeof window !== 'undefined' && 
           (window.location.hostname === 'localhost' || 
            window.location.hostname === '127.0.0.1' ||
            window.location.href.includes('localhost'));
  },

  // Check if running in production
  get isProduction() {
    return !ENV.isDevelopment && typeof window !== 'undefined';
  },

  // Get current breakpoint
  getCurrentBreakpoint() {
    if (typeof window === 'undefined') return 'desktop';
    
    const width = window.innerWidth;
    if (width < 640) return 'mobile';
    if (width < 768) return 'tablet';
    if (width < 1024) return 'small-desktop';
    return 'desktop';
  },

  // Prefix for all storage keys
  getStorageKey(key) {
    return `${STORAGE_KEYS.PREFERENCES}.${key}`;
  },
};

// Retention settings (30 days per FR-007 Q2 Option B)
export const RETENTION = {
  DEFAULT_DAYS: 30,
  getRetentionExpiry(days = RETENTION.DEFAULT_DAYS) {
    const date = new Date();
    date.setDate(date.getDate() + days);
    return date.toISOString();
  },
  isExpired(expiryString) {
    if (!expiryString) return false;
    return new Date() > new Date(expiryString);
  },
};

// Get stored preferences
export function getPreferences() {
  if (typeof window === 'undefined') return { theme: 'light', profile: 'prototype' };
  
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.PREFERENCES);
    if (stored) {
      const prefs = JSON.parse(stored);
      // Check retention
      if (RETENTION.isExpired(prefs.retentionExpiry)) {
        // Expired - clear and return defaults
        clearPreferences();
        return { theme: 'light', profile: 'prototype', lastVisit: null, retentionExpiry: null };
      }
      return prefs;
    }
  } catch (e) {
    console.warn('Failed to load preferences', e);
  }
  
  // Return defaults
  return { theme: 'light', profile: 'prototype', lastVisit: null, retentionExpiry: null };
}

// Store preferences
function storePreferences(prefs) {
  if (typeof window === 'undefined') return;
  
  try {
    const withExpiry = {
      ...prefs,
      retentionExpiry: RETENTION.getRetentionExpiry(),
    };
    localStorage.setItem(STORAGE_KEYS.PREFERENCES, JSON.stringify(withExpiry));
  } catch (e) {
    console.warn('Failed to store preferences', e);
  }
}

// Clear expired preferences
export function clearPreferences() {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(STORAGE_KEYS.PREFERENCES);
  } catch (e) {
    console.warn('Failed to clear preferences', e);
  }
}

// Get stored auth state
export function getAuthState() {
  if (typeof window === 'undefined') { 
    return { isAuthenticated: false, user: null }; 
  }
  
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.AUTH);
    if (stored) return JSON.parse(stored);
  } catch (e) {
    console.warn('Failed to load auth state', e);
  }
  
  return { isAuthenticated: false, user: null };
}

// Store auth state
export function setAuthState(authState) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEYS.AUTH, JSON.stringify(authState));
  } catch (e) {
    console.warn('Failed to store auth state', e);
  }
}

// Get stored agents
export function getAgents() {
  if (typeof window === 'undefined') return [];
  
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.AGENTS);
    if (stored) return JSON.parse(stored);
  } catch (e) {
    console.warn('Failed to load agents', e);
  }
  
  return [];
}

// Add agent to storage
export function addAgent(agent) {
  if (typeof window === 'undefined') return;
  
  const agents = getAgents();
  agents.push(agent);
  
  try {
    localStorage.setItem(STORAGE_KEYS.AGENTS, JSON.stringify(agents));
  } catch (e) {
    console.warn('Failed to store agent', e);
  }
}

// Get stored dashboard config
export function getDashboardConfigFromStorage() {
  return loadConfig();
}

// Save dashboard config to storage
export function saveDashboardConfigToStorage(config) {
  saveConfig(config);
}

// Initialize environment on app start
export function initEnvironment() {
  // Load and validate preferences
  const prefs = getPreferences();
  
  // Ensure minimum required fields exist
  if (!prefs.theme) {
    prefs.theme = 'light';
  }
  if (!prefs.profile) {
    prefs.profile = 'prototype';
  }
  
  // Store refreshed preferences
  storePreferences(prefs);
  
  return prefs;
}

export default { ENV, RETENTION, getPreferences, storePreferences, clearPreferences, getAuthState, setAuthState, getAgents, addAgent, getDashboardConfigFromStorage, saveDashboardConfigToStorage, initEnvironment };
