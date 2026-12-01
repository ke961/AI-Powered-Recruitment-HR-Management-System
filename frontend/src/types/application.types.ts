import type { User } from './user.types';
import type { JobPosting } from './job.types';

export interface AIAnalysis {
  id: string;
  applicationId: string;
  overallMatchScore: number;
  skillsMatched: string[];
  skillsMissing: string[];
  experienceMatch?: string;
  strengths: string[];
  redFlags: string[];
  matchExplanation: string;
  humanReviewStatus: 'PENDING' | 'APPROVED' | 'OVERRIDDEN';
  humanReviewNotes?: string;
}

export interface Application {
  id: string;
  jobId: string;
  candidateId: string;
  stage:
    | 'APPLIED'
    | 'SCREENING'
    | 'SHORTLISTED'
    | 'INTERVIEW'
    | 'OFFER'
    | 'HIRED'
    | 'REJECTED'
    | 'WITHDRAWN';
  resumeUrl: string;
  coverLetter?: string;
  recruiterNotes?: string;
  rejectionReason?: string;
  appliedAt: string;
  updatedAt: string;
  job?: JobPosting;
  candidate?: {
    id: string;
    phone?: string;
    location?: string;
    headline?: string;
    skills?: string[];
    user: User;
  };
  aiAnalysis?: AIAnalysis;
  interviews?: any[];
  offer?: any;
  auditLogs?: any[];
}
