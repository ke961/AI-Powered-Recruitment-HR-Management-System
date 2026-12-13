export interface EmployeeSummary {
  id: string;
  employeeCode: string;
  department: string;
  designation: string;
  dateOfJoining: string;
  employmentStatus: string;
}

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: 'ADMIN' | 'RECRUITER' | 'HIRING_MANAGER' | 'CANDIDATE';
  status?: string;
  avatarUrl?: string;
  employeeRecord?: EmployeeSummary | null;
  candidateProfile?: any;
}
