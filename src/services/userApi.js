import { apiRequest } from './apiClient';

export const userApi = {
  list: ({ page = 0, size = 20 } = {}) =>
    apiRequest(`/api/admin/users?page=${page}&size=${size}&sort=id,asc`),
  get: (id) => apiRequest(`/api/admin/users/${id}`),
  setBlocked: (id, blocked) => apiRequest(`/api/admin/users/${id}/block`, {
    method: 'PATCH',
    body: { blocked },
  }),
};
