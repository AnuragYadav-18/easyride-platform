const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8081').replace(/\/$/, '');

const ACCESS_TOKEN_KEY = 'easyride_access_token';
const REMEMBERED_TOKEN_KEY = 'easyride_remembered_token';

const readStorage = (storage, key) => {
  try {
    return storage.getItem(key);
  } catch {
    return null;
  }
};

const writeStorage = (storage, key, value) => {
  try {
    storage.setItem(key, value);
  } catch {
    // Storage can be unavailable in privacy-restricted browser contexts.
  }
};

const removeStorage = (storage, key) => {
  try {
    storage.removeItem(key);
  } catch {
    // Ignore storage cleanup failures.
  }
};

export const getAccessToken = () =>
  readStorage(sessionStorage, ACCESS_TOKEN_KEY) ||
  readStorage(localStorage, REMEMBERED_TOKEN_KEY);

export const setAccessToken = (token, rememberMe = false) => {
  clearAccessToken();
  if (!token) return;

  if (rememberMe) {
    writeStorage(localStorage, REMEMBERED_TOKEN_KEY, token);
    return;
  }

  writeStorage(sessionStorage, ACCESS_TOKEN_KEY, token);
};

export const clearAccessToken = () => {
  removeStorage(sessionStorage, ACCESS_TOKEN_KEY);
  removeStorage(localStorage, REMEMBERED_TOKEN_KEY);
};

const parseResponseBody = async (response) => {
  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) return null;

  try {
    return await response.json();
  } catch {
    return null;
  }
};

const extractErrorMessage = (body, status) => {
  if (body && typeof body.message === 'string' && body.message.trim()) {
    return body.message;
  }

  if (body && typeof body.error === 'string' && body.error.trim()) {
    return body.error;
  }

  if (status === 401) return 'Your session has expired. Please sign in again.';
  if (status === 403) return 'You are not authorized to perform this action.';
  if (status === 404) return 'The requested resource was not found.';
  if (status >= 500) return 'The server is temporarily unavailable. Please try again.';
  return 'Request failed. Please try again.';
};

export class ApiError extends Error {
  constructor(message, status, body = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.body = body;
  }
}

export const apiRequest = async (path, options = {}) => {
  const { headers: customHeaders, body, ...requestOptions } = options;
  const headers = new Headers(customHeaders || {});

  if (body !== undefined && !(body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const token = getAccessToken();
  if (token) headers.set('Authorization', `Bearer ${token}`);

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...requestOptions,
      headers,
      body: body !== undefined && typeof body !== 'string' && !(body instanceof FormData)
        ? JSON.stringify(body)
        : body,
    });
  } catch {
    throw new ApiError('Unable to reach the EasyRide server. Check your connection and try again.', 0);
  }

  const responseBody = await parseResponseBody(response);

  if (!response.ok) {
    if (response.status === 401) clearAccessToken();
    throw new ApiError(extractErrorMessage(responseBody, response.status), response.status, responseBody);
  }

  return responseBody;
};

export const authApi = {
  register: (payload) => apiRequest('/api/auth/register', { method: 'POST', body: payload }),
  login: (payload) => apiRequest('/api/auth/login', { method: 'POST', body: payload }),
  me: () => apiRequest('/api/auth/me', { method: 'GET' }),
  updateProfile: (payload) => apiRequest('/api/auth/profile', { method: 'PATCH', body: payload }),
};

export { API_BASE_URL, ACCESS_TOKEN_KEY, REMEMBERED_TOKEN_KEY };
