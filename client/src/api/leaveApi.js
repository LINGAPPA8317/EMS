import axiosInstance from './axiosInstance';

export const applyLeaveRequest = async (payload) => {
  const response = await axiosInstance.post('/leaves', payload);
  return response.data;
};

export const getMyLeaveBalanceRequest = async () => {
  const response = await axiosInstance.get('/leaves/my-balance');
  return response.data;
};

export const getMyLeaveHistoryRequest = async (params = {}) => {
  const response = await axiosInstance.get('/leaves/my-history', { params });
  return response.data;
};

export const getAllLeavesRequest = async (params = {}) => {
  const response = await axiosInstance.get('/leaves', { params });
  return response.data;
};

export const reviewLeaveRequestApi = async (id, payload) => {
  const response = await axiosInstance.patch(`/leaves/${id}/review`, payload);
  return response.data;
};
