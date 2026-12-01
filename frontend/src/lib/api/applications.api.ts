import { request } from '@/lib/http';
import type { AIAnalysis, Application } from '@/types';

export const applicationsApi = {
  // Applications
  applyJob: (data: { jobId: string; resumeUrl: string; coverLetter?: string }) =>
    request<Application>('/applications/apply', { method: 'POST', body: JSON.stringify(data) }),
  getMyApplications: () => request<Application[]>('/applications/my-applications'),
  withdrawApplication: (id: string) => request<Application>(`/applications/${id}/withdraw`, { method: 'PATCH' }),
  getApplicationsByJob: (jobId: string, stage?: string) =>
    request<Application[]>(`/applications/job/${jobId}${stage ? `?stage=${stage}` : ''}`),
  getAllApplications: (stage?: string) =>
    request<Application[]>(`/applications${stage ? `?stage=${stage}` : ''}`),
  getApplicationDetail: (id: string) => request<Application>(`/applications/${id}`),
  updateStage: (id: string, stage: string, notes?: string, rejectionReason?: string) =>
    request<Application>(`/applications/${id}/stage`, {
      method: 'PATCH',
      body: JSON.stringify({ stage, notes, rejectionReason }),
    }),
  addRecruiterNotes: (id: string, notes: string) =>
    request<any>(`/applications/${id}/notes`, { method: 'POST', body: JSON.stringify({ notes }) }),

  // AI Screening
  triggerScreening: (applicationId: string) =>
    request<AIAnalysis>(`/ai-screening/trigger/${applicationId}`, { method: 'POST' }),
  overrideAiAnalysis: (applicationId: string, status: string, notes?: string) =>
    request<AIAnalysis>(`/ai-screening/${applicationId}/override`, {
      method: 'PATCH',
      body: JSON.stringify({ humanReviewStatus: status, humanReviewNotes: notes }),
    }),

  // Interviews
  scheduleInterview: (data: any) =>
    request<any>('/interviews/schedule', { method: 'POST', body: JSON.stringify(data) }),
  getInterviews: (params: string = '') => request<any[]>(`/interviews${params ? `?${params}` : ''}`),
  getInterviewById: (id: string) => request<any>(`/interviews/${id}`),
  updateInterviewStatus: (id: string, status: string, notes?: string) =>
    request<any>(`/interviews/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status, notes }) }),
  submitScorecard: (interviewId: string, data: any) =>
    request<any>(`/interviews/${interviewId}/scorecard`, { method: 'POST', body: JSON.stringify(data) }),

  // Offers
  createOffer: (data: any) => request<any>('/offers', { method: 'POST', body: JSON.stringify(data) }),
  getOffers: (status?: string) => request<any[]>(`/offers${status ? `?status=${status}` : ''}`),
  getOfferById: (id: string) => request<any>(`/offers/${id}`),
  updateOfferStatus: (id: string, status: string) =>
    request<any>(`/offers/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  respondToOffer: (id: string, decision: 'ACCEPTED' | 'DECLINED', comments?: string) =>
    request<any>(`/offers/${id}/respond`, { method: 'PATCH', body: JSON.stringify({ decision, comments }) }),

  // Resume Uploads
  uploadResume: async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return request<any>('/uploads/resume', { method: 'POST', body: formData });
  },
};
