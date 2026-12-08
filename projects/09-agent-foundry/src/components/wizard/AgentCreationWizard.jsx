import React, { useState } from 'react';
import { useAuth } from '../auth/AuthContext';
import { ENV } from '../lib/env';
import { ErrorHandler } from '../lib/errorHandler';
import './AgentCreationWizard.css';

const ErrorHandlerInstance = new ErrorHandler({ prefix: '[Wizard]' });

/**
 * Agent Creation Wizard - Guided agent creation flow (P2 User Story)
 * 
 * Independent Test: Can be tested by navigating to the create-agent flow
 * and verifying an agent is successfully created with default settings.
 * 
 * Acceptance Scenarios:
 * 1. Given the user is on the dashboard, When they click "Create New Agent",
 *    Then the agent creation wizard is displayed with step-by-step guidance.
 * 2. Given the wizard is displayed, When the user fills in the required fields
 *    (agent name, role, goal) and clicks "Finish", Then a new agent is created
 *    and displayed on the dashboard.
 * 3. Given the user starts the wizard, When they abandon it mid-flow,
 *    Then no agent is created and they are returned to the dashboard.
 */

export function AgentCreationWizard({ onComplete, onCancel }) {
  const { state: authState, login, refreshSession } = useAuth();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    agentName: '',
    role: '',
    goal: '',
    profile: 'prototype',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showError, setShowError] = useState(false);

  const errorHandler = new ErrorHandler({ prefix: '[WizardStep]' });

  // Validate form at each step
  const isStepValid = () => {
    switch (step) {
      case 1:
        return formData.agentName.trim().length > 0 && 
               formData.role.trim().length > 0 && 
               formData.goal.trim().length > 0;
      case 2:
        return true; // Model selection step - always valid for now
      default:
        return false;
    }
  };

  const handleNext = () => {
    if (!isStepValid()) {
      setError('Please fill in all required fields for this step.');
      setShowError(true);
      return;
    }
    
    if (step < 3) {
      setStep(step + 1);
    }
  };

  const handlePrev = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const handleFinish = async () => {
    if (!isStepValid()) {
      setError('Please complete all steps before finishing.');
      setShowError(true);
      return;
    }
    
    setLoading(true);
    setError(null);
    
    try {
      // Create agent using API
      const agentData = {
        role: formData.role,
        goal: formData.goal,
        profile: formData.profile,
        architecture: {
          pattern: 'single-agent',
          entryAgentId: formData.agentName || 'new-agent',
        },
        models: {
          primary: {
            moduleId: 'default-model',
            version: '0.1.0',
            provider: 'openai',
            model: 'gpt-4o-mini',
            temperature: 0.2,
            maxOutputTokens: 1024,
          },
        },
        memory: {
          session: { enabled: true },
          working: { ttlSeconds: 900 },
          longTerm: { enabled: false },
          retrieval: { enabled: false, sources: [] },
        },
        tools: [],
        guardrails: {},
        evals: {},
        observability: {},
        delivery: {},
        governance: {},
        runtime: {},
      };
      
      const createdAgent = await createAgentApi(agentData);
      
      // On completion callback
      if (onComplete) {
        onComplete(createdAgent);
      }
    } catch (err) {
      const handledError = errorHandler.handleError(err);
      setError(handledError.message);
      setShowError(true);
      setLoading(false);
    }
  };

  const handleAbandon = () => {
    if (onCancel) {
      onCancel();
    }
  };

  if (authState.isAuthenticated === false) {
    return (
      <div className="min-h-screen bg-neutral-50 text-neutral-900 p-8">
        <div className="max-w-md mx-auto">
          <h2 className="text-xl font-bold mb-4">Login Required</h2>
          <p className="text-neutral-600 mb-6">
            Please log in to access the agent creation wizard.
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
        <span className="text-neutral-600">Creating agent...</span>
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
            onClick={handleAbandon}
            className="bg-neutral-200 text-neutral-800 px-6 py-3 rounded-md hover:bg-neutral-300 focus:outline-none focus:ring-2 focus:ring-neutral-300">
            Return to Dashboard
          </button>
        </div>
      </div>
    );
  }

  // Step 1: Agent Details Form
  if (step === 1) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-2xl mx-auto">
          <h2 className="text-2xl font-bold mb-6">Create New Agent</h2>
          
          <form onSubmit={(e) => {
            e.preventDefault();
            handleNext(); // Go to step 2 on submit
          }}>
            <div className="space-y-4 mb-6">
              <div>
                <label htmlFor="agentName" className="block text-sm font-medium text-neutral-700 mb-2">
                  Agent Name
                </label>
                <input
                  id="agentName"
                  type="text"
                  value={formData.agentName}
                  onChange={(e) => 
                    setFormData({ ...formData, agentName: e.target.value })}
                  className="w-full rounded-md border border-neutral-300 px-3 py-2 focus:ring-2 focus:ring-primary-300 focus:outline-none transition-colors"
                  placeholder="e.g., test-agent-demo"
                  required
                />
              </div>
              
              <div>
                <label htmlFor="role" className="block text-sm font-medium text-neutral-700 mb-2">
                  Role
                </label>
                <select
                  value={formData.role}
                  onChange={(e) => 
                    setFormData({ ...formData, role: e.target.value })}
                  className="w-full rounded-md border border-neutral-300 px-3 py-2 focus:ring-2 focus:ring-primary-300 focus:outline-none transition-colors"
                  required
                >
                  <option value="">Select agent role</option>
                  <option value="Support Agent">Support Agent</option>
                  <option value="FAQ Assistant">FAQ Assistant</option>
                  <option value="Refund Coordinator">Refund Coordinator</option>
                  <option value="Data Analyst">Data Analyst</option>
                </select>
              </div>
              
              <div>
                <label htmlFor="goal" className="block text-sm font-medium text-neutral-700 mb-2">
                  Goal
                </label>
                <textarea
                  id="goal"
                  rows={3}
                  value={formData.goal}
                  onChange={(e) => 
                    setFormData({ ...formData, goal: e.target.value })}
                  className="w-full rounded-md border border-neutral-300 px-3 py-2 focus:ring-2 focus:ring-primary-300 focus:outline-none transition-colors resize-none"
                  placeholder="e.g., Answer general workspace FAQs from approved documentation"
                  required
                ></textarea>
              </div>
            </div>
            
            <div className="flex gap-3">
              <button
                type="button"
                onClick={handlePrev}
                className="flex-1 rounded-md border border-neutral-300 px-4 py-2 text-sm font-medium text-neutral-600 hover:bg-neutral-50 focus:outline-none focus:ring-2 focus:ring-neutral-300 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Prev
              </button>
              <button
                type="submit"
                className="flex-1 bg-primary-600 text-white px-4 py-2 rounded-md hover:bg-primary-700 font-medium focus:outline-none focus:ring-2 focus:ring-primary-300 disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={!isStepValid()}
              >
                Next
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  // Step 2: Model and Configuration Selection
  if (step === 2) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-2xl font-bold mb-6">Model & Configuration</h2>
          
          <form>
            <div className="space-y-4 mb-6">
              <p className="text-neutral-500 mb-4">
                Select the primary model for your agent.
              </p>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="flex items-center rounded-md border border-neutral-300 px-4 py-2 cursor-pointer select-none">
                    <input
                      type="radio"
                      name="model"
                      value="gpt-4o-mini"
                      checked={formData.model === 'gpt-4o-mini'}
                      onChange={() => setFormData({ ...formData, model: 'gpt-4o-mini' })}
                      className="rounded border-none w-4 h-4 bg-primary-600 cursor-pointer"
                    />
                    <span className="ml-3 text-neutral-700 text-sm">
                      GPT-4o-mini (Fast, Cost-effective)
                    </span>
                  </label>
                </div>
                <div>
                  <label className="flex items-center rounded-md border border-neutral-300 px-4 py-2 cursor-pointer select-none">
                    <input
                      type="radio"
                      name="model"
                      value="claude-3-haiku"
                      checked={formData.model === 'claude-3-haiku'}
                      onChange={() => setFormData({ ...formData, model: 'claude-3-haiku' })}
                      className="rounded border-none w-4 h-4 bg-primary-600 cursor-pointer"
                    />
                    <span className="ml-3 text-neutral-700 text-sm">
                      Claude 3 Haiku (Fast, Cost-effective)
                    </span>
                  </label>
                </div>
              </div>
              
              <div>
                <label htmlFor="temperature" className="block text-sm font-medium text-neutral-700 mb-2">
                  Temperature
                </label>
                <input
                  type="range"
                  id="temperature"
                  min="0"
                  max="1"
                  step="0.1"
                  value={formData.temperature || 0.2}
                  onChange={(e) => 
                    setFormData({ ...formData, temperature: parseFloat(e.target.value) })}
                  className="w-24 appearance-slider"
                >
                <span className="text-neutral-500 text-sm">{formData.temperature || 0.2}</span>
              </div>
            </div>
            
            <div className="flex gap-3">
              <button
                type="button"
                onClick={handlePrev}
                className="flex-1 rounded-md border border-neutral-300 px-4 py-2 text-sm font-medium text-neutral-600 hover:bg-neutral-50 focus:outline-none focus:ring-2 focus:ring-neutral-300 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Prev
              </button>
              <button
                type="button"
                onClick={handleFinish}
                className="flex-1 bg-primary-600 text-white px-4 py-2 rounded-md hover:bg-primary-700 font-medium focus:outline-none focus:ring-2 focus:ring-primary-300 disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={!isStepValid()}
              >
                Finish
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return null;
}

export default AgentCreationWizard;
