'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { PlusCircle, ArrowRight, Eye, Users, BriefcaseBusiness, TrendingUp } from 'lucide-react';
import { useAuthStore } from '@/context/auth.store';
import { useMyJobs } from '@/hooks/useJobs';
import { useRecruiterApplications } from '@/hooks/useApplications';
import { StatCard, Card, Button, EmptyState } from '@/components/ui';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { formatDate } from '@/lib/utils';

export default function RecruiterOverviewPage() {
  const { user } = useAuthStore();
  const router = useRouter();
  const { data: jobsData } = useMyJobs({ limit: 5 });
  const { data: appsData } = useRecruiterApplications({ limit: 5 });

  const jobs = jobsData?.data || [];
  const apps = appsData?.data || [];
  const activeJobs = jobs.filter(j => j.status === 'active').length;
  const totalApplicants = jobs.reduce((s, j) => s + j.applicationCount, 0);

  return (
    <div className="max-w-5xl animate-fade-in">
      {/* Greeting */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <p className="text-sm text-gray-500 mb-1">Recruiter Dashboard 👋</p>
          <h1 className="text-3xl font-bold">
            Welcome, <span className="text-amber-400">{user?.firstName}</span>
          </h1>
          {user?.recruiterProfile?.companyName && (
            <p className="text-gray-500 text-sm mt-1">{user.recruiterProfile.companyName}</p>
          )}
        </div>
        <Button onClick={() => router.push('/dashboard/recruiter/jobs/new')} className="gap-2">
          <PlusCircle className="w-4 h-4" /> Post a Job
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard label="Active Listings" value={activeJobs} icon={<BriefcaseBusiness className="w-4 h-4" />} />
        <StatCard label="Total Applicants" value={totalApplicants} color="text-blue-400" icon={<Users className="w-4 h-4" />} />
        <StatCard label="Total Listings" value={jobsData?.pagination?.total || 0} color="text-purple-400" icon={<TrendingUp className="w-4 h-4" />} />
        <StatCard label="New This Week" value={apps.filter(a => {
          const d = new Date(a.createdAt);
          return (Date.now() - d.getTime()) < 7 * 86400000;
        }).length} color="text-emerald-400" icon={<Eye className="w-4 h-4" />} />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent Jobs */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-gray-100">Your Job Listings</h2>
            <Link href="/dashboard/recruiter/jobs" className="text-xs text-amber-400 hover:text-amber-300 flex items-center gap-1">
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          {jobs.length > 0 ? (
            <Card>
              <div className="divide-y divide-[#2a3045]">
                {jobs.slice(0, 5).map(job => (
                  <div key={job._id}
                    className="flex items-center justify-between p-4 hover:bg-[#1e2330]/50 cursor-pointer transition-colors"
                    onClick={() => router.push(`/dashboard/recruiter/jobs/${job._id}`)}
                  >
                    <div className="min-w-0 mr-3">
                      <p className="font-medium text-gray-200 text-sm truncate">{job.title}</p>
                      <p className="text-xs text-gray-500 mt-0.5">{job.applicationCount} applicants · {formatDate(job.createdAt)}</p>
                    </div>
                    <StatusBadge status={job.status} />
                  </div>
                ))}
              </div>
            </Card>
          ) : (
            <Card className="p-6">
              <EmptyState
                icon="📋"
                title="No job listings yet"
                description="Post your first job to start receiving applications."
                action={<Button onClick={() => router.push('/dashboard/recruiter/jobs/new')}>Post a Job</Button>}
              />
            </Card>
          )}
        </div>

        {/* Recent Applications */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-gray-100">Recent Candidates</h2>
            <Link href="/dashboard/recruiter/applications" className="text-xs text-amber-400 hover:text-amber-300 flex items-center gap-1">
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          {apps.length > 0 ? (
            <Card>
              <div className="divide-y divide-[#2a3045]">
                {apps.slice(0, 5).map(app => {
                  const seeker = typeof app.seeker === 'object' ? app.seeker : null;
                  const job = typeof app.job === 'object' ? app.job : null;
                  return (
                    <div key={app._id} className="flex items-center justify-between p-4">
                      <div className="min-w-0 mr-3">
                        <p className="font-medium text-gray-200 text-sm">
                          {seeker ? `${seeker.firstName} ${seeker.lastName}` : app.applicantSnapshot?.firstName + ' ' + app.applicantSnapshot?.lastName}
                        </p>
                        <p className="text-xs text-gray-500 mt-0.5 truncate">{job?.title || 'Position'} · {formatDate(app.createdAt)}</p>
                      </div>
                      <StatusBadge status={app.status} />
                    </div>
                  );
                })}
              </div>
            </Card>
          ) : (
            <Card className="p-6">
              <EmptyState
                icon="👥"
                title="No candidates yet"
                description="Candidates will appear here once they apply to your jobs."
              />
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
