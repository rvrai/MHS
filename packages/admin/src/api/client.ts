import axios from 'axios';

const apiClient = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

apiClient.interceptors.request.use((config) => {
  // Skip auth token for public endpoints
  if (config.url?.includes('/auth/')) return config;

  const token = localStorage.getItem('admin_token');
  if (!token) {
    // Defer request until token is available (handles JWT race condition on page load)
    return new Promise<typeof config>((resolve) => {
      const check = setInterval(() => {
        const t = localStorage.getItem('admin_token');
        if (t) {
          clearInterval(check);
          config.headers.Authorization = `Bearer ${t}`;
          resolve(config);
        }
      }, 50);
      // Stop waiting after 5 seconds
      setTimeout(() => { clearInterval(check); resolve(config); }, 5000);
    });
  }
  config.headers.Authorization = `Bearer ${token}`;
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && !window.location.pathname.includes('/login')) {
      localStorage.removeItem('admin_token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default apiClient;