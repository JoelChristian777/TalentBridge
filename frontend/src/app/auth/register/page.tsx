'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, BriefcaseBusiness, Briefcase, User } from 'lucide-react';
import { useAuthStore } from '@/context/auth.store';
import { Button, Input } from '@/components/ui';
import { cn } from '@/lib/utils';
import toast from 'react-hot-toast';

const schema = z.object({
  firstName: z.string().min(1, 'First name required').max(50),
  lastName:  z.string().min(1, 'Last name required').max(50),
  email:     z.string().email('Valid email required'),
  password:  z.string().min(8, 'Minimum 8 characters'),
  role:      z.enum(['seeker', 'recruiter']),
  companyName: z.string().optional(),
}).refine(d => d.role !== 'recruiter' || (d.companyName && d.companyName.length > 0), {
  message: 'Company name is required for recruiter accounts',
  path: ['companyName'],
});
type FormData = z.infer<typeof schema>;

export default function RegisterPage() {
  const router = useRouter();
  const { register: registerUser, isLoading } = useAuthStore();
  const [showPw, setShowPw] = useState(false);
  const [role, setRole] = useState<'seeker' | 'recruiter'>('seeker');

  const { register, handleSubmit, setValue, formState: { errors }, watch } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { role: 'seeker' },
  });

  const selectRole = (r: 'seeker' | 'recruiter') => {
    setRole(r);
    setValue('role', r);
  };

  const onSubmit = async (data: FormData) => {
    try {
      await registerUser(data);
      toast.success('Account created! Welcome to TalentBridge.');
      router.push(data.role === 'recruiter' ? '/dashboard/recruiter' : '/dashboard/seeker');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[#0d0f14]">
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-96 h-96 bg-amber-400/5 rounded-full blur-3xl" />
      </div>

      <div className="w-full max-w-md relative animate-fade-in-up">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2.5 mb-6">
            <div className="w-10 h-10 rounded-xl bg-amber-400 flex items-center justify-center">
              <BriefcaseBusiness className="w-5 h-5 text-gray-950" />
            </div>
            <span className="font-bold text-xl">
              <span className="text-amber-400">Talent</span><span className="text-gray-100">Bridge</span>
            </span>
          </Link>
          <h1 className="text-2xl font-bold text-gray-100">Create your account</h1>
          <p className="text-sm text-gray-500 mt-1">Join thousands of professionals on TalentBridge</p>
        </div>

        <div className="bg-[#161922] border border-[#2a3045] rounded-2xl p-8 shadow-2xl shadow-black/40">
          {/* Role Toggle */}
          <div className="grid grid-cols-2 gap-3 mb-6">
            <button
              type="button"
              onClick={() => selectRole('seeker')}
              className={cn(
                'flex flex-col items-center gap-2 p-4 rounded-xl border transition-all',
                role === 'seeker'
                  ? 'border-amber-400/50 bg-amber-400/10 text-amber-400'
                  : 'border-[#2a3045] text-gray-500 hover:border-[#3a4055] hover:text-gray-400'
              )}
            >
              <User className="w-5 h-5" />
              <div className="text-center">
                <p className="text-sm font-semibold">Job Seeker</p>
                <p className="text-xs opacity-70 mt-0.5">Find jobs</p>
              </div>
            </button>
            <button
              type="button"
              onClick={() => selectRole('recruiter')}
              className={cn(
                'flex flex-col items-center gap-2 p-4 rounded-xl border transition-all',
                role === 'recruiter'
                  ? 'border-amber-400/50 bg-amber-400/10 text-amber-400'
                  : 'border-[#2a3045] text-gray-500 hover:border-[#3a4055] hover:text-gray-400'
              )}
            >
              <Briefcase className="w-5 h-5" />
              <div className="text-center">
                <p className="text-sm font-semibold">Recruiter</p>
                <p className="text-xs opacity-70 mt-0.5">Hire talent</p>
              </div>
            </button>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <input type="hidden" {...register('role')} />
            <div className="grid grid-cols-2 gap-3">
              <Input label="First Name" placeholder="Jane" error={errors.firstName?.message} {...register('firstName')} />
              <Input label="Last Name"  placeholder="Doe"  error={errors.lastName?.message}  {...register('lastName')} />
            </div>
            <Input label="Email Address" type="email" placeholder="you@example.com" error={errors.email?.message} {...register('email')} />

            {role === 'recruiter' && (
              <Input
                label="Company Name"
                placeholder="Acme Corp"
                error={errors.companyName?.message}
                {...register('companyName')}
              />
            )}

            <div className="relative">
              <Input
                label="Password"
                type={showPw ? 'text' : 'password'}
                placeholder="Min. 8 characters"
                error={errors.password?.message}
                {...register('password')}
              />
              <button
                type="button"
                onClick={() => setShowPw(!showPw)}
                className="absolute right-3 top-9 text-gray-500 hover:text-gray-300 transition-colors"
              >
                {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            <Button type="submit" loading={isLoading} className="w-full" size="lg">
              Create {role === 'recruiter' ? 'Recruiter' : 'Seeker'} Account
            </Button>
          </form>

          <div className="mt-6 pt-6 border-t border-[#2a3045] text-center">
            <p className="text-sm text-gray-500">
              Already have an account?{' '}
              <Link href="/auth/login" className="text-amber-400 hover:text-amber-300 font-medium">
                Sign in →
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
