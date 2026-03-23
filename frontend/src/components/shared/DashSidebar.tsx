/**
 * DashSidebar — Role-based nav: Seeker (Overview, Applications, Profile) or Recruiter (Overview, Jobs, Applications, Profile)
 */
'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard, FileText, BriefcaseBusiness, User,
  PlusCircle, Users, Settings, ChevronRight,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/context/auth.store';
import { Avatar } from '@/components/ui';
import { getFileUrl } from '@/lib/api';

interface NavItem {
  href: string;
  label: string;
  icon: React.ReactNode;
}

const seekerNav: NavItem[] = [
  { href: '/dashboard/seeker', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
  { href: '/dashboard/seeker/applications', label: 'My Applications', icon: <FileText className="w-4 h-4" /> },
  { href: '/dashboard/seeker/profile', label: 'My Profile', icon: <User className="w-4 h-4" /> },
];

const recruiterNav: NavItem[] = [
  { href: '/dashboard/recruiter', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
  { href: '/dashboard/recruiter/jobs', label: 'Job Listings', icon: <BriefcaseBusiness className="w-4 h-4" /> },
  { href: '/dashboard/recruiter/jobs/new', label: 'Post a Job', icon: <PlusCircle className="w-4 h-4" /> },
  { href: '/dashboard/recruiter/applications', label: 'All Candidates', icon: <Users className="w-4 h-4" /> },
  { href: '/dashboard/recruiter/profile', label: 'Company Profile', icon: <Settings className="w-4 h-4" /> },
];

export const DashSidebar = () => {
  const pathname = usePathname();
  const { user } = useAuthStore();
  const navItems = user?.role === 'recruiter' ? recruiterNav : seekerNav;

  return (
    <aside className="w-60 flex-shrink-0 bg-[#161922] border-r border-[#2a3045] flex flex-col min-h-[calc(100vh-64px)] sticky top-16">
      {/* User info */}
      <div className="p-5 border-b border-[#2a3045]">
        <div className="flex items-center gap-3">
          <Avatar
            name={user ? `${user.firstName} ${user.lastName}` : ''}
            src={user?.profilePhoto ? getFileUrl(user.profilePhoto) : undefined}
            size="md"
          />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-gray-200 truncate">{user?.firstName} {user?.lastName}</p>
            <p className="text-xs text-gray-500 capitalize mt-0.5">{user?.role}</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-3 space-y-1">
        {navItems.map((item) => {
          const isActive = pathname === item.href || (item.href !== '/dashboard/seeker' && item.href !== '/dashboard/recruiter' && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 group',
                isActive
                  ? 'bg-amber-400/10 text-amber-400 border border-amber-400/20'
                  : 'text-gray-500 hover:text-gray-200 hover:bg-[#1e2330]'
              )}
            >
              <span className={cn(isActive ? 'text-amber-400' : 'text-gray-600 group-hover:text-gray-400')}>
                {item.icon}
              </span>
              <span className="flex-1">{item.label}</span>
              {isActive && <ChevronRight className="w-3.5 h-3.5 text-amber-400/60" />}
            </Link>
          );
        })}
      </nav>

      {/* Browse jobs link */}
      <div className="p-4 border-t border-[#2a3045]">
        <Link
          href="/jobs"
          className="flex items-center gap-2 text-xs text-gray-600 hover:text-amber-400 transition-colors"
        >
          <BriefcaseBusiness className="w-3.5 h-3.5" />
          Browse all jobs
        </Link>
      </div>
    </aside>
  );
};
