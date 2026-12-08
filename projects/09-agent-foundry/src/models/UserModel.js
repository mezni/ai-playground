/**
 * User Model - Represents the authenticated user interacting with the platform
 * FR-005: Preferences persisted via localStorage
 * Constitution Principle IV: Immutable snapshots
 * Principle III: Safe by Default validation
 */

export const USER_DEFAULTS = {
  theme: 'light',
  profile: 'prototype',
  lastVisit: null,
  retentionExpiry: null,
};

/**
 * Create a new user object from credentials
 * @param {Object} options - user options
 * @param {string} options.email - user email
 * @param {string} options.name - display name
 * @returns {Object} user object with id, email, name, role, profile
 */
export function createUser(options = {}) {
  const user = {
    id: crypto.randomUUID(),
    email: options.email || '',
    name: options.name || '',
    role: options.role || 'builder',
    profile: options.profile || 'prototype',
    theme: options.theme || 'light',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  return user;
}

/**
 * Update user preferences (theme, profile, etc.)
 * @param {Object} user - existing user object
 * @param {Object} updates - preferences to update
 * @returns {Object} updated user object
 */
export function updateUserPreferences(user, updates) {
  const updated = {
    ...user,
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  return updated;
}

/**
 * Get preferences from localStorage
 * @param {string} key - storage key (default: 'agentfoundry:prefs')
 * @returns {Object} parsed preferences or defaults
 */
export function loadPreferences(key = 'agentfoundry:prefs') {
  try {
    const stored = localStorage.getItem(key);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (e) {
    console.warn('Failed to load preferences from localStorage', e);
  }
  return { ...USER_DEFAULTS };
}

/**
 * Save preferences to localStorage
 * @param {Object} prefs - preferences object to save
 * @param {string} key - storage key (default: 'agentfoundry:prefs')
 */
export function savePreferences(prefs, key = 'agentfoundry:prefs') {
  try {
    localStorage.setItem(key, JSON.stringify(prefs));
  } catch (e) {
    console.warn('Failed to save preferences to localStorage', e);
  }
}

/**
 * Update last visit and retention expiry
 * @param {Object} user - user object
 * @returns {Object} updated user with visit tracking
 */
export function updateLastVisit(user) {
  const now = new Date();
  const retentionExpiry = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000); // 30 days
  return {
    ...user,
    lastVisit: now.toISOString(),
    retentionExpiry: retentionExpiry.toISOString(),
  };
}

export default { createUser, updateUserPreferences, loadPreferences, savePreferences, updateLastVisit };
