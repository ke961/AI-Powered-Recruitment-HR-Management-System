export const PIPELINE_STAGES = [
  { id: 'APPLIED', label: 'Applied', dot: 'bg-slate-400', color: 'border-slate-800 bg-[#0d121f]/90', headerBg: 'bg-slate-800 text-slate-200' },
  { id: 'SCREENING', label: 'Screening', dot: 'bg-sky-400', color: 'border-sky-500/30 bg-sky-950/20', headerBg: 'bg-sky-500/20 text-sky-300 border border-sky-500/30' },
  { id: 'SHORTLISTED', label: 'Shortlisted', dot: 'bg-brand-400', color: 'border-brand-500/35 bg-brand-950/20', headerBg: 'bg-brand-500/20 text-brand-300 border border-brand-500/35' },
  { id: 'INTERVIEW', label: 'Interview', dot: 'bg-fuchsia-400', color: 'border-fuchsia-500/30 bg-fuchsia-950/20', headerBg: 'bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-500/30' },
  { id: 'OFFER', label: 'Offer', dot: 'bg-amber-400', color: 'border-amber-500/30 bg-amber-950/15', headerBg: 'bg-amber-500/20 text-amber-300 border border-amber-500/30' },
  { id: 'HIRED', label: 'Hired', dot: 'bg-emerald-400', color: 'border-emerald-500/30 bg-emerald-950/20', headerBg: 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' },
  { id: 'REJECTED', label: 'Rejected', dot: 'bg-rose-400', color: 'border-rose-500/30 bg-rose-950/15', headerBg: 'bg-rose-500/20 text-rose-300 border border-rose-500/30' },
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
