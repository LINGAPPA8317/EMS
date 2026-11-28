import axios from 'axios';

/**
 * Shared Axios instance for all EMS backend API calls.
 * Base URL defaults to '/api' so Vite's dev proxy forwards requests to Express.
 */
const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 10000,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status || 0;
    const serverMessage = error.response?.data?.message;
    const isProxyDown = status >= 500 && !serverMessage;

    const normalizedError = {
      status,
      message: isProxyDown
        ? 'Cannot reach the EMS backend server. Make sure "npm run dev" is running in server/ (port 5000) and MongoDB is started.'
        : serverMessage || error.message || 'Unable to reach the EMS backend server.',
      data: error.response?.data || null,
    };
    return Promise.reject(normalizedError);
  }
);

export default axiosInstance;
