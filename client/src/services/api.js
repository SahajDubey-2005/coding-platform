import axios from 'axios';

// Base URL for your backend API. Set VITE_API_BASE in .env for different envs.
const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:4000/api';

const api = axios.create({
  baseURL: API_BASE,
  timeout: 15000,
});

// Attach JWT token automatically when present in localStorage
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers = { ...config.headers, Authorization: `Bearer ${token}` };
  return config;
});

// Generic error handler helper (returns the response body or throws)
async function handleRequest(promise) {
  try {
    const res = await promise;
    return res.data;
  } catch (err) {
    if (err.response && err.response.data) throw err.response.data;
    throw { message: err.message || 'Network error' };
  }
}

// Auth
export function login(email, password) {
  return handleRequest(api.post('/auth/login', { email, password }));
}

export function signup(username, email, password) {
  return handleRequest(api.post('/auth/signup', { username, email, password }));
}

export function verifyOtp(email, otp) {
  return handleRequest(api.post('/auth/verify-otp', { email, otp }));
}
// Get logged-in user profile
export function getProfile() {
  return handleRequest(api.get('/auth/profile'));
}

// Problems
export function getProblems(params = {}) {
  return handleRequest(api.get('/problems', { params }));
}

export function getProblemById(id) {
  return handleRequest(api.get(`/problems/${id}`));
}

// Leaderboard
export function getLeaderboard(params = {}) {
  return handleRequest(api.get('/auth/leaderboard', { params }));
}

// Submissions: send code to backend runner
export function submitCode(problemId, language, code) {
  return handleRequest(api.post('/submissions/submit', { problemId, language, code }));
}

// Advanced features
export function explainCode(code, language) {
  return handleRequest(api.post('/ai/explain', { code, language }));
}

export function getCompressionScore(code, language) {
  return handleRequest(api.post('/analyze/compression', { code, language }));
}

export function compareCodes(myCode, problemId) {
  return handleRequest(api.post('/compare/best', { myCode, problemId }));
}

export function getExecutionTrace(code, language, input) {
  return handleRequest(api.post('/debug/trace', { code, language, input }));
}

export default api;

/*
Usage examples:
import { login, signup, getProblems } from '../services/api'

const resp = await login('you@example.com', 'password123')
// expect { token, user }
localStorage.setItem('token', resp.token)
*/
