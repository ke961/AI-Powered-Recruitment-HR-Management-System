export const PIPELINE_STAGES = [
  { id: 'APPLIED', label: 'Applied', dot: 'bg-slate-400', color: 'border-slate-200 bg-slate-50/70', headerBg: 'bg-slate-200/70 text-slate-700' },
  { id: 'SCREENING', label: 'Screening', dot: 'bg-blue-500', color: 'border-blue-200/80 bg-blue-50/20', headerBg: 'bg-blue-100 text-blue-700' },
  { id: 'SHORTLISTED', label: 'Shortlisted', dot: 'bg-indigo-500', color: 'border-indigo-200/80 bg-indigo-50/20', headerBg: 'bg-indigo-100 text-indigo-700' },
  { id: 'INTERVIEW', label: 'Interview', dot: 'bg-purple-500', color: 'border-purple-200/80 bg-purple-50/20', headerBg: 'bg-purple-100 text-purple-700' },
  { id: 'OFFER', label: 'Offer', dot: 'bg-amber-500', color: 'border-amber-200/80 bg-amber-50/20', headerBg: 'bg-amber-100 text-amber-800' },
  { id: 'HIRED', label: 'Hired', dot: 'bg-emerald-500', color: 'border-emerald-200/80 bg-emerald-50/20', headerBg: 'bg-emerald-100 text-emerald-800' },
  { id: 'REJECTED', label: 'Rejected', dot: 'bg-rose-500', color: 'border-rose-200/80 bg-rose-50/20', headerBg: 'bg-rose-100 text-rose-800' },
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
