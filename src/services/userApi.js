import { apiRequest } from './apiClient';

export const userApi = {
  list: () => apiRequest('/api/admin/users'),
  get: (id) => apiRequest(`/api/admin/users/${id}`),
  setBlocked: (id, blocked) => apiRequest(`/api/admin/users/${id}/block`, {
    method: 'PATCH',
    body: { blocked },
  }),
};
