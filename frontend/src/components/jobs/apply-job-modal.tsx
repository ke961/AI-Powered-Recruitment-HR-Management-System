'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  CheckCircle2,
  FileCheck2,
  Loader2,
  Sparkles,
  UploadCloud,
} from 'lucide-react';
import { Modal } from '@/components/ui/modal';
import { api } from '@/lib/api';
import { useAuth } from '@/context/auth-context';
import { useToast } from '@/context/toast-context';
import type { JobPosting } from '@/types';

interface ApplyJobModalProps {
  isOpen: boolean;
  onClose: () => void;
  job: JobPosting;
}

export function ApplyJobModal({ isOpen, onClose, job }: ApplyJobModalProps) {
  const router = useRouter();
  const { user } = useAuth();
  const toast = useToast();

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [resumeUrl, setResumeUrl] = useState('');
  const [coverLetter, setCoverLetter] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [isDragActive, setIsDragActive] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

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
        jobId: job.id,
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

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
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
              onClick={onClose}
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
              onDrop={async (e) => {
                e.preventDefault();
                setIsDragActive(false);
                const file = e.dataTransfer.files?.[0];
                if (file) await processSelectedFile(file);
              }}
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
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (file) await processSelectedFile(file);
                }}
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
              onClick={onClose}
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
  );
}
