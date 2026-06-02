import axios from 'axios';

/**
 * API client for Super Admin Panel.
 * Uses Vite proxy in dev — all /api requests go to backend on port 3001.
 * JWT token managed via Authorization header — stored in Zustand auth store.
 */
const apiClient = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
  withCredentials: true, // Send cookies for session auth on normal login
});

// Inject JWT token from store
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('sa_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  // Don't set Content-Type for FormData — let browser set multipart boundary
  if (config.data instanceof FormData) {
    if (config.headers) {
      delete config.headers['Content-Type'];
    }
  }
  return config;
});

// Handle 401 — clear token and redirect gracefully
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('sa_token');
    }
    return Promise.reject(error);
  }
);

export default apiClient;