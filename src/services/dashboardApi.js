import { apiRequest } from './apiClient';

export const dashboardApi = {
  midAdmin: () => apiRequest('/api/midadmin/dashboard'),
  superAdmin: () => apiRequest('/api/admin/dashboard'),
};
