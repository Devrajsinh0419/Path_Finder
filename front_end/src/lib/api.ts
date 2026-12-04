import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const api = axios.create({
  baseURL: API_BASE_URL,
});

// Login/register/refresh/google endpoints: they answer 401 for bad credentials,
// which must reach the page as an error instead of triggering a token refresh.
const isAuthEndpoint = (url?: string) => !!url && url.includes('/auth/');

// Attach the stored access token to every API request.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token && !isAuthEndpoint(config.url) && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Share one refresh call between requests that fail at the same time.
let refreshPromise: Promise<string> | null = null;

const refreshAccessToken = (refresh: string): Promise<string> => {
  if (!refreshPromise) {
    refreshPromise = axios
      .post(`${API_BASE_URL}/auth/refresh/`, { refresh })
      .then((response) => {
        const newAccess = response.data.access;
        localStorage.setItem('access_token', newAccess);
        return newAccess;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !isAuthEndpoint(originalRequest.url)
    ) {
      originalRequest._retry = true;

      const refresh = localStorage.getItem("refresh_token");

      if (!refresh) {
        localStorage.clear();
        window.location.href = "/login";
        return Promise.reject(error);
      }

      try {
        const newAccess = await refreshAccessToken(refresh);

        originalRequest.headers.Authorization = `Bearer ${newAccess}`;

        return api(originalRequest);

      } catch (refreshError) {
        localStorage.clear();
        window.location.href = "/login";
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default api;
