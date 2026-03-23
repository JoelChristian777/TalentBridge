'use client';
import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  MapPin, Clock, Users, TrendingUp, DollarSign,
  Briefcase, Globe, ArrowLeft, CheckCircle,
} from 'lucide-react';
import { Navbar } from '@/components/shared/Navbar';
import { Button, Badge, Card, Spinner, Avatar, Textarea } from '@/components/ui';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useJob } from '@/hooks/useJobs';
import { useApply, useMySeekerApplications } from '@/hooks/useApplications';
import { useAuthStore } from '@/context/auth.store';
import { formatDate, formatSalary } from '@/lib/utils';
import { Job } from '@/types';
import { getFileUrl } from '@/lib/api';
import toast from 'react-hot-toast';

export default function JobDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();
  const { data: job, isLoading } = useJob(id);
  const applyMutation = useApply();
  const { data: myApps } = useMySeekerApplications();

  const [showApplyForm, setShowApplyForm] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');
  const [resumeFile, setResumeFile] = useState<File | null>(null);

  const alreadyApplied = myApps?.data?.some(a =>
    typeof a.job === 'object' ? a.job._id === id : a.job === id
  );

  const handleApply = async () => {
    if (!isAuthenticated) { router.push('/auth/login'); return; }
    if (user?.role !== 'seeker') { toast.error('Only job seekers can apply.'); return; }

    const fd = new FormData();
    fd.append('coverLetter', coverLetter);
    if (resumeFile) fd.append('resume', resumeFile);

    await applyMutation.mutateAsync({ jobId: id, formData: fd });
    setShowApplyForm(false);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <div className="flex justify-center py-32">
          <Spinner className="w-8 h-8" />
        </div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 py-16 text-center">
          <p className="text-gray-400">Job not found or no longer available.</p>
          <Button variant="secondary" className="mt-4" onClick={() => router.push('/jobs')}>Browse Jobs</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        {/* Back */}
        <button onClick={() => router.back()} className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-300 mb-6 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to jobs
        </button>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Header card */}
            <Card className="p-6">
              <div className="flex items-start gap-4 mb-5">
                {job.companySnapshot?.logo ? (
                  <img src={getFileUrl(job.companySnapshot.logo)} alt={job.companySnapshot.name} className="w-16 h-16 rounded-xl border border-[#2a3045] object-cover" />
                ) : (
                  <div className="w-16 h-16 rounded-xl bg-[#1e2330] border border-[#2a3045] flex items-center justify-center text-3xl">🏢</div>
                )}
                <div className="flex-1">
                  <div className="flex items-start justify-between gap-3 flex-wrap">
                    <div>
                      <h1 className="text-2xl font-bold text-gray-100 leading-tight">{job.title}</h1>
                      <p className="text-gray-500 mt-1">
                        {job.companySnapshot?.name}
                        {job.companySnapshot?.website && (
                          <a href={job.companySnapshot.website} target="_blank" rel="noopener noreferrer" className="ml-2 text-amber-400 hover:underline text-xs inline-flex items-center gap-1">
                            <Globe className="w-3 h-3" /> Website
                          </a>
                        )}
                      </p>
                    </div>
                    <StatusBadge status={job.status} />
                  </div>
                  <div className="flex flex-wrap gap-2 mt-3">
                    <Badge className="bg-blue-500/10 text-blue-400 border-blue-500/20">{job.jobType}</Badge>
                    {job.location?.remote && <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20">Remote</Badge>}
                    {job.location?.hybrid && <Badge className="bg-teal-500/10 text-teal-400 border-teal-500/20">Hybrid</Badge>}
                    <Badge className="bg-[#1e2330] text-gray-400 border-[#2a3045]">{job.experienceLevel}</Badge>
                  </div>
                </div>
              </div>

              {/* Meta grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-4 border-y border-[#2a3045]">
                <div>
                  <p className="text-xs text-gray-600 mb-1 flex items-center gap-1"><MapPin className="w-3 h-3" /> Location</p>
                  <p className="text-sm font-medium text-gray-300">
                    {(job as Job & { locationString?: string }).locationString ??
                      (job.location?.remote ? 'Remote' : [job.location?.city, job.location?.state].filter(Boolean).join(', ') || 'TBD')}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-600 mb-1 flex items-center gap-1"><DollarSign className="w-3 h-3" /> Salary</p>
                  <p className="text-sm font-medium text-emerald-400">
                    {(job as Job & { salaryRange?: string }).salaryRange ??
                      (job.salary?.disclosed !== false
                        ? formatSalary(job.salary?.min, job.salary?.max, job.salary?.currency, job.salary?.period)
                        : 'Not disclosed')}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-600 mb-1 flex items-center gap-1"><Users className="w-3 h-3" /> Applicants</p>
                  <p className="text-sm font-medium text-gray-300">{job.applicationCount}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-600 mb-1 flex items-center gap-1"><Clock className="w-3 h-3" /> Posted</p>
                  <p className="text-sm font-medium text-gray-300">{formatDate(job.createdAt)}</p>
                </div>
              </div>
            </Card>

            {/* Description */}
            <Card className="p-6">
              <h2 className="text-base font-bold text-gray-100 mb-4">About the Role</h2>
              <p className="text-sm text-gray-400 leading-relaxed whitespace-pre-wrap">{job.description}</p>
            </Card>

            {/* Responsibilities */}
            {job.responsibilities?.length > 0 && (
              <Card className="p-6">
                <h2 className="text-base font-bold text-gray-100 mb-4">Responsibilities</h2>
                <ul className="space-y-2">
                  {job.responsibilities.map((r, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-sm text-gray-400">
                      <span className="text-amber-400 mt-0.5 flex-shrink-0">→</span>
                      {r}
                    </li>
                  ))}
                </ul>
              </Card>
            )}

            {/* Qualifications */}
            {job.qualifications?.length > 0 && (
              <Card className="p-6">
                <h2 className="text-base font-bold text-gray-100 mb-4">Qualifications</h2>
                <ul className="space-y-2">
                  {job.qualifications.map((q, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-sm text-gray-400">
                      <CheckCircle className="w-4 h-4 text-emerald-400 mt-0.5 flex-shrink-0" />
                      {q}
                    </li>
                  ))}
                </ul>
              </Card>
            )}

            {/* Nice to have */}
            {job.niceToHave?.length > 0 && (
              <Card className="p-6">
                <h2 className="text-base font-bold text-gray-100 mb-4">Nice to Have</h2>
                <ul className="space-y-2">
                  {job.niceToHave.map((n, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-sm text-gray-400">
                      <span className="text-purple-400 mt-0.5 flex-shrink-0">✦</span>
                      {n}
                    </li>
                  ))}
                </ul>
              </Card>
            )}

            {/* Skills */}
            {job.skills?.length > 0 && (
              <Card className="p-6">
                <h2 className="text-base font-bold text-gray-100 mb-4">Skills</h2>
                <div className="flex flex-wrap gap-2">
                  {job.skills.map(s => (
                    <Badge key={s} className="bg-[#1e2330] text-gray-300 border-[#2a3045]">{s}</Badge>
                  ))}
                </div>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            {/* Apply card */}
            <Card className="p-5 sticky top-20">
              <h3 className="font-bold text-gray-100 mb-1">Ready to apply?</h3>
              <p className="text-xs text-gray-500 mb-4">
                {job.applicationCount} people have applied to this role.
              </p>

              {alreadyApplied ? (
                <div className="flex items-center gap-2 text-emerald-400 text-sm font-medium py-3 px-4 bg-emerald-400/10 rounded-xl border border-emerald-400/20">
                  <CheckCircle className="w-4 h-4" />
                  Application Submitted
                </div>
              ) : job.status !== 'active' ? (
                <div className="text-sm text-gray-500 text-center py-2">This position is no longer accepting applications.</div>
              ) : (
                <>
                  {!showApplyForm ? (
                    <Button
                      className="w-full"
                      onClick={() => {
                        if (!isAuthenticated) { router.push('/auth/login'); return; }
                        if (user?.role !== 'seeker') { toast.error('Only job seekers can apply.'); return; }
                        setShowApplyForm(true);
                      }}
                    >
                      Apply Now
                    </Button>
                  ) : (
                    <div className="space-y-3">
                      <Textarea
                        label="Cover Letter (Optional)"
                        value={coverLetter}
                        onChange={e => setCoverLetter(e.target.value)}
                        placeholder="Why are you a great fit for this role?"
                        className="min-h-[120px]"
                      />
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-1.5">Resume</p>
                        <label className="flex items-center gap-2 border border-dashed border-[#2a3045] rounded-xl p-3 cursor-pointer hover:border-amber-400/40 transition-colors">
                          <input
                            type="file"
                            accept=".pdf,.doc,.docx"
                            className="hidden"
                            onChange={e => setResumeFile(e.target.files?.[0] || null)}
                          />
                          <span className="text-xs text-gray-500">
                            {resumeFile ? resumeFile.name : user?.seekerProfile?.resumeFile ? '✓ Using profile resume' : 'Upload resume (PDF/DOC)'}
                          </span>
                        </label>
                      </div>
                      <div className="flex gap-2">
                        <Button className="flex-1" loading={applyMutation.isPending} onClick={handleApply}>
                          Submit
                        </Button>
                        <Button variant="secondary" onClick={() => setShowApplyForm(false)}>Cancel</Button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </Card>

            {/* Company info */}
            <Card className="p-5">
              <h3 className="font-bold text-gray-100 mb-4 text-sm">About the Company</h3>
              <div className="space-y-2.5 text-sm">
                {job.companySnapshot?.industry && (
                  <div className="flex items-center gap-2 text-gray-400">
                    <Briefcase className="w-3.5 h-3.5 text-gray-600" />
                    {job.companySnapshot.industry}
                  </div>
                )}
                {job.companySnapshot?.size && (
                  <div className="flex items-center gap-2 text-gray-400">
                    <Users className="w-3.5 h-3.5 text-gray-600" />
                    {job.companySnapshot.size} employees
                  </div>
                )}
                {job.companySnapshot?.website && (
                  <a
                    href={job.companySnapshot.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-amber-400 hover:underline"
                  >
                    <Globe className="w-3.5 h-3.5" />
                    Visit website
                  </a>
                )}
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
