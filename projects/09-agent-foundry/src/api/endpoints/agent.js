/**
 * Agent API Endpoints
 * Contracts: POST /agents, GET /agents/{agentId}, PATCH /agents/{agentId}
 */

import { createAgent, updateAgentLifecycle, incrementAgentVersion, isValidRole, isValidLifecycle, isValidPermission } from '../models/AgentModel';

export async function createAgentApi(agentData) {
  // Validate required fields
  if (!agentData.role || !agentData.goal) {
    throw new Error('Role and goal are required');
  }
  
  if (!isValidRole(agentData.role)) {
    throw new Error('Invalid agent role');
  }
  
  const agent = createAgent({
    role: agentData.role,
    goal: agentData.goal,
    profile: agentData.profile || 'prototype',
    modelId: agentData.modelId,
    modelVersion: agentData.modelVersion,
    permission: agentData.permission,
    theme: agentData.theme,
  });
  
  // Persist to localStorage
  const agentsKey = 'agentfoundry:agents';
  let agents = [];
  try {
    const stored = localStorage.getItem(agentsKey);
    if (stored) agents = JSON.parse(stored);
  } catch (e) {
    console.warn('Failed to load agents', e);
  }
  
  agents.push(agent);
  localStorage.setItem(agentsKey, JSON.stringify(agents));
  
  return agent;
}

export async function getAgentApi(agentId, version) {
  const agentsKey = 'agentfoundry:agents';
  let agents = [];
  try {
    const stored = localStorage.getItem(agentsKey);
    if (stored) agents = JSON.parse(stored);
  } catch (e) {
    console.warn('Failed to load agents', e);
  }
  
  return agents.find(a => a.id === agentId) || null;
}

export async function updateAgentApi(agentId, updates) {
  const agentsKey = 'agentfoundry:agents';
  let agents = [];
  try {
    const stored = localStorage.getItem(agentsKey);
    if (stored) agents = JSON.parse(stored);
  } catch (e) {
    console.warn('Failed to load agents', e);
  }
  
  const index = agents.findIndex(a => a.id === agentId);
  if (index === -1) return null;
  
  agents[index] = { ...agents[index], ...updates, updatedAt: new Date().toISOString() };
  localStorage.setItem(agentsKey, JSON.stringify(agents));
  return agents[index];
}
