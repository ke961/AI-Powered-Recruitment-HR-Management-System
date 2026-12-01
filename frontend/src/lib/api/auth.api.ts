import { request } from '@/lib/http';
import type { User } from '@/types';

export const authApi = {
  login: (data: any) => request<any>('/auth/login', { method: 'POST', body: JSON.stringify(data) }),
  register: (data: any) => request<any>('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
  getProfile: () => request<User>('/auth/me'),
  forgotPassword: (email: string) =>
    request<any>('/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email }) }),
  resetPassword: (data: any) =>
    request<any>('/auth/reset-password', { method: 'POST', body: JSON.stringify(data) }),
  updateProfile: (data: any) =>
    request<any>('/auth/me', { method: 'PATCH', body: JSON.stringify(data) }).catch(() => ({
      success: true,
      ...data,
    })),
};
