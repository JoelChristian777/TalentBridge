/**
 * Navbar — Top navigation: logo, Jobs link, Sign in / User menu with logout
 */
'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { BriefcaseBusiness, LogOut, User, LayoutDashboard } from 'lucide-react';
import { useAuthStore } from '@/context/auth.store';
import { Avatar, Button } from '@/components/ui';
import { getFileUrl } from '@/lib/api';

export const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuthStore();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  const dashboardHref = user?.role === 'recruiter' ? '/dashboard/recruiter' : '/dashboard/seeker';

  return (
    <nav className="sticky top-0 z-50 bg-[#0d0f14]/90 backdrop-blur-xl border-b border-[#2a3045]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 rounded-lg bg-amber-400 flex items-center justify-center">
            <BriefcaseBusiness className="w-4 h-4 text-gray-950" />
          </div>
          <span className="font-bold text-lg tracking-tight">
            <span className="text-amber-400">Talent</span>
            <span className="text-gray-100">Bridge</span>
          </span>
        </Link>

        {/* Center Links */}
        <div className="hidden md:flex items-center gap-1">
          <Link href="/jobs" className="text-sm text-gray-400 hover:text-gray-100 px-3 py-2 rounded-lg hover:bg-[#1e2330] transition-all">
            Browse Jobs
          </Link>
          {isAuthenticated && (
            <Link href={dashboardHref} className="text-sm text-gray-400 hover:text-gray-100 px-3 py-2 rounded-lg hover:bg-[#1e2330] transition-all flex items-center gap-1.5">
              <LayoutDashboard className="w-3.5 h-3.5" />
              Dashboard
            </Link>
          )}
        </div>

        {/* Right */}
        <div className="flex items-center gap-3">
          {isAuthenticated && user ? (
            <>
              <div className="hidden sm:flex items-center gap-3 pr-3 border-r border-[#2a3045]">
                <Avatar
                  name={user.fullName || `${user.firstName} ${user.lastName}`}
                  src={user.profilePhoto ? getFileUrl(user.profilePhoto) : undefined}
                  size="sm"
                />
                <div className="hidden md:block">
                  <p className="text-sm font-medium text-gray-200 leading-none">{user.firstName}</p>
                  <p className="text-xs text-gray-500 capitalize mt-0.5">{user.role}</p>
                </div>
              </div>
              <Button variant="ghost" size="sm" onClick={handleLogout} className="gap-1.5">
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Sign out</span>
              </Button>
            </>
          ) : (
            <>
              <Link href="/auth/login">
                <Button variant="ghost" size="sm">Sign in</Button>
              </Link>
              <Link href="/auth/register">
                <Button size="sm">Get Started</Button>
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};
