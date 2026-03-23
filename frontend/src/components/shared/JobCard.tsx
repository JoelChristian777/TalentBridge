/**
 * JobCard — Summary card for job listings (title, company, salary, location, skills)
 */
'use client';
import { MapPin, Clock, Users, TrendingUp } from 'lucide-react';
import { Job } from '@/types';
import { Card, Badge } from '@/components/ui';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { formatDate, formatSalary } from '@/lib/utils';
import { getFileUrl } from '@/lib/api';

interface JobCardProps {
  job: Job;
  onClick?: () => void;
  showStatus?: boolean;
  actions?: React.ReactNode;
}

const JOB_TYPE_COLORS: Record<string, string> = {
  'full-time':  'bg-blue-500/10 text-blue-400 border-blue-500/20',
  'part-time':  'bg-purple-500/10 text-purple-400 border-purple-500/20',
  'contract':   'bg-orange-500/10 text-orange-400 border-orange-500/20',
  'internship': 'bg-pink-500/10 text-pink-400 border-pink-500/20',
  'freelance':  'bg-teal-500/10 text-teal-400 border-teal-500/20',
};

const EXP_LABELS: Record<string, string> = {
  entry: 'Entry Level', mid: 'Mid Level', senior: 'Senior',
  lead: 'Lead', executive: 'Executive',
};

export const JobCard = ({ job, onClick, showStatus, actions }: JobCardProps) => {
  const salaryStr =
    (job as Job & { salaryRange?: string }).salaryRange ??
    (job.salary?.disclosed !== false
      ? formatSalary(job.salary?.min, job.salary?.max, job.salary?.currency, job.salary?.period)
      : 'Not disclosed');
  const locationStr =
    (job as Job & { locationString?: string }).locationString ??
    (job.location?.remote ? 'Remote' : [job.location?.city, job.location?.state].filter(Boolean).join(', ') || 'Location TBD');

  return (
    <Card hover={!!onClick} onClick={onClick} className="p-5 relative overflow-hidden group">
      {/* Hover accent line */}
      <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-amber-400 to-orange-400 scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left" />

      {/* Header */}
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="flex items-center gap-3">
          {job.companySnapshot?.logo ? (
            <img
              src={getFileUrl(job.companySnapshot.logo)}
              alt={job.companySnapshot.name}
              className="w-11 h-11 rounded-xl object-cover border border-[#2a3045]"
            />
          ) : (
            <div className="w-11 h-11 rounded-xl bg-[#1e2330] border border-[#2a3045] flex items-center justify-center text-xl">
              🏢
            </div>
          )}
          <div>
            <p className="font-semibold text-gray-100 text-sm leading-tight">{job.companySnapshot?.name}</p>
            <p className="text-xs text-gray-500 mt-0.5">{job.companySnapshot?.industry || 'Company'}</p>
          </div>
        </div>
        <div className="flex flex-col items-end gap-1.5">
          {showStatus && <StatusBadge status={job.status} />}
          <span className="text-xs font-mono text-emerald-400 font-semibold">{salaryStr}</span>
        </div>
      </div>

      {/* Title */}
      <h3 className="font-bold text-gray-100 text-base mb-1 line-clamp-2 leading-snug">{job.title}</h3>

      {/* Meta */}
      <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-gray-500 mb-4">
        <span className="flex items-center gap-1">
          <MapPin className="w-3 h-3" />
          {locationStr}
          {job.location?.hybrid && ' · Hybrid'}
        </span>
        <span className="flex items-center gap-1">
          <TrendingUp className="w-3 h-3" />
          {EXP_LABELS[job.experienceLevel] || job.experienceLevel}
        </span>
        <span className="flex items-center gap-1">
          <Users className="w-3 h-3" />
          {job.applicationCount} applied
        </span>
        <span className="flex items-center gap-1">
          <Clock className="w-3 h-3" />
          {formatDate(job.createdAt)}
        </span>
      </div>

      {/* Tags */}
      <div className="flex flex-wrap gap-1.5 mb-4">
        <Badge className={JOB_TYPE_COLORS[job.jobType] || 'bg-gray-500/10 text-gray-400 border-gray-500/20'}>
          {job.jobType}
        </Badge>
        {job.location?.remote && (
          <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20">Remote</Badge>
        )}
        {job.skills?.slice(0, 3).map((skill) => (
          <Badge key={skill} className="bg-[#1e2330] text-gray-400 border-[#2a3045]">{skill}</Badge>
        ))}
        {job.skills?.length > 3 && (
          <Badge className="bg-[#1e2330] text-gray-500 border-[#2a3045]">+{job.skills.length - 3}</Badge>
        )}
      </div>

      {/* Actions */}
      {actions && (
        <div className="flex gap-2 pt-3 border-t border-[#2a3045]" onClick={e => e.stopPropagation()}>
          {actions}
        </div>
      )}
    </Card>
  );
};
