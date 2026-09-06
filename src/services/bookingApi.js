import { apiRequest } from './apiClient';
export const bookingApi={list:(page=0,size=20)=>apiRequest(`/api/bookings?page=${page}&size=${size}`),get:(id)=>apiRequest(`/api/bookings/${id}`),create:(payload)=>apiRequest('/api/bookings',{method:'POST',body:payload}),transition:(id,status)=>apiRequest(`/api/bookings/${id}/status`,{method:'PATCH',body:{status}})};
