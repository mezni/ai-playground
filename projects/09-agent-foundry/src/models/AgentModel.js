/**
 * Agent Model - Represents a configured AI agent
 * Constitution Principle IV: Immutable versioning (semver)
 * Principle III: Safe by Default validation
 * Principle II: Registry driven - references agentfoundry.io/v1
 */

export const AGENT_LIFECYCLE_VALUES = ['active', 'deprecated', 'retired'];
export const AGENT_PERMISSION_VALUES = ['read', 'write', 'irreversible'];
export const AGENT_ROLE_VALUES = ['builder', 'reviewer', 'administrator'];

/**
 * Create a new agent object
 * @param {Object} options - agent options
 * @param {string} options.role - agent persona/role
 * @param {string} options.goal - primary task objective
 * @param {string} options.profile - governance profile (prototype/standard/regulated)
 * @param {string} options.modelId - model module identifier
 * @param {string} options.modelVersion - model version
 * @returns {Object} agent object
 */
export function createAgent(options = {}) {
  const agent = {
    id: crypto.randomUUID(),
    userId: options.userId || '',
    role: options.role || 'Internal FAQ Assistant',
    goal: options.goal || '',
    modelId: options.modelId || '',
    modelVersion: options.modelVersion || '0.1.0',
    permission: options.permission || 'read',
    theme: options.theme || 'light',
    lifecycle: options.lifecycle || 'active',
    version: options.version || '0.1.0',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  return agent;
}

/**
 * Update agent lifecycle state
 * @param {Object} agent - existing agent object
 * @param {string} newLifecycle - new lifecycle state
 * @returns {Object} updated agent
 */
export function updateAgentLifecycle(agent, newLifecycle) {
  const updated = {
    ...agent,
    lifecycle: newLifecycle,
    updatedAt: new Date().toISOString(),
  };
  return updated;
}

/**
 * Update agent version (semver increment)
 * @param {Object} agent - existing agent object
 * @returns {Object} agent with incremented version
 */
export function incrementAgentVersion(agent) {
  const [major, minor, patch] = agent.version.split('.').map(Number);
  return {
    ...agent,
    version: `${major}.${minor}.patch`,
    updatedAt: new Date().toISOString(),
  };
}

/**
 * Validate agent role
 * @param {string} role - role to validate
 * @returns {boolean} true if valid
 */
export function isValidRole(role) {
  return AGENT_ROLE_VALUES.includes(role);
}

/**
 * Validate agent lifecycle state
 * @param {string} lifecycle - lifecycle to validate
 * @returns {boolean} true if valid
 */
export function isValidLifecycle(lifecycle) {
  return AGENT_LIFECYCLE_VALUES.includes(lifecycle);
}

/**
 * Validate agent permission
 * @param {string} permission - permission to validate
 * @returns {boolean} true if valid
 */
export function isValidPermission(permission) {
  return AGENT_PERMISSION_VALUES.includes(permission);
}

export default { createAgent, updateAgentLifecycle, incrementAgentVersion, isValidRole, isValidLifecycle, isValidPermission };
