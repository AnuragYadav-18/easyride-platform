import { apiRequest } from './apiClient';
export const notificationApi={list:(page=0,size=20)=>apiRequest(`/api/notifications?page=${page}&size=${size}`),markRead:(id)=>apiRequest(`/api/notifications/${id}/read`,{method:'PATCH'})};
