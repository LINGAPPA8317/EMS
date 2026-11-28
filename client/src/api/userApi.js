import axiosInstance from './axiosInstance';

export const getUsersRequest = async (params = {}) => {
  const response = await axiosInstance.get('/users', { params });
  return response.data;
};

export const createUserRequest = async (payload) => {
  const response = await axiosInstance.post('/users', payload);
  return response.data;
};

export const updateUserRoleRequest = async (userId, role) => {
  const response = await axiosInstance.patch(`/users/${userId}/role`, { role });
  return response.data;
};

export const updateUserStatusRequest = async (userId, isActive) => {
  const response = await axiosInstance.patch(`/users/${userId}/status`, { isActive });
  return response.data;
};
