import axios from 'axios';

const rawUrl = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000').replace(/\/+$/, '');
const API_BASE_URL = rawUrl.endsWith('/api') ? rawUrl : `${rawUrl}/api`;

const TOKEN_KEY = 'web_access_token';

export const setWebAuthToken = (token) => {
  if (typeof window === 'undefined') return;
  try {
    if (token) window.sessionStorage.setItem(TOKEN_KEY, token);
    else window.sessionStorage.removeItem(TOKEN_KEY);
  } catch {
    // ignore storage errors
  }
};

export const clearWebAuthState = () => {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.removeItem(TOKEN_KEY);
    window.localStorage.removeItem('has_session');
  } catch {
    // ignore storage errors
  }
};

const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

axiosInstance.interceptors.request.use((config) => {
  if (typeof window !== 'undefined' && !config.headers?.Authorization) {
    try {
      const token = window.sessionStorage.getItem(TOKEN_KEY);
      if (token) {
        config.headers = config.headers || {};
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch {
      // ignore storage errors
    }
  }
  return config;
});

let refreshPromise = null;

axiosInstance.interceptors.response.use(
  (response) => response.data,
  async (error) => {
    const originalRequest = error.config;

    // Attempt automatic silent refresh for expired sessions (once)
    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !originalRequest.url?.includes('/auth/login') &&
      !originalRequest.url?.includes('/auth/register') &&
      !originalRequest.url?.includes('/auth/refresh')
    ) {
      originalRequest._retry = true;
      try {
        if (!refreshPromise) {
          refreshPromise = axios
            .post(`${API_BASE_URL}/auth/refresh`, {}, { withCredentials: true })
            .then((res) => {
              const nextToken = res?.data?.data?.accessToken || res?.data?.accessToken;
              if (nextToken) setWebAuthToken(nextToken);
              return res;
            })
            .finally(() => {
              refreshPromise = null;
            });
        }
        const refreshRes = await refreshPromise;
        const nextToken = refreshRes?.data?.data?.accessToken || refreshRes?.data?.accessToken;
        if (nextToken) {
          originalRequest.headers = originalRequest.headers || {};
          originalRequest.headers.Authorization = `Bearer ${nextToken}`;
        }
        return axiosInstance(originalRequest);
      } catch (refreshErr) {
        // If refresh fails, session is dead -> clear session hint
        clearWebAuthState();
        return Promise.reject(refreshErr);
      }
    }

    const isClientExpectedError = error.response && (error.response.status >= 400 && error.response.status < 500);
    const message = error.response?.data?.message || error.message || 'Network error occurred';

    // Only log unexpected server errors (5xx/network) to console.error to avoid Next.js dev overlay on expected validation/auth errors
    if (!isClientExpectedError) {
      console.error('Storefront API Error:', message);
    }

    const customErr = new Error(message);
    customErr.response = error.response;
    return Promise.reject(customErr);
  }
);

export default axiosInstance;
