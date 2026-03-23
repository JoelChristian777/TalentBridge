/**
 * Shared utilities — class names, formatting, status config
 */
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/** Merges Tailwind classes, resolving conflicts (clsx + tailwind-merge) */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Formats salary range e.g. "$80k – $150k/yr" or "Competitive" */
export const formatSalary = (min?: number, max?: number, currency = 'USD', period = 'yearly') => {
  const fmt = (n: number) => {
    if (n >= 1000) return `${currency === 'USD' ? '$' : ''}${(n / 1000).toFixed(0)}k`;
    return `${currency === 'USD' ? '$' : ''}${n}`;
  };
  const suffix = period === 'yearly' ? '/yr' : period === 'monthly' ? '/mo' : '/hr';
  if (min && max) return `${fmt(min)} – ${fmt(max)}${suffix}`;
  if (min) return `From ${fmt(min)}${suffix}`;
  return 'Competitive';
};

/** Extracts initials from name e.g. "John Doe" → "JD" */
export const getInitials = (name: string) => {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
};

/** Relative date: "Today", "2 days ago", or formatted date */
export const formatDate = (dateStr: string) => {
  const date = new Date(dateStr);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days} days ago`;
  if (days < 30) return `${Math.floor(days / 7)} weeks ago`;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

/** Maps status keys to display label and Tailwind color classes */
export const STATUS_CONFIG: Record<string, { label: string; color: string }> = {
  applied:       { label: 'Applied',       color: 'bg-blue-500/10 text-blue-400 border-blue-500/20' },
  'under-review':{ label: 'Under Review',  color: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20' },
  shortlisted:   { label: 'Shortlisted',   color: 'bg-purple-500/10 text-purple-400 border-purple-500/20' },
  interview:     { label: 'Interview',     color: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20' },
  offered:       { label: 'Offered',       color: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' },
  hired:         { label: 'Hired',         color: 'bg-green-500/10 text-green-400 border-green-500/20' },
  rejected:      { label: 'Rejected',      color: 'bg-red-500/10 text-red-400 border-red-500/20' },
  withdrawn:     { label: 'Withdrawn',     color: 'bg-gray-500/10 text-gray-400 border-gray-500/20' },
  active:        { label: 'Active',        color: 'bg-green-500/10 text-green-400 border-green-500/20' },
  draft:         { label: 'Draft',         color: 'bg-gray-500/10 text-gray-400 border-gray-500/20' },
  paused:        { label: 'Paused',        color: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20' },
  closed:        { label: 'Closed',        color: 'bg-red-500/10 text-red-400 border-red-500/20' },
};
