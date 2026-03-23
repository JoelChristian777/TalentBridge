'use client';
import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Edit2, MapPin, Users, Eye, DollarSign, Star } from 'lucide-react';
import { useJob } from '@/hooks/useJobs';
import { useJobApplications, useUpdateAppStatus, useUpdateNotes } from '@/hooks/useApplications';
import { Button, Card, Select, EmptyState, Spinner, Avatar, Textarea } from '@/components/ui';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { formatDate, formatSalary } from '@/lib/utils';
import { Application } from '@/types';
import { getFileUrl } from '@/lib/api';
import toast from 'react-hot-toast';

const STATUS_OPTIONS = [
  { value: 'applied', label: 'Applied' },
  { value: 'under-review', label: 'Under Review' },
  { value: 'shortlisted', label: 'Shortlisted' },
  { value: 'interview', label: 'Interview' },
  { value: 'offered', label: 'Offered' },
  { value: 'hired', label: 'Hired' },
  { value: 'rejected', label: 'Rejected' },
];

export default function RecruiterJobDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data: job, isLoading: jobLoading } = useJob(id);
  const { data: appsData, isLoading: appsLoading } = useJobApplications(id);
  const updateStatus = useUpdateAppStatus();
  const updateNotes = useUpdateNotes();

  const [selectedApp, setSelectedApp] = useState<Application | null>(null);
  const [notes, setNotes] = useState('');
  const [rating, setRating] = useState(0);

  const apps = appsData?.data || [];

  const openApp = (app: Application) => {
    setSelectedApp(app);
    setNotes(app.recruiterNotes || '');
    setRating(app.rating || 0);
  };

  const saveNotes = async () => {
    if (!selectedApp) return;
    await updateNotes.mutateAsync({ id: selectedApp._id, recruiterNotes: notes, rating: rating || undefined });
    setSelectedApp(prev => prev ? { ...prev, recruiterNotes: notes, rating } : null);
  };

  if (jobLoading) return <div className="flex justify-center py-20"><Spinner className="w-8 h-8" /></div>;
  if (!job) return <div className="text-gray-400 py-20 text-center">Job not found.</div>;

  return (
    <div className="max-w-6xl animate-fade-in">
      <button onClick={() => router.back()} className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-300 mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to listings
      </button>

      {/* Job header */}
      <Card className="p-6 mb-6">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-2xl font-bold text-gray-100">{job.title}</h1>
              <StatusBadge status={job.status} />
            </div>
            <div className="flex items-center gap-4 text-sm text-gray-500">
              <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{(job as { locationString?: string }).locationString ?? (job.location?.remote ? 'Remote' : [job.location?.city, job.location?.state].filter(Boolean).join(', ') || '—')}</span>
              <span className="flex items-center gap-1"><DollarSign className="w-3.5 h-3.5" />{(job as { salaryRange?: string }).salaryRange ?? formatSalary(job.salary?.min, job.salary?.max, job.salary?.currency, job.salary?.period)}</span>
              <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5" />{job.applicationCount} applicants</span>
              <span className="flex items-center gap-1"><Eye className="w-3.5 h-3.5" />{job.viewCount} views</span>
            </div>
          </div>
          <Button
            variant="secondary"
            onClick={() => router.push(`/dashboard/recruiter/jobs/${id}/edit`)}
            className="gap-2"
          >
            <Edit2 className="w-4 h-4" /> Edit Job
          </Button>
        </div>
      </Card>

      <div className="grid lg:grid-cols-5 gap-6">
        {/* Candidates list */}
        <div className="lg:col-span-2">
          <h2 className="font-bold text-gray-100 mb-4">
            Candidates <span className="text-gray-500 font-normal text-sm">({apps.length})</span>
          </h2>
          {appsLoading ? (
            <div className="flex justify-center py-10"><Spinner className="w-6 h-6" /></div>
          ) : apps.length === 0 ? (
            <Card className="p-6">
              <EmptyState icon="👥" title="No applicants yet" description="Share your job listing to attract candidates." />
            </Card>
          ) : (
            <div className="space-y-2">
              {apps.map(app => {
                const seeker = typeof app.seeker === 'object' ? app.seeker : null;
                const name = seeker ? `${seeker.firstName} ${seeker.lastName}` : `${app.applicantSnapshot?.firstName} ${app.applicantSnapshot?.lastName}`;
                const isSelected = selectedApp?._id === app._id;
                return (
                  <div
                    key={app._id}
                    onClick={() => openApp(app)}
                    className={`p-4 rounded-xl border cursor-pointer transition-all ${
                      isSelected
                        ? 'border-amber-400/50 bg-amber-400/5'
                        : 'border-[#2a3045] bg-[#161922] hover:border-[#3a4060]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Avatar
                        name={name}
                        src={seeker?.profilePhoto ? getFileUrl(seeker.profilePhoto) : undefined}
                        size="sm"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-gray-200 text-sm truncate">{name}</p>
                        <p className="text-xs text-gray-500 truncate">{app.applicantSnapshot?.headline || seeker?.seekerProfile?.headline || 'No headline'}</p>
                      </div>
                      <StatusBadge status={app.status} />
                    </div>
                    <p className="text-xs text-gray-600 mt-2">{formatDate(app.createdAt)}</p>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Candidate detail */}
        <div className="lg:col-span-3">
          {selectedApp ? (
            <CandidateDetail
              app={selectedApp}
              notes={notes}
              setNotes={setNotes}
              rating={rating}
              setRating={setRating}
              onSaveNotes={saveNotes}
              onStatusChange={(status) => {
                updateStatus.mutate({ id: selectedApp._id, status });
                setSelectedApp(prev => prev ? { ...prev, status: status as any } : null);
              }}
              isSaving={updateNotes.isPending || updateStatus.isPending}
            />
          ) : (
            <Card className="p-8">
              <EmptyState icon="👈" title="Select a candidate" description="Click on a candidate to view their full application details." />
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

function CandidateDetail({
  app, notes, setNotes, rating, setRating,
  onSaveNotes, onStatusChange, isSaving,
}: {
  app: Application;
  notes: string; setNotes: (s: string) => void;
  rating: number; setRating: (n: number) => void;
  onSaveNotes: () => void;
  onStatusChange: (s: string) => void;
  isSaving: boolean;
}) {
  const seeker = typeof app.seeker === 'object' ? app.seeker : null;
  const name = seeker ? `${seeker.firstName} ${seeker.lastName}` : `${app.applicantSnapshot?.firstName} ${app.applicantSnapshot?.lastName}`;
  const sp = seeker?.seekerProfile;
  const snap = app.applicantSnapshot;

  return (
    <div className="space-y-4">
      {/* Header */}
      <Card className="p-5">
        <div className="flex items-start gap-4">
          <Avatar name={name} src={seeker?.profilePhoto ? getFileUrl(seeker.profilePhoto) : undefined} size="lg" />
          <div className="flex-1 min-w-0">
            <h3 className="text-lg font-bold text-gray-100">{name}</h3>
            <p className="text-sm text-amber-400">{snap?.headline || sp?.headline || 'No headline'}</p>
            <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 text-xs text-gray-500">
              {(snap?.email || seeker?.email) && <span>✉ {snap?.email || seeker?.email}</span>}
              {(snap?.phone || seeker?.phone) && <span>📞 {snap?.phone || seeker?.phone}</span>}
              {snap?.location && <span>📍 {snap.location}</span>}
            </div>
            <div className="flex gap-3 mt-2">
              {snap?.linkedinUrl && <a href={snap.linkedinUrl} target="_blank" className="text-xs text-blue-400 hover:underline">LinkedIn</a>}
              {snap?.portfolioUrl && <a href={snap.portfolioUrl} target="_blank" className="text-xs text-amber-400 hover:underline">Portfolio</a>}
            </div>
          </div>
          <StatusBadge status={app.status} />
        </div>

        {/* Skills */}
        {(snap?.skills?.length || sp?.skills?.length) && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {(snap?.skills || sp?.skills || []).map(s => (
              <span key={s} className="px-2.5 py-1 bg-[#1e2330] border border-[#2a3045] rounded-lg text-xs text-gray-400">{s}</span>
            ))}
          </div>
        )}
      </Card>

      {/* Cover letter */}
      {app.coverLetter && (
        <Card className="p-5">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-3">Cover Letter</h4>
          <p className="text-sm text-gray-400 leading-relaxed whitespace-pre-wrap">{app.coverLetter}</p>
        </Card>
      )}

      {/* Resume */}
      {app.resumeFile && (
        <Card className="p-5">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-3">Resume</h4>
          <a
            href={`${process.env.NEXT_PUBLIC_API_URL}/users/resume/${app.resumeFile.filename}`}
            target="_blank"
            className="flex items-center gap-2 text-sm text-amber-400 hover:underline"
          >
            📄 {app.resumeFile.originalName}
          </a>
        </Card>
      )}

      {/* Status update */}
      <Card className="p-5">
        <h4 className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-3">Update Status</h4>
        <div className="flex flex-wrap gap-2">
          {STATUS_OPTIONS.map(s => (
            <button
              key={s.value}
              onClick={() => onStatusChange(s.value)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                app.status === s.value
                  ? 'border-amber-400/50 bg-amber-400/10 text-amber-400'
                  : 'border-[#2a3045] text-gray-500 hover:border-amber-400/30 hover:text-amber-400'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </Card>

      {/* Notes & Rating */}
      <Card className="p-5">
        <h4 className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-3">Your Notes</h4>
        <div className="flex gap-1 mb-3">
          {[1, 2, 3, 4, 5].map(n => (
            <button key={n} onClick={() => setRating(n)} className="transition-all">
              <Star className={`w-5 h-5 ${n <= rating ? 'fill-amber-400 text-amber-400' : 'text-gray-600'}`} />
            </button>
          ))}
        </div>
        <Textarea
          value={notes}
          onChange={e => setNotes(e.target.value)}
          placeholder="Add private notes about this candidate…"
          className="min-h-[100px]"
        />
        <Button
          className="mt-3"
          size="sm"
          loading={isSaving}
          onClick={onSaveNotes}
        >
          Save Notes
        </Button>
      </Card>

      {/* Status History */}
      {app.statusHistory?.length > 0 && (
        <Card className="p-5">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-3">Activity Timeline</h4>
          <div className="space-y-2">
            {[...app.statusHistory].reverse().map((h, i) => (
              <div key={i} className="flex items-start gap-3 text-xs">
                <StatusBadge status={h.status} className="flex-shrink-0" />
                <div>
                  {h.note && <p className="text-gray-400">{h.note}</p>}
                  <p className="text-gray-600">{formatDate(h.changedAt)}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
