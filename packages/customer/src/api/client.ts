import axios from 'axios';

const apiClient = axios.create({ baseURL: '/api', headers: { 'Content-Type': 'application/json' } });

apiClient.interceptors.request.use((config) => {
  // Customer uses OTP auth — no JWT race condition to handle
  const token = localStorage.getItem('customer_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

apiClient.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && !window.location.pathname.includes('/login')) {
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export default apiClient;