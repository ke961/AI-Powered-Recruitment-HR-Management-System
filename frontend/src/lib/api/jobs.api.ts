import { request } from '@/lib/http';
import type { JobPosting } from '@/types';

export const jobsApi = {
  getPublicJobs: (params: string = '') =>
    request<{ data: JobPosting[]; meta: any }>(`/jobs/public${params ? `?${params}` : ''}`),
  getPublicJobBySlug: (slug: string) => request<JobPosting>(`/jobs/public/${slug}`),
  getAdminJobs: (params: string = '') =>
    request<{ data: JobPosting[]; meta: any }>(`/jobs${params ? `?${params}` : ''}`),
  createJob: (data: any) => request<JobPosting>('/jobs', { method: 'POST', body: JSON.stringify(data) }),
  updateJob: (id: string, data: any) =>
    request<JobPosting>(`/jobs/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  updateJobStatus: (id: string, status: string) =>
    request<JobPosting>(`/jobs/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  deleteJob: (id: string) => request<any>(`/jobs/${id}`, { method: 'DELETE' }),
};
