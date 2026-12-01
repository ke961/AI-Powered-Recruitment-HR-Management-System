export const PIPELINE_STAGES = [
  { id: 'APPLIED', label: 'Applied', color: 'border-slate-200 bg-slate-50', headerBg: 'bg-slate-100 text-slate-700' },
  { id: 'SCREENING', label: 'Screening', color: 'border-blue-200 bg-blue-50/20', headerBg: 'bg-blue-100 text-blue-700' },
  { id: 'SHORTLISTED', label: 'Shortlisted', color: 'border-indigo-200 bg-indigo-50/20', headerBg: 'bg-indigo-100 text-indigo-700' },
  { id: 'INTERVIEW', label: 'Interview', color: 'border-purple-200 bg-purple-50/20', headerBg: 'bg-purple-100 text-purple-700' },
  { id: 'OFFER', label: 'Offer', color: 'border-amber-200 bg-amber-50/20', headerBg: 'bg-amber-100 text-amber-700' },
  { id: 'HIRED', label: 'Hired 🎉', color: 'border-emerald-200 bg-emerald-50/20', headerBg: 'bg-emerald-100 text-emerald-800' },
  { id: 'REJECTED', label: 'Rejected', color: 'border-rose-200 bg-rose-50/20', headerBg: 'bg-rose-100 text-rose-800' },
] as const;

export const REJECTION_REASONS = [
  'Skills mismatch with role prerequisites',
  'Failed technical or coding assessment',
  'Compensation / salary expectations misaligned',
  'Candidate withdrew or accepted competing offer',
  'Insufficient domain or industry experience',
  'Communication or cultural misalignment',
  'Position filled or headcount frozen',
  'Other / Recruiter discretion',
] as const;

export const CANDIDATE_STEPPER_STAGES = [
  'APPLIED',
  'SCREENING',
  'SHORTLISTED',
  'INTERVIEW',
  'OFFER',
  'HIRED',
] as const;
