import axiosInstance from './axiosInstance';

/**
 * Queries the backend health check endpoint to verify Express and MongoDB status.
 */
export const fetchHealthStatus = async () => {
  const response = await axiosInstance.get('/health');
  return response.data;
};
