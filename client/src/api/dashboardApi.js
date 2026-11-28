import axiosInstance from './axiosInstance';

export const getDashboardRequest = async () => {
  const response = await axiosInstance.get('/dashboard');
  return response.data;
};
