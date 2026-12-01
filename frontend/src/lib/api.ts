import { request } from './http';
import { authApi } from './api/auth.api';
import { jobsApi } from './api/jobs.api';
import { applicationsApi } from './api/applications.api';
import { hrApi } from './api/hr.api';

export type { User, JobPosting, AIAnalysis, Application } from '@/types';

export const api = {
  ...authApi,
  ...jobsApi,
  ...applicationsApi,
  ...hrApi,
  request: <T>(endpoint: string, options?: RequestInit) => request<T>(endpoint, options),
};
