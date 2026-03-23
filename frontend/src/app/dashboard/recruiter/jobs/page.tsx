'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { PlusCircle, Edit2, Trash2, Eye, Users, MoreVertical } from 'lucide-react';
import { useMyJobs, useDeleteJob, useUpdateJobStatus } from '@/hooks/useJobs';
import { Button, Card, Select, EmptyState, Spinner, Badge } from '@/components/ui';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { formatDate, formatSalary } from '@/lib/utils';
import { Job } from '@/types';

const STATUS_OPTIONS = [
  { value: '', label: 'All Statuses' },
  { value: 'active', label: 'Active' },
  { value: 'draft', label: 'Draft' },
  { value: 'paused', label: 'Paused' },
  { value: 'closed', label: 'Closed' },
];

export default function RecruiterJobsPage() {
  const router = useRouter();
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const { data, isLoading } = useMyJobs({ page, status: statusFilter || undefined });
  const deleteJob = useDeleteJob();
  const updateStatus = useUpdateJobStatus();

  const jobs = data?.data || [];

  const handleDelete = async (job: Job) => {
    if (!confirm(`Delete "${job.title}"? This will also remove all applications.`)) return;
    deleteJob.mutate(job._id);
  };

  const handleStatusChange = (job: Job, status: string) => {
    updateStatus.mutate({ id: job._id, status });
  };

  return (
    <div className="max-w-4xl animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Job <span className="text-amber-400">Listings</span></h1>
          <p className="text-sm text-gray-500 mt-1">{data?.pagination?.total || 0} total listings</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-40">
            <Select options={STATUS_OPTIONS} value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }} />
          </div>
          <Button onClick={() => router.push('/dashboard/recruiter/jobs/new')} className="gap-2">
            <PlusCircle className="w-4 h-4" /> Post Job
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20"><Spinner className="w-8 h-8" /></div>
      ) : jobs.length === 0 ? (
        <Card className="p-8">
          <EmptyState
            icon="📋"
            title="No listings found"
            description={statusFilter ? 'No jobs match this filter.' : 'Post your first job to get started.'}
            action={<Button onClick={() => router.push('/dashboard/recruiter/jobs/new')}>Post a Job</Button>}
          />
        </Card>
      ) : (
        <div className="space-y-3">
          {jobs.map(job => (
            <Card key={job._id} className="p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 flex-wrap mb-1">
                    <h3 className="font-semibold text-gray-100">{job.title}</h3>
                    <StatusBadge status={job.status} />
                  </div>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-500 mt-1">
                    <span>{(job as { locationString?: string }).locationString ?? (job.location?.remote ? 'Remote' : [job.location?.city, job.location?.state].filter(Boolean).join(', ') || '—')}</span>
                    <span className="capitalize">{job.jobType}</span>
                    <span className="text-emerald-400">{(job as { salaryRange?: string }).salaryRange ?? formatSalary(job.salary?.min, job.salary?.max, job.salary?.currency, job.salary?.period)}</span>
                    <span>Posted {formatDate(job.createdAt)}</span>
                  </div>
                  <div className="flex items-center gap-4 mt-3">
                    <span className="flex items-center gap-1.5 text-xs text-gray-400">
                      <Users className="w-3.5 h-3.5 text-gray-600" />
                      {job.applicationCount} applicants
                    </span>
                    <span className="flex items-center gap-1.5 text-xs text-gray-400">
                      <Eye className="w-3.5 h-3.5 text-gray-600" />
                      {job.viewCount} views
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-col gap-2 flex-shrink-0">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => router.push(`/dashboard/recruiter/jobs/${job._id}`)}
                    className="gap-1.5"
                  >
                    <Users className="w-3.5 h-3.5" /> Candidates
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => router.push(`/dashboard/recruiter/jobs/${job._id}/edit`)}
                    className="gap-1.5"
                  >
                    <Edit2 className="w-3.5 h-3.5" /> Edit
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => handleDelete(job)}
                    className="gap-1.5"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Delete
                  </Button>
                </div>
              </div>

              {/* Status switcher */}
              <div className="mt-4 pt-4 border-t border-[#2a3045] flex items-center gap-2">
                <span className="text-xs text-gray-600">Change status:</span>
                {(['active', 'paused', 'closed', 'draft'] as const).map(s => (
                  s !== job.status && (
                    <button
                      key={s}
                      onClick={() => handleStatusChange(job, s)}
                      className="text-xs px-2.5 py-1 rounded-lg border border-[#2a3045] text-gray-500 hover:border-amber-400/30 hover:text-amber-400 transition-all capitalize"
                    >
                      {s}
                    </button>
                  )
                ))}
              </div>
            </Card>
          ))}

          {(data?.pagination?.pages || 0) > 1 && (
            <div className="flex justify-center gap-2 mt-6">
              <Button variant="secondary" size="sm" disabled={page === 1} onClick={() => setPage(p => p - 1)}>Previous</Button>
              <span className="text-sm text-gray-500 self-center">Page {page} of {data?.pagination?.pages}</span>
              <Button variant="secondary" size="sm" disabled={page === data?.pagination?.pages} onClick={() => setPage(p => p + 1)}>Next</Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
