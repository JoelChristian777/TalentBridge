'use client';
import { Suspense, useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Search, SlidersHorizontal, X, MapPin } from 'lucide-react';
import { Navbar } from '@/components/shared/Navbar';
import { JobCard } from '@/components/shared/JobCard';
import { Button, Select, EmptyState, Spinner } from '@/components/ui';
import { usePublicJobs } from '@/hooks/useJobs';
import { JobFilters } from '@/types';
import { useAuthStore } from '@/context/auth.store';

const JOB_TYPES = [
  { value: '', label: 'All Types' },
  { value: 'full-time', label: 'Full-time' },
  { value: 'part-time', label: 'Part-time' },
  { value: 'contract', label: 'Contract' },
  { value: 'internship', label: 'Internship' },
  { value: 'freelance', label: 'Freelance' },
];

const EXP_LEVELS = [
  { value: '', label: 'All Levels' },
  { value: 'entry', label: 'Entry Level' },
  { value: 'mid', label: 'Mid Level' },
  { value: 'senior', label: 'Senior' },
  { value: 'lead', label: 'Lead' },
  { value: 'executive', label: 'Executive' },
];

const CATEGORIES = [
  { value: '', label: 'All Categories' },
  { value: 'Engineering', label: 'Engineering' },
  { value: 'Design', label: 'Design' },
  { value: 'Marketing', label: 'Marketing' },
  { value: 'Data Science', label: 'Data Science' },
  { value: 'Finance', label: 'Finance' },
  { value: 'Healthcare', label: 'Healthcare' },
  { value: 'Education', label: 'Education' },
  { value: 'Sales', label: 'Sales' },
  { value: 'Operations', label: 'Operations' },
  { value: 'HR', label: 'Human Resources' },
];

function JobsPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useAuthStore();

  const urlCategory = searchParams.get('category') || '';
  const urlSearch = searchParams.get('search') || '';
  const urlLocation = searchParams.get('location') || '';
  const urlJobType = searchParams.get('jobType') || '';
  const urlExpLevel = searchParams.get('experienceLevel') || '';
  const urlRemote = searchParams.get('remote') === 'true';

  const [filters, setFilters] = useState<JobFilters>({
    search: urlSearch,
    location: urlLocation,
    jobType: urlJobType,
    category: urlCategory,
    experienceLevel: urlExpLevel,
    remote: urlRemote || undefined,
    page: 1,
    limit: 12,
  });
  const [searchInput, setSearchInput] = useState(urlSearch);
  const [locationInput, setLocationInput] = useState(urlLocation);
  const [showFilters, setShowFilters] = useState(!!(urlCategory || urlSearch || urlLocation || urlJobType || urlExpLevel || urlRemote));

  // Sync filters from URL when navigating (e.g. from homepage category click)
  useEffect(() => {
    setFilters(f => ({
      ...f,
      search: urlSearch,
      location: urlLocation,
      jobType: urlJobType,
      category: urlCategory,
      experienceLevel: urlExpLevel,
      remote: urlRemote || undefined,
      page: 1,
    }));
    setSearchInput(urlSearch);
    setLocationInput(urlLocation);
  }, [urlCategory, urlSearch, urlLocation, urlJobType, urlExpLevel, urlRemote]);

  const { data, isLoading, isFetching } = usePublicJobs(filters);

  const applySearch = () => {
    setFilters(f => ({ ...f, search: searchInput, location: locationInput, page: 1 }));
  };

  const setFilter = (key: keyof JobFilters, value: any) => {
    setFilters(f => ({ ...f, [key]: value || undefined, page: 1 }));
  };

  const clearFilters = () => {
    setFilters({ page: 1, limit: 12 });
    setSearchInput('');
    setLocationInput('');
  };

  const hasActiveFilters = !!(filters.search || filters.location || filters.jobType || filters.category || filters.experienceLevel || filters.remote);

  return (
    <div className="min-h-screen">
      <Navbar />

      {/* Header */}
      <div className="bg-[#161922] border-b border-[#2a3045]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
          <h1 className="text-2xl font-bold text-gray-100 mb-1">
            Browse <span className="text-amber-400">Open Positions</span>
          </h1>
          <p className="text-sm text-gray-500">
            {data?.pagination?.total ? `${data.pagination.total} jobs found` : 'Finding jobs…'}
          </p>

          {/* Search */}
          <div className="flex flex-wrap gap-2 mt-4">
            <div className="flex-1 min-w-[200px] flex items-center gap-2 bg-[#0d0f14] border border-[#2a3045] rounded-xl px-4 focus-within:border-amber-400/50 transition-all">
              <Search className="w-4 h-4 text-gray-500 flex-shrink-0" />
              <input
                value={searchInput}
                onChange={e => setSearchInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && applySearch()}
                placeholder="Job title, company, or skill…"
                className="bg-transparent outline-none text-sm text-gray-100 placeholder-gray-600 w-full py-2.5"
              />
              {searchInput && (
                <button onClick={() => { setSearchInput(''); setFilter('search', ''); }} className="text-gray-600 hover:text-gray-400">
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            <div className="flex-1 min-w-[160px] flex items-center gap-2 bg-[#0d0f14] border border-[#2a3045] rounded-xl px-4 focus-within:border-amber-400/50 transition-all">
              <MapPin className="w-4 h-4 text-gray-500 flex-shrink-0" />
              <input
                value={locationInput}
                onChange={e => setLocationInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && applySearch()}
                placeholder="City, state, or Remote"
                className="bg-transparent outline-none text-sm text-gray-100 placeholder-gray-600 w-full py-2.5"
              />
              {locationInput && (
                <button onClick={() => { setLocationInput(''); setFilter('location', ''); }} className="text-gray-600 hover:text-gray-400">
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            <Button onClick={applySearch}>Search</Button>
            <Button
              variant="secondary"
              onClick={() => setShowFilters(!showFilters)}
              className="gap-2"
            >
              <SlidersHorizontal className="w-4 h-4" />
              Filters
              {hasActiveFilters && <span className="w-2 h-2 rounded-full bg-amber-400" />}
            </Button>
          </div>

          {/* Filter row */}
          {showFilters && (
            <div className="mt-3 flex flex-wrap gap-3 items-end animate-fade-in">
              <div className="w-40">
                <Select
                  options={JOB_TYPES}
                  value={filters.jobType || ''}
                  onChange={e => setFilter('jobType', e.target.value)}
                />
              </div>
              <div className="w-44">
                <Select
                  options={CATEGORIES}
                  value={filters.category || ''}
                  onChange={e => setFilter('category', e.target.value)}
                />
              </div>
              <div className="w-40">
                <Select
                  options={EXP_LEVELS}
                  value={filters.experienceLevel || ''}
                  onChange={e => setFilter('experienceLevel', e.target.value)}
                />
              </div>
              <label className="flex items-center gap-2 text-sm text-gray-400 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={!!filters.remote}
                  onChange={e => setFilter('remote', e.target.checked ? true : undefined)}
                  className="w-4 h-4 rounded accent-amber-400"
                />
                Remote only
              </label>
              {hasActiveFilters && (
                <button onClick={clearFilters} className="text-xs text-gray-500 hover:text-red-400 flex items-center gap-1 transition-colors">
                  <X className="w-3 h-3" /> Clear filters
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Results */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {isLoading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 9 }).map((_, i) => (
              <div key={i} className="h-56 skeleton rounded-2xl" />
            ))}
          </div>
        ) : data?.data?.length ? (
          <>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {data.data.map(job => (
                <JobCard
                  key={job._id}
                  job={job}
                  onClick={() => router.push(`/jobs/${job._id}`)}
                />
              ))}
            </div>

            {/* Pagination */}
            {data.pagination.pages > 1 && (
              <div className="flex justify-center items-center gap-2 mt-10">
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={filters.page === 1}
                  onClick={() => setFilters(f => ({ ...f, page: (f.page || 1) - 1 }))}
                >
                  Previous
                </Button>
                <span className="text-sm text-gray-500">
                  Page {filters.page} of {data.pagination.pages}
                </span>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={filters.page === data.pagination.pages}
                  onClick={() => setFilters(f => ({ ...f, page: (f.page || 1) + 1 }))}
                >
                  Next
                </Button>
              </div>
            )}
          </>
        ) : (
          <EmptyState
            icon="🔍"
            title="No jobs found"
            description="Try adjusting your search or filters to find more results."
            action={<Button variant="secondary" onClick={clearFilters}>Clear filters</Button>}
          />
        )}
      </div>
    </div>
  );
}

export default function JobsPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
          <div className="h-8 w-48 bg-[#1e2330] rounded mb-4 skeleton" />
          <div className="h-10 w-full max-w-2xl bg-[#1e2330] rounded skeleton" />
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-8">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-56 rounded-2xl skeleton" />
            ))}
          </div>
        </div>
      </div>
    }>
      <JobsPageContent />
    </Suspense>
  );
}
