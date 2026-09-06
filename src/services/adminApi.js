import { apiRequest } from './apiClient';

export const adminApi = {
  listMidAdmins: () => apiRequest('/api/admin/mid-admins', { method: 'GET' }),
  createMidAdmin: (payload) => apiRequest('/api/admin/mid-admins', { method: 'POST', body: payload }),
  setMidAdminBlocked: (id, blocked) => apiRequest(`/api/admin/mid-admins/${id}/block`, {
    method: 'PATCH',
    body: { blocked },
  }),
  deleteMidAdmin: (id) => apiRequest(`/api/admin/mid-admins/${id}`, { method: 'DELETE' }),
};
