'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useRecruiterApplications, useUpdateAppStatus } from '@/hooks/useApplications';
import { useMyJobs } from '@/hooks/useJobs';
import { Button, Card, Select, EmptyState, Spinner, Avatar } from '@/components/ui';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { formatDate } from '@/lib/utils';
import { getFileUrl } from '@/lib/api';

const STATUS_OPTIONS = [
  { value: '', label: 'All Statuses' },
  { value: 'applied', label: 'Applied' },
  { value: 'under-review', label: 'Under Review' },
  { value: 'shortlisted', label: 'Shortlisted' },
  { value: 'interview', label: 'Interview' },
  { value: 'offered', label: 'Offered' },
  { value: 'hired', label: 'Hired' },
  { value: 'rejected', label: 'Rejected' },
];

const NEXT_STATUS: Record<string, string> = {
  applied: 'under-review',
  'under-review': 'shortlisted',
  shortlisted: 'interview',
  interview: 'offered',
  offered: 'hired',
};

export default function RecruiterAllApplicationsPage() {
  const router = useRouter();
  const [statusFilter, setStatusFilter] = useState('');
  const [jobFilter, setJobFilter] = useState('');
  const [page, setPage] = useState(1);
  const updateStatus = useUpdateAppStatus();

  const { data, isLoading } = useRecruiterApplications({
    page,
    status: statusFilter || undefined,
    jobId: jobFilter || undefined,
  });
  const { data: jobsData } = useMyJobs({});

  const apps = data?.data || [];
  const jobOptions = [
    { value: '', label: 'All Jobs' },
    ...(jobsData?.data || []).map(j => ({ value: j._id, label: j.title })),
  ];

  return (
    <div className="max-w-4xl animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">All <span className="text-amber-400">Candidates</span></h1>
          <p className="text-sm text-gray-500 mt-1">{data?.pagination?.total || 0} total applications</p>
        </div>
        <div className="flex gap-3">
          <div className="w-44">
            <Select options={jobOptions} value={jobFilter} onChange={e => { setJobFilter(e.target.value); setPage(1); }} />
          </div>
          <div className="w-44">
            <Select options={STATUS_OPTIONS} value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }} />
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20"><Spinner className="w-8 h-8" /></div>
      ) : apps.length === 0 ? (
        <Card className="p-8">
          <EmptyState icon="👥" title="No candidates found" description="Applications will appear here once candidates apply to your jobs." />
        </Card>
      ) : (
        <div className="space-y-3">
          {apps.map(app => {
            const seeker = typeof app.seeker === 'object' ? app.seeker : null;
            const job = typeof app.job === 'object' ? app.job : null;
            const name = seeker ? `${seeker.firstName} ${seeker.lastName}` : `${app.applicantSnapshot?.firstName} ${app.applicantSnapshot?.lastName}`;
            const nextStatus = NEXT_STATUS[app.status];

            return (
              <Card key={app._id} className="p-5">
                <div className="flex items-start gap-4">
                  <Avatar
                    name={name}
                    src={seeker?.profilePhoto ? getFileUrl(seeker.profilePhoto) : undefined}
                    size="md"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-3 flex-wrap">
                      <div>
                        <p className="font-semibold text-gray-100">{name}</p>
                        <p className="text-xs text-amber-400 mt-0.5">{app.applicantSnapshot?.headline || 'No headline'}</p>
                        <p className="text-xs text-gray-500 mt-1">
                          Applied to: <span className="text-gray-400">{job?.title || 'Position'}</span> · {formatDate(app.createdAt)}
                        </p>
                      </div>
                      <StatusBadge status={app.status} />
                    </div>

                    {/* Skills */}
                    {app.applicantSnapshot?.skills?.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-3">
                        {app.applicantSnapshot.skills.slice(0, 4).map(s => (
                          <span key={s} className="px-2 py-0.5 bg-[#1e2330] border border-[#2a3045] rounded text-xs text-gray-500">{s}</span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Action row */}
                <div className="flex items-center gap-2 mt-4 pt-4 border-t border-[#2a3045]">
                  {job && (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => router.push(`/dashboard/recruiter/jobs/${typeof job === 'object' ? job._id : job}`)}
                    >
                      View Application
                    </Button>
                  )}
                  {nextStatus && (
                    <Button
                      size="sm"
                      variant="outline"
                      loading={updateStatus.isPending}
                      onClick={() => updateStatus.mutate({ id: app._id, status: nextStatus })}
                      className="capitalize"
                    >
                      Move to {nextStatus.replace('-', ' ')}
                    </Button>
                  )}
                  {!['rejected', 'hired', 'withdrawn'].includes(app.status) && (
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => updateStatus.mutate({ id: app._id, status: 'rejected' })}
                    >
                      Reject
                    </Button>
                  )}
                  {app.resumeFile && (
                    <a
                      href={`${process.env.NEXT_PUBLIC_API_URL}/users/resume/${app.resumeFile.filename}`}
                      target="_blank"
                      className="text-xs text-amber-400 hover:underline ml-auto"
                    >
                      📄 Resume
                    </a>
                  )}
                </div>
              </Card>
            );
          })}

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
