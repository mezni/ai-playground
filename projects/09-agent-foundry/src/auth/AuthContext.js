/**
 * Authentication Context - Email/password authentication framework
 * FR-003: Keyboard navigation accessible
 * FR-006: Email/password authentication per user clarification Q1 Option A
 * Constitution Principle III: Safe by Default
 */

import { createUser, loadPreferences, savePreferences, updateLastVisit } from '../models/UserModel';

const AUTH_KEY = 'agentfoundry:auth';

export const AUTH_STATE = {
  isAuthenticated: false,
  user: null,
  loginStatus: 'idle', // idle, loggingIn, loggedIn, error
};

export function useAuth() {
  // Initialize from localStorage
  const storedAuth = localStorage.getItem(AUTH_KEY);
  const initialState = storedAuth ? JSON.parse(storedAuth) : AUTH_STATE;

  const [state, setState] = React.useState(initialState);

  const login = async (email, password) => {
    setState({ ...state, loginStatus: 'loggingIn' });
    
    // Simulate authentication - in production, this would call /auth/login API
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // For prototype profile, validate email format
    const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    
    if (isValidEmail) {
      const user = createUser({ email, name: email.split('@')[0] });
      const updatedUser = updateLastVisit(user);
      const authState = {
        isAuthenticated: true,
        user,
        loginStatus: 'loggedIn',
      };
      
      localStorage.setItem(AUTH_KEY, JSON.stringify(authState));
      setState(authState);
      return { success: true, user: updatedUser };
    } else {
      const errorState = {
        isAuthenticated: false,
        user: null,
        loginStatus: 'error',
      };
      setState(errorState);
      return { success: false, error: 'Invalid email format' };
    }
  };

  const logout = () => {
    localStorage.removeItem(AUTH_KEY);
    setState(AUTH_STATE);
  };

  const refreshSession = () => {
    if (state.isAuthenticated && state.user) {
      const updatedUser = updateLastVisit(state.user);
      const authState = {
        isAuthenticated: true,
        user: updatedUser,
        loginStatus: 'loggedIn',
      };
      localStorage.setItem(AUTH_KEY, JSON.stringify(authState));
      setState(authState);
    }
  };

  return {
    state,
    login,
    logout,
    refreshSession,
  };
}

export default useAuth;
