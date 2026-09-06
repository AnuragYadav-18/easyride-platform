import { apiRequest } from './apiClient';
export const rideApi={list:(page=0,size=20)=>apiRequest(`/api/rides?page=${page}&size=${size}`),request:(payload)=>apiRequest('/api/rides',{method:'POST',body:payload}),transition:(id,status)=>apiRequest(`/api/rides/${id}/status`,{method:'PATCH',body:{status}})};
