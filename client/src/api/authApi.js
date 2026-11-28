import axiosInstance from './axiosInstance';

export const registerRequest = async (payload) => {
  const response = await axiosInstance.post('/auth/register', payload);
  return response.data;
};

export const loginRequest = async (credentials) => {
  const response = await axiosInstance.post('/auth/login', credentials);
  return response.data;
};

export const logoutRequest = async () => {
  const response = await axiosInstance.post('/auth/logout');
  return response.data;
};

export const getMeRequest = async () => {
  const response = await axiosInstance.get('/auth/me');
  return response.data;
};

export const forgotPasswordRequest = async (email) => {
  const response = await axiosInstance.post('/auth/forgot-password', { email });
  return response.data;
};

export const resetPasswordRequest = async ({ token, newPassword }) => {
  const response = await axiosInstance.post('/auth/reset-password', { token, newPassword });
  return response.data;
};

export const changePasswordRequest = async ({ currentPassword, newPassword }) => {
  const response = await axiosInstance.patch('/auth/change-password', {
    currentPassword,
    newPassword,
  });
  return response.data;
};
