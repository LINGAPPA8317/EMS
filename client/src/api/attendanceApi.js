import axiosInstance from './axiosInstance';

export const checkInRequest = async (payload = {}) => {
  const response = await axiosInstance.post('/attendance/check-in', payload);
  return response.data;
};

export const checkOutRequest = async (payload = {}) => {
  const response = await axiosInstance.post('/attendance/check-out', payload);
  return response.data;
};

export const getTodayAttendanceRequest = async () => {
  const response = await axiosInstance.get('/attendance/today');
  return response.data;
};

export const getMyAttendanceHistoryRequest = async (params = {}) => {
  const response = await axiosInstance.get('/attendance/my-history', { params });
  return response.data;
};

export const getAllAttendanceRequest = async (params = {}) => {
  const response = await axiosInstance.get('/attendance', { params });
  return response.data;
};

export const getTodayOverviewRequest = async () => {
  const response = await axiosInstance.get('/attendance/overview/today');
  return response.data;
};

export const getMonthlySummaryRequest = async (employeeId, params = {}) => {
  const response = await axiosInstance.get(`/attendance/summary/${employeeId}`, { params });
  return response.data;
};
