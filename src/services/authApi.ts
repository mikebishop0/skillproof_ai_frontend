import { apiClient } from './apiClient';
import type { User, UserRole } from '../types';

export type BackendRole = 'DEFAULT' | 'CANDIDATE' | 'RECRUITER' | 'ADMIN';

export interface SignupPayload {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  password: string;
  country: string;
  role: 'CANDIDATE' | 'RECRUITER';
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface ConfirmSignupPayload {
  email: string;
  code: string;
}

export interface AuthTokens {
  idToken: string;
  accessToken: string;
  refreshToken: string;
}

export interface BackendUser {
  id: string;
  cognito_id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone_number: string;
  country: string;
  email_verified: boolean;
  role: BackendRole;
  account_status: string;
}

export const authApi = {
  signup: (payload: SignupPayload) => apiClient.post('/auth/signup', payload),

  confirmSignup: (payload: ConfirmSignupPayload) => apiClient.post('/auth/confirm-signup', payload),

  resendVerificationCode: (email: string) =>
    apiClient.post('/auth/resend-verification-code', { email }),

  login: (payload: LoginPayload) =>
    apiClient.post<{ tokens: AuthTokens }>('/auth/login', payload),

  me: () => apiClient.get<{ data: BackendUser }>('/auth/users/me'),

  logout: () => apiClient.post('/auth/logout'),
};

// Signup only ever assigns CANDIDATE/RECRUITER; DEFAULT/ADMIN fall back to
// 'candidate' so ProtectedRoute has a valid role to check rather than a value
// outside UserRole's union.
export function mapBackendUserToUser(backendUser: BackendUser): User {
  const role: UserRole =
    backendUser.role === 'CANDIDATE' || backendUser.role === 'RECRUITER' || backendUser.role === 'ADMIN'
      ? (backendUser.role.toLowerCase() as UserRole)
      : 'candidate';

  return {
    id: backendUser.id,
    name: `${backendUser.first_name} ${backendUser.last_name}`.trim(),
    email: backendUser.email,
    role,
  };
}
