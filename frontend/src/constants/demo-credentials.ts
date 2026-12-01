export const DEMO_CREDENTIALS = {
  ADMIN: { email: 'admin@hireflow.ai', pass: 'Password123!', label: 'Admin (Sarah Vance)' },
  RECRUITER: { email: 'recruiter@hireflow.ai', pass: 'Password123!', label: 'Recruiter (Marcus Sterling)' },
  HIRING_MANAGER: { email: 'manager@hireflow.ai', pass: 'Password123!', label: 'Manager (Elena Rostova)' },
  CANDIDATE: { email: 'alex.chen@hireflow.ai', pass: 'Password123!', label: 'Candidate (Alex Chen)' },
} as const;

export type DemoRoleKey = keyof typeof DEMO_CREDENTIALS;
