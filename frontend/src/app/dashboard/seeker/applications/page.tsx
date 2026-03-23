'use client';
import { useState } from 'react';
import { ExternalLink, Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useMySeekerApplications, useWithdraw } from '@/hooks/useApplications';
import { Button, Card, Select, EmptyState, Spinner } from '@/components/ui';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { formatDate, formatSalary } from '@/lib/utils';
import { Application } from '@/types';

const STATUS_FILTER = [
  { value: '', label: 'All Statuses' },
  { value: 'applied', label: 'Applied' },
  { value: 'under-review', label: 'Under Review' },
  { value: 'shortlisted', label: 'Shortlisted' },
  { value: 'interview', label: 'Interview' },
  { value: 'offered', label: 'Offered' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'withdrawn', label: 'Withdrawn' },
];

export default function SeekerApplicationsPage() {
  const router = useRouter();
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const withdraw = useWithdraw();

  const { data, isLoading } = useMySeekerApplications({
    page,
    status: statusFilter || undefined,
  } as any);

  const apps = data?.data || [];

  return (
    <div className="max-w-4xl animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">My <span className="text-amber-400">Applications</span></h1>
          <p className="text-sm text-gray-500 mt-1">{data?.pagination?.total || 0} total applications</p>
        </div>
        <div className="w-44">
          <Select
            options={STATUS_FILTER}
            value={statusFilter}
            onChange={e => { setStatusFilter(e.target.value); setPage(1); }}
          />
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20"><Spinner className="w-8 h-8" /></div>
      ) : apps.length === 0 ? (
        <Card className="p-8">
          <EmptyState
            icon="📨"
            title="No applications found"
            description={statusFilter ? 'No applications match this status filter.' : 'You haven\'t applied to any jobs yet.'}
            action={<Button onClick={() => router.push('/jobs')}>Browse Jobs</Button>}
          />
        </Card>
      ) : (
        <div className="space-y-3">
          {apps.map(app => {
            const job = typeof app.job === 'object' ? app.job : null;
            const canWithdraw = !['hired', 'rejected', 'withdrawn'].includes(app.status);
            return (
              <Card key={app._id} className="p-5">
                <div className="flex items-start justify-between gap-4">
                  {/* Company logo */}
                  <div className="w-12 h-12 rounded-xl bg-[#1e2330] border border-[#2a3045] flex items-center justify-center text-xl flex-shrink-0">🏢</div>

                  {/* Main info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 flex-wrap">
                      <div>
                        <h3 className="font-semibold text-gray-100">{job?.title || 'Position'}</h3>
                        <p className="text-sm text-gray-500 mt-0.5">
                          {job?.companySnapshot?.name}
                          {job && (
                            <span> · {(job as { locationString?: string }).locationString ?? (job.location?.remote ? 'Remote' : [job.location?.city, job.location?.state].filter(Boolean).join(', ') || '—')}</span>
                          )}
                        </p>
                      </div>
                      <StatusBadge status={app.status} />
                    </div>

                    {/* Salary & type */}
                    {job && (
                      <p className="text-xs text-emerald-400 font-medium mt-2">
                        {(job as { salaryRange?: string }).salaryRange ??
                          (job.salary?.disclosed !== false
                            ? formatSalary(job.salary?.min, job.salary?.max, job.salary?.currency, job.salary?.period)
                            : 'Salary not disclosed')}
                      </p>
                    )}

                    {/* Status timeline */}
                    <div className="mt-3 flex items-center gap-2 text-xs text-gray-600">
                      <span>Applied {formatDate(app.createdAt)}</span>
                      {app.statusHistory?.length > 1 && (
                        <>
                          <span>·</span>
                          <span>Last update: {formatDate(app.statusHistory[app.statusHistory.length - 1]?.changedAt)}</span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col gap-2 flex-shrink-0">
                    {job && (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => router.push(`/jobs/${typeof job === 'object' ? job._id : job}`)}
                        className="gap-1.5"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        View Job
                      </Button>
                    )}
                    {canWithdraw && (
                      <Button
                        variant="danger"
                        size="sm"
                        loading={withdraw.isPending}
                        onClick={() => {
                          if (confirm('Withdraw this application?')) withdraw.mutate(app._id);
                        }}
                        className="gap-1.5"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Withdraw
                      </Button>
                    )}
                  </div>
                </div>

                {/* Cover letter preview */}
                {app.coverLetter && (
                  <div className="mt-4 pt-4 border-t border-[#2a3045]">
                    <p className="text-xs text-gray-600 mb-1">Cover Letter</p>
                    <p className="text-xs text-gray-400 line-clamp-2">{app.coverLetter}</p>
                  </div>
                )}
              </Card>
            );
          })}

          {/* Pagination */}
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
