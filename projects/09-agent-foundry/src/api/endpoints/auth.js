/**
 * Authentication API Endpoints
 * Contracts: POST /auth/login, POST /auth/logout
 */

import { createUser, updateLastVisit } from '../models/UserModel';

const AUTH_KEY = 'agentfoundry:auth';

export async function loginApi(email, password) {
  // Validate email format
  const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  if (!isValidEmail) {
    throw new Error('Invalid email format');
  }
  
  const user = createUser({ email, name: email.split('@')[0] });
  const updatedUser = updateLastVisit(user);
  
  // Store auth state
  const authState = {
    isAuthenticated: true,
    user: updatedUser,
  };
  
  localStorage.setItem(AUTH_KEY, JSON.stringify(authState));
  return { success: true, user: updatedUser };
}

export async function logoutApi() {
  localStorage.removeItem(AUTH_KEY);
  return { success: true };
}
