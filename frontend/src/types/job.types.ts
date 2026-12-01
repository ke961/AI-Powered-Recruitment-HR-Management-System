export interface JobPosting {
  id: string;
  title: string;
  slug: string;
  description: string;
  requirements?: string;
  department: string;
  location: string;
  employmentType: string;
  experienceLevel: string;
  salaryMin?: number;
  salaryMax?: number;
  salaryCurrency: string;
  skills: string[];
  status: 'DRAFT' | 'PUBLISHED' | 'CLOSED';
  applicationsCount?: number;
  createdAt: string;
}
