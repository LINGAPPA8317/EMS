import axiosInstance from './axiosInstance';

export const getEmployeeReportRequest = async (params = {}) => {
  const response = await axiosInstance.get('/reports/employees', { params });
  return response.data;
};

export const getDepartmentReportRequest = async (params = {}) => {
  const response = await axiosInstance.get('/reports/departments', { params });
  return response.data;
};

export const getAttendanceReportRequest = async (params = {}) => {
  const response = await axiosInstance.get('/reports/attendance', { params });
  return response.data;
};

export const getLeaveReportRequest = async (params = {}) => {
  const response = await axiosInstance.get('/reports/leaves', { params });
  return response.data;
};

/**
 * Downloads a report as CSV by opening the URL with format=csv.
 */
export const downloadReportCSV = async (endpoint, params = {}) => {
  const response = await axiosInstance.get(endpoint, {
    params: { ...params, format: 'csv' },
    responseType: 'blob',
  });
  return response.data;
};
