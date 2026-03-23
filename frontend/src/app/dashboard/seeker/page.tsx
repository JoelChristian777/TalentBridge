'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FileText, Briefcase, TrendingUp, Clock, ArrowRight } from 'lucide-react';
import { useAuthStore } from '@/context/auth.store';
import { useMySeekerApplications } from '@/hooks/useApplications';
import { usePublicJobs } from '@/hooks/useJobs';
import { StatCard, Card, Button, EmptyState } from '@/components/ui';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { JobCard } from '@/components/shared/JobCard';
import { formatDate } from '@/lib/utils';

export default function SeekerOverviewPage() {
  const { user } = useAuthStore();
  const router = useRouter();
  const { data: appsData } = useMySeekerApplications({ limit: 5 } as any);
  const { data: jobsData } = usePublicJobs({ limit: 3 });

  const apps = appsData?.data || [];
  const statusCounts = apps.reduce((acc: Record<string, number>, a) => {
    acc[a.status] = (acc[a.status] || 0) + 1;
    return acc;
  }, {});

  const profileComplete = (() => {
    if (!user?.seekerProfile) return 20;
    let score = 20;
    if (user.seekerProfile.headline) score += 15;
    if (user.seekerProfile.bio) score += 15;
    if (user.seekerProfile.skills?.length) score += 15;
    if (user.seekerProfile.resumeFile) score += 20;
    if (user.phone) score += 10;
    if (user.seekerProfile.location) score += 5;
    return Math.min(score, 100);
  })();

  return (
    <div className="max-w-5xl animate-fade-in">
      {/* Greeting */}
      <div className="mb-8">
        <p className="text-sm text-gray-500 mb-1">Good to see you 👋</p>
        <h1 className="text-3xl font-bold">
          Welcome back, <span className="text-amber-400">{user?.firstName}</span>
        </h1>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          label="Total Applied"
          value={appsData?.pagination?.total || 0}
          icon={<FileText className="w-4 h-4" />}
        />
        <StatCard
          label="Under Review"
          value={statusCounts['under-review'] || 0}
          color="text-blue-400"
          icon={<Clock className="w-4 h-4" />}
        />
        <StatCard
          label="Interviews"
          value={statusCounts['interview'] || 0}
          color="text-purple-400"
          icon={<TrendingUp className="w-4 h-4" />}
        />
        <StatCard
          label="Offers"
          value={statusCounts['offered'] || 0}
          color="text-emerald-400"
          icon={<Briefcase className="w-4 h-4" />}
        />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Recent applications */}
        <div className="lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-gray-100">Recent Applications</h2>
            <Link href="/dashboard/seeker/applications" className="text-xs text-amber-400 hover:text-amber-300 flex items-center gap-1">
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          {apps.length > 0 ? (
            <Card>
              <div className="divide-y divide-[#2a3045]">
                {apps.slice(0, 5).map(app => {
                  const job = typeof app.job === 'object' ? app.job : null;
                  return (
                    <div key={app._id} className="flex items-center justify-between p-4">
                      <div className="min-w-0 mr-4">
                        <p className="font-medium text-gray-200 text-sm truncate">{job?.title || 'Position'}</p>
                        <p className="text-xs text-gray-500 mt-0.5">{job?.companySnapshot?.name} · {formatDate(app.createdAt)}</p>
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
                icon="📨"
                title="No applications yet"
                description="Start browsing jobs and apply."
                action={<Button onClick={() => router.push('/jobs')}>Browse Jobs</Button>}
              />
            </Card>
          )}
        </div>

        {/* Profile completeness */}
        <div>
          <h2 className="font-bold text-gray-100 mb-4">Profile Strength</h2>
          <Card className="p-5 mb-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-gray-400">Completeness</span>
              <span className="text-sm font-bold text-amber-400">{profileComplete}%</span>
            </div>
            <div className="w-full bg-[#2a3045] rounded-full h-2 mb-4">
              <div
                className="bg-gradient-to-r from-amber-400 to-orange-400 h-2 rounded-full transition-all duration-700"
                style={{ width: `${profileComplete}%` }}
              />
            </div>
            <div className="space-y-2 text-xs text-gray-500">
              {[
                { label: 'Basic info', done: !!(user?.firstName && user?.email) },
                { label: 'Headline', done: !!user?.seekerProfile?.headline },
                { label: 'Skills', done: !!(user?.seekerProfile?.skills?.length) },
                { label: 'Resume uploaded', done: !!user?.seekerProfile?.resumeFile },
                { label: 'Bio', done: !!user?.seekerProfile?.bio },
              ].map(item => (
                <div key={item.label} className="flex items-center gap-2">
                  <span className={item.done ? 'text-emerald-400' : 'text-gray-600'}>
                    {item.done ? '✓' : '○'}
                  </span>
                  <span className={item.done ? 'text-gray-400 line-through' : ''}>{item.label}</span>
                </div>
              ))}
            </div>
            {profileComplete < 100 && (
              <Link href="/dashboard/seeker/profile">
                <Button variant="secondary" size="sm" className="w-full mt-4">Complete Profile</Button>
              </Link>
            )}
          </Card>

          {/* Suggested jobs */}
          <h2 className="font-bold text-gray-100 mb-4">Suggested Jobs</h2>
          <div className="space-y-3">
            {jobsData?.data?.slice(0, 3).map(job => (
              <div
                key={job._id}
                onClick={() => router.push(`/jobs/${job._id}`)}
                className="flex items-center gap-3 p-3 bg-[#161922] border border-[#2a3045] rounded-xl hover:border-amber-400/30 cursor-pointer transition-all"
              >
                <div className="w-9 h-9 rounded-lg bg-[#1e2330] flex items-center justify-center text-base flex-shrink-0">🏢</div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-gray-200 truncate">{job.title}</p>
                  <p className="text-xs text-gray-500 truncate">{job.companySnapshot?.name}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
