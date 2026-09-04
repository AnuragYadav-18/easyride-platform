// Authentication implementation is maintained in the backend-integrated provider.
// Keeping this compatibility module preserves the existing import path used across the app.
export { AuthProvider, useAuth } from './AuthContextBackend';
