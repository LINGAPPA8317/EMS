import axiosInstance from './axiosInstance';

export const getEmployeesRequest = async (params = {}) => {
  const response = await axiosInstance.get('/employees', { params });
  return response.data;
};

export const getEmployeeByIdRequest = async (id) => {
  const response = await axiosInstance.get(`/employees/${id}`);
  return response.data;
};

export const getMyEmployeeProfileRequest = async () => {
  const response = await axiosInstance.get('/employees/me');
  return response.data;
};

export const createEmployeeRequest = async (payload) => {
  const response = await axiosInstance.post('/employees', payload);
  return response.data;
};

export const updateEmployeeRequest = async (id, payload) => {
  const response = await axiosInstance.put(`/employees/${id}`, payload);
  return response.data;
};

export const deleteEmployeeRequest = async (id) => {
  const response = await axiosInstance.delete(`/employees/${id}`);
  return response.data;
};
