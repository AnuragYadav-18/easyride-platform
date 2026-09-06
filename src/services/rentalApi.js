import { apiRequest } from './apiClient';
export const rentalApi={list:(page=0,size=20)=>apiRequest(`/api/rentals?page=${page}&size=${size}`),create:(payload)=>apiRequest('/api/rentals',{method:'POST',body:payload}),preview:(payload)=>apiRequest('/api/pricing/preview/rental',{method:'POST',body:payload})};
