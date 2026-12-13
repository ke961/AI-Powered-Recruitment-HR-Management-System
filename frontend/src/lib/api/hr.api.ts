import { request } from '@/lib/http';

export const hrApi = {
  // Dashboard & Notifications
  getDashboardMetrics: () => request<any>('/dashboard/metrics'),
  getNotifications: () => request<any[]>('/notifications'),
  markNotificationRead: (id: string) => request<any>(`/notifications/${id}/read`, { method: 'PATCH' }),
  markAllNotificationsRead: () => request<any>('/notifications/read-all', { method: 'PATCH' }),

  // Employees & Onboarding
  getEmployees: (params: string = '') => request<any[]>(`/employees${params ? `?${params}` : ''}`),
  getEmployeeMe: () => request<any>('/employees/me'),
  getOnboarding: (employeeId: string) => request<any>(`/onboarding/employee/${employeeId}`),
  initializeOnboarding: (employeeId: string) =>
    request<any>(`/onboarding/employee/${employeeId}/initialize`, { method: 'POST' }),
  toggleOnboardingTask: (taskId: string) =>
    request<any>(`/onboarding/task/${taskId}/toggle`, { method: 'PATCH' }),

  // Leaves & Attendance
  getMyLeaves: () => request<any>('/leaves/my-leaves'),
  applyLeave: (data: any) => request<any>('/leaves/apply', { method: 'POST', body: JSON.stringify(data) }),
  getAllLeaves: (status?: string) => request<any[]>(`/leaves${status ? `?status=${status}` : ''}`),
  reviewLeave: (id: string, status: string, rejectionReason?: string) =>
    request<any>(`/leaves/${id}/review`, { method: 'PATCH', body: JSON.stringify({ status, rejectionReason }) }),
  checkInAttendance: () => request<any>('/attendance/check-in', { method: 'POST' }),
  checkOutAttendance: () => request<any>('/attendance/check-out', { method: 'POST' }),
  getTodayAttendance: () => request<any>('/attendance/today'),
  getMonthlyAttendance: (employeeId: string, month: number, year: number) =>
    request<any>(`/attendance/monthly/${employeeId}?month=${month}&year=${year}`),
  getAllAttendance: (date?: string) => request<any[]>(`/attendance${date ? `?date=${date}` : ''}`),

  // Reports, Settings & Compliance
  getReportsSummary: () => request<any>('/reports/summary'),
  getCompanySettings: () => request<any>('/settings/company'),
  updateCompanySettings: (data: any) =>
    request<any>('/settings/company', { method: 'PATCH', body: JSON.stringify(data) }),
  getDepartments: () => request<any[]>('/settings/departments'),
  createDepartment: (data: any) =>
    request<any>('/settings/departments', { method: 'POST', body: JSON.stringify(data) }),
  getAuditLogs: (entityType?: string) =>
    request<any[]>(`/compliance/audit-logs${entityType ? `?entityType=${entityType}` : ''}`),
  getRetentionPolicies: () => request<any>('/compliance/retention-policies'),
  requestDataExport: () => request<any>('/compliance/export', { method: 'POST' }),
  requestDataDeletion: (reason?: string) =>
    request<any>('/compliance/request-deletion', { method: 'POST', body: JSON.stringify({ reason }) }),
};
