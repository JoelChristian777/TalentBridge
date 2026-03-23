'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Search, MapPin, ArrowRight, BriefcaseBusiness, Users, TrendingUp, Zap } from 'lucide-react';
import { Navbar } from '@/components/shared/Navbar';
import { Button } from '@/components/ui';
import { usePublicJobs, useCategoryCounts } from '@/hooks/useJobs';
import { JobCard } from '@/components/shared/JobCard';
import { useAuthStore } from '@/context/auth.store';

const CATEGORIES = [
  { label: 'Engineering',  icon: '⚙️' },
  { label: 'Design',       icon: '🎨' },
  { label: 'Marketing',    icon: '📣' },
  { label: 'Data Science', icon: '📊' },
  { label: 'Finance',      icon: '💹' },
  { label: 'Healthcare',   icon: '🏥' },
  { label: 'Education',    icon: '📚' },
  { label: 'Sales',        icon: '🤝' },
  { label: 'Operations',   icon: '📦' },
  { label: 'HR',           icon: '👥' },
];

export default function HomePage() {
  const router = useRouter();
  const { isAuthenticated, user } = useAuthStore();
  const [searchQ, setSearchQ] = useState('');
  const [searchLoc, setSearchLoc] = useState('');

  const { data: featuredData } = usePublicJobs({ limit: 6, sort: '-createdAt' });
  const { data: categoryCounts, isError: categoryCountsError } = useCategoryCounts();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQ) params.set('search', searchQ);
    if (searchLoc) params.set('location', searchLoc);
    router.push(`/jobs?${params}`);
  };

  return (
    <div className="min-h-screen">
      <Navbar />

      {/* ── HERO ── */}
      <section className="relative overflow-hidden">
        {/* Background glow */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-amber-400/5 rounded-full blur-3xl" />
          <div className="absolute top-32 right-1/4 w-64 h-64 bg-blue-500/5 rounded-full blur-3xl" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-20 pb-16 relative">
          {/* Eyebrow */}
          <div className="flex justify-center mb-8">
            <span className="inline-flex items-center gap-2 text-xs font-semibold text-amber-400 bg-amber-400/10 border border-amber-400/20 px-4 py-1.5 rounded-full font-mono tracking-wider uppercase">
              ◈ Your career, elevated
            </span>
          </div>

          {/* Headline */}
          <h1 className="text-center text-4xl sm:text-5xl lg:text-7xl font-bold tracking-tight leading-[1.08] mb-6">
            Find work that
            <br />
            <span className="text-amber-400 italic" style={{ fontStyle: 'italic' }}>moves you forward</span>
          </h1>
          <p className="text-center text-gray-400 text-lg max-w-xl mx-auto mb-10 leading-relaxed">
            Connect with top employers, discover roles that match your ambitions, and take the next step in your career.
          </p>

          {/* Search bar */}
          <form onSubmit={handleSearch} className="max-w-2xl mx-auto mb-6">
            <div className="flex gap-2 bg-[#161922] border border-[#2a3045] rounded-2xl p-2 shadow-2xl shadow-black/40">
              <div className="flex items-center gap-2 flex-1 px-3">
                <Search className="w-4 h-4 text-gray-500 flex-shrink-0" />
                <input
                  value={searchQ}
                  onChange={e => setSearchQ(e.target.value)}
                  placeholder="Job title, skill, or keyword…"
                  className="bg-transparent outline-none text-sm text-gray-100 placeholder-gray-600 w-full"
                />
              </div>
              <div className="w-px bg-[#2a3045]" />
              <div className="flex items-center gap-2 flex-1 px-3">
                <MapPin className="w-4 h-4 text-gray-500 flex-shrink-0" />
                <input
                  value={searchLoc}
                  onChange={e => setSearchLoc(e.target.value)}
                  placeholder="Location or Remote"
                  className="bg-transparent outline-none text-sm text-gray-100 placeholder-gray-600 w-full"
                />
              </div>
              <Button type="submit" size="md">Search Jobs</Button>
            </div>
          </form>

          {/* Quick links */}
          <div className="flex justify-center gap-2 flex-wrap text-xs text-gray-600">
            <span>Popular:</span>
            {['Remote', 'Full-time', 'Engineering', 'Design'].map(tag => (
              <button
                key={tag}
                onClick={() => router.push(`/jobs?search=${tag}`)}
                className="text-gray-500 hover:text-amber-400 transition-colors"
              >
                {tag}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ── CATEGORIES ── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="flex items-baseline justify-between mb-8">
          <h2 className="text-2xl font-bold">Browse by <span className="text-amber-400">Category</span></h2>
          <Link href="/jobs" className="text-sm text-amber-400 hover:text-amber-300 flex items-center gap-1">
            All jobs <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3">
          {CATEGORIES.map(cat => {
            const count = categoryCountsError ? 0 : (categoryCounts ? (categoryCounts[cat.label] ?? 0) : null);
            const countLabel = count === null ? '…' : `${count} job${count === 1 ? '' : 's'}`;
            return (
              <button
                key={cat.label}
                onClick={() => router.push(`/jobs?category=${encodeURIComponent(cat.label)}`)}
                className="flex items-center gap-3 p-4 bg-[#161922] border border-[#2a3045] rounded-xl hover:border-amber-400/30 hover:bg-amber-400/5 transition-all group text-left"
              >
                <span className="text-2xl">{cat.icon}</span>
                <div>
                  <p className="text-sm font-medium text-gray-300 group-hover:text-amber-400 transition-colors">{cat.label}</p>
                  <p className="text-xs text-gray-600">{countLabel}</p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* ── FEATURED JOBS ── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-16">
        <div className="flex items-baseline justify-between mb-8">
          <h2 className="text-2xl font-bold">Latest <span className="text-amber-400">Opportunities</span></h2>
          <Link href="/jobs" className="text-sm text-amber-400 hover:text-amber-300 flex items-center gap-1">
            View all <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        {featuredData?.data?.length ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {featuredData.data.map(job => (
              <JobCard
                key={job._id}
                job={job}
                onClick={() => router.push(`/jobs/${job._id}`)}
              />
            ))}
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-52 skeleton rounded-2xl" style={{ animationDelay: `${i * 0.1}s` }} />
            ))}
          </div>
        )}
      </section>

      {/* ── CTA ── */}
      {!isAuthenticated && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-20">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="bg-gradient-to-br from-amber-400/10 to-orange-400/5 border border-amber-400/20 rounded-2xl p-8">
              <p className="text-xs font-mono text-amber-400 mb-3 uppercase tracking-wider">For Job Seekers</p>
              <h3 className="text-xl font-bold text-gray-100 mb-2">Start your job search</h3>
              <p className="text-sm text-gray-500 mb-6">Create a profile, upload your resume, and apply to thousands of jobs in minutes.</p>
              <Link href="/auth/register">
                <Button>Create Account <ArrowRight className="w-4 h-4" /></Button>
              </Link>
            </div>
            <div className="bg-gradient-to-br from-blue-500/10 to-purple-500/5 border border-blue-500/20 rounded-2xl p-8">
              <p className="text-xs font-mono text-blue-400 mb-3 uppercase tracking-wider">For Employers</p>
              <h3 className="text-xl font-bold text-gray-100 mb-2">Find your next hire</h3>
              <p className="text-sm text-gray-500 mb-6">Post jobs, manage applications, and connect with qualified candidates fast.</p>
              <Link href="/auth/register">
                <Button variant="outline">Post a Job <ArrowRight className="w-4 h-4" /></Button>
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="border-t border-[#2a3045] py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-gray-600">© 2025 TalentBridge. All rights reserved.</p>
          <div className="flex gap-6 text-sm text-gray-600">
            <Link href="/jobs" className="hover:text-gray-400">Browse Jobs</Link>
            <Link href="/auth/register" className="hover:text-gray-400">Sign Up</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
