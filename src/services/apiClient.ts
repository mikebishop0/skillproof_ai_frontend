import axios from 'axios';
import { useAuthStore } from '../store/authStore';

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? 'https://68.183.250.94.nip.io/api/v1',
  headers: { 'Content-Type': 'application/json' },
});

apiClient.interceptors.request.use((config) => {
  const idToken = useAuthStore.getState().tokens?.idToken;
  if (idToken) {
    config.headers.Authorization = `Bearer ${idToken}`;
  }
  return config;
});

export interface ApiErrorBody {
  message: string;
  error: string;
  status: number;
  fieldErrors: Record<string, string> | null;
}

export function extractErrorMessage(error: unknown): string {
  if (axios.isAxiosError<ApiErrorBody>(error)) {
    const body = error.response?.data;
    if (body?.fieldErrors) {
      return Object.values(body.fieldErrors)[0] ?? body.message;
    }
    if (body?.message) {
      return body.message;
    }
  }
  return 'Something went wrong. Please try again.';
}
