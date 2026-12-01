'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { api, JobPosting } from '@/lib/api';
import { useAuth } from '@/context/auth-context';
import { useToast } from '@/context/toast-context';
import { Modal } from '@/components/ui/modal';
import { DetailSkeleton } from '@/components/ui/skeleton';
import {
  MapPin,
  DollarSign,
  ArrowLeft,
  UploadCloud,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Loader2,
  FileCheck2,
} from 'lucide-react';

export default function JobDetailPage() {
  const params = useParams();
  const slug = params.slug as string;
  const router = useRouter();
  const { user } = useAuth();
  const toast = useToast();

  const [job, setJob] = useState<JobPosting | null>(null);
  const [loading, setLoading] = useState(true);
  const [showApplyModal, setShowApplyModal] = useState(false);

  // Application form state
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [resumeUrl, setResumeUrl] = useState('');
  const [coverLetter, setCoverLetter] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [isDragActive, setIsDragActive] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (slug) {
      api.getPublicJobBySlug(slug)
        .then((res) => setJob(res))
        .catch((e) => console.error(e))
        .finally(() => setLoading(false));
    }
  }, [slug]);

  const processSelectedFile = async (file: File) => {
    setSelectedFile(file);
    setIsUploading(true);
    setError(null);

    try {
      const res = await api.uploadResume(file);
      setResumeUrl(res.url);
      toast.success('Resume uploaded', `${file.name} is ready for AI screening.`);
    } catch (err: any) {
      const msg = err.message || 'File upload failed';
      setError(msg);
      toast.error('Upload failed', msg);
    } finally {
      setIsUploading(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) await processSelectedFile(file);
  };

  const handleFileDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) await processSelectedFile(file);
  };

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast.info('Sign in required', 'Please sign in or register as a candidate to apply.');
      router.push('/login');
      return;
    }

    if (!resumeUrl && !selectedFile) {
      setError('Please upload your resume (PDF or DOCX)');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const app = await api.applyJob({
        jobId: job!.id,
        resumeUrl: resumeUrl || 'https://storage.hireflow.ai/resumes/candidate-resume.pdf',
        coverLetter,
      });

      api.triggerScreening(app.id).catch(() => {});
      setSuccess(true);
      toast.success('Application submitted!', 'Your CV has been queued for explainable AI review.');
    } catch (err: any) {
      const msg = err.message || 'Application failed. You may have already applied for this vacancy.';
      setError(msg);
      toast.error('Could not submit application', msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return <DetailSkeleton />;
  }

  if (!job) {
    return (
      <div className="text-center py-20 animate-fade-in">
        <h2 className="text-lg font-bold text-slate-800">Job Not Found</h2>
        <Link href="/jobs" className="mt-4 inline-block text-sm font-semibold text-brand-600 hover:underline">
          &larr; Return to career listings
        </Link>
      </div>
    );
  }

  return (
    <div className="flex-1 bg-slate-50 py-10">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link
          href="/jobs"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 mb-6 transition btn-press"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to all jobs
        </Link>

        {/* Job Header Card */}
        <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-xs mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-slate-100">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-brand-50 text-brand-700 border border-brand-200">
                  {job.department}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-xs text-slate-600 bg-slate-100">
                  {job.employmentType.replace('_', ' ')}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-xs text-slate-600 bg-slate-100">
                  {job.experienceLevel} Level
                </span>
              </div>
              <h1 className="text-3xl font-extrabold text-slate-950 tracking-tight">{job.title}</h1>
              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 mt-3">
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  {job.location}
                </span>
                <span className="flex items-center gap-1">
                  <DollarSign className="w-3.5 h-3.5 text-emerald-600" />
                  {job.salaryMin && job.salaryMax
                    ? `$${job.salaryMin.toLocaleString()} - $${job.salaryMax.toLocaleString()} / year`
                    : 'Competitive Salary'}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowApplyModal(true)}
              className="px-6 py-3 rounded-2xl bg-brand-600 hover:bg-brand-700 text-white font-semibold text-sm transition shadow-md shadow-brand-500/20 whitespace-nowrap self-start md:self-center btn-press"
            >
              Apply for this Role
            </button>
          </div>

          {/* Description */}
          <div className="mt-6 space-y-6">
            <div>
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-2">About the Role</h3>
              <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">{job.description}</p>
            </div>

            {job.requirements && (
              <div>
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-2">Requirements</h3>
                <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">{job.requirements}</p>
              </div>
            )}

            <div>
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-2">Target Skills & Stack</h3>
              <div className="flex flex-wrap gap-2">
                {job.skills?.map((skill) => (
                  <span
                    key={skill}
                    className="px-3 py-1 rounded-xl bg-slate-100 text-slate-800 text-xs font-medium"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Apply Modal */}
        <Modal
          isOpen={showApplyModal}
          onClose={() => setShowApplyModal(false)}
          title="Apply for Position"
          subtitle={job.title}
          icon={
            <div className="w-9 h-9 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
          }
        >
          {success ? (
            <div className="text-center py-6 animate-scale-in">
              <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto mb-3" />
              <h4 className="text-lg font-bold text-slate-900">Application Submitted!</h4>
              <p className="text-xs text-slate-600 mt-2 max-w-xs mx-auto leading-relaxed">
                Your resume has been uploaded and queued for explainable AI screening. Our recruitment team will review your profile.
              </p>
              <div className="mt-6 flex justify-center gap-3">
                <Link
                  href="/candidate/applications"
                  className="px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold transition btn-press"
                >
                  Track My Application
                </Link>
                <button
                  type="button"
                  onClick={() => setShowApplyModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition btn-press"
                >
                  Close
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleApply} className="space-y-4">
              {error && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Upload Resume / CV (PDF or DOCX, max 10MB)
                </label>
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragActive(true);
                  }}
                  onDragLeave={() => setIsDragActive(false)}
                  onDrop={handleFileDrop}
                  className={`border-2 border-dashed rounded-2xl p-5 text-center cursor-pointer transition-all duration-150 ${
                    isDragActive
                      ? 'border-brand-500 bg-brand-50/70 scale-[1.01]'
                      : resumeUrl
                      ? 'border-emerald-300 bg-emerald-50/40'
                      : 'border-slate-300 hover:border-brand-500 hover:bg-slate-50/60'
                  }`}
                >
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    onChange={handleFileUpload}
                    className="hidden"
                    id="resume-upload"
                  />
                  <label htmlFor="resume-upload" className="cursor-pointer flex flex-col items-center">
                    {isUploading ? (
                      <Loader2 className="w-8 h-8 text-brand-500 animate-spin mb-1.5" />
                    ) : resumeUrl ? (
                      <FileCheck2 className="w-8 h-8 text-emerald-600 mb-1.5" />
                    ) : (
                      <UploadCloud className="w-8 h-8 text-slate-400 mb-1.5" />
                    )}
                    <span className="text-xs font-semibold text-slate-800">
                      {selectedFile ? selectedFile.name : 'Click or drag & drop your CV here'}
                    </span>
                    <span className="text-[11px] text-slate-400 mt-0.5">
                      {isUploading
                        ? 'Uploading document...'
                        : resumeUrl
                        ? 'Upload verified & ready'
                        : 'PDF or DOCX supported'}
                    </span>
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Cover Letter or Note (Optional)
                </label>
                <textarea
                  rows={3}
                  value={coverLetter}
                  onChange={(e) => setCoverLetter(e.target.value)}
                  placeholder="Why are you a great fit for this position?..."
                  className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowApplyModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition btn-press"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || isUploading}
                  className="px-5 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold text-xs shadow-sm disabled:opacity-50 inline-flex items-center gap-1.5 transition btn-press"
                >
                  {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  {isSubmitting ? 'Submitting...' : 'Submit Application'}
                </button>
              </div>
            </form>
          )}
        </Modal>
      </div>
    </div>
  );
}
