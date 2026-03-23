'use client';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Upload } from 'lucide-react';
import { useAuthStore } from '@/context/auth.store';
import { useUpdateProfile, useUploadLogo, useUploadPhoto, useChangePassword } from '@/hooks/useProfile';
import { Button, Input, Textarea, Select, Card, Avatar } from '@/components/ui';
import { getFileUrl } from '@/lib/api';
import toast from 'react-hot-toast';
import { useState } from 'react';

const SIZE_OPTIONS = [
  { value: '', label: 'Company size' },
  { value: '1-10', label: '1–10 employees' },
  { value: '11-50', label: '11–50 employees' },
  { value: '51-200', label: '51–200 employees' },
  { value: '201-500', label: '201–500 employees' },
  { value: '501-1000', label: '501–1,000 employees' },
  { value: '1000+', label: '1,000+ employees' },
];

const INDUSTRY_OPTIONS = [
  { value: '', label: 'Select industry' },
  { value: 'Technology', label: 'Technology' },
  { value: 'Finance', label: 'Finance & Banking' },
  { value: 'Healthcare', label: 'Healthcare' },
  { value: 'Education', label: 'Education' },
  { value: 'Retail', label: 'Retail & E-commerce' },
  { value: 'Manufacturing', label: 'Manufacturing' },
  { value: 'Media', label: 'Media & Entertainment' },
  { value: 'Consulting', label: 'Consulting' },
  { value: 'Other', label: 'Other' },
];

export default function RecruiterProfilePage() {
  const { user } = useAuthStore();
  const updateProfile = useUpdateProfile();
  const uploadLogo = useUploadLogo();
  const uploadPhoto = useUploadPhoto();
  const changePassword = useChangePassword();
  const [activeTab, setActiveTab] = useState<'company' | 'personal' | 'security'>('company');
  const rp = user?.recruiterProfile;

  const { register, handleSubmit, reset } = useForm({
    defaultValues: {
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      phone: user?.phone || '',
      jobTitle: rp?.jobTitle || '',
      companyName: rp?.companyName || '',
      companyWebsite: rp?.companyWebsite || '',
      companyDescription: rp?.companyDescription || '',
      industry: rp?.industry || '',
      companySize: rp?.companySize || '',
      foundedYear: rp?.foundedYear || '',
      headquarters: rp?.headquarters || '',
      linkedinUrl: rp?.linkedinUrl || '',
      twitterUrl: rp?.twitterUrl || '',
    },
  });

  const { register: regPw, handleSubmit: handlePwSubmit, reset: resetPw } = useForm({
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
  });

  useEffect(() => {
    if (user) {
      const rp = user.recruiterProfile;
      reset({
        firstName: user.firstName, lastName: user.lastName, phone: user.phone || '',
        jobTitle: rp?.jobTitle || '',
        companyName: rp?.companyName || '',
        companyWebsite: rp?.companyWebsite || '',
        companyDescription: rp?.companyDescription || '',
        industry: rp?.industry || '',
        companySize: rp?.companySize || '',
        foundedYear: rp?.foundedYear || '',
        headquarters: rp?.headquarters || '',
        linkedinUrl: rp?.linkedinUrl || '',
        twitterUrl: rp?.twitterUrl || '',
      });
    }
  }, [user]);

  const onSave = async (data: any) => {
    await updateProfile.mutateAsync(data);
  };

  const onPasswordChange = async (data: any) => {
    if (data.newPassword !== data.confirmPassword) { toast.error('Passwords do not match'); return; }
    await changePassword.mutateAsync({ currentPassword: data.currentPassword, newPassword: data.newPassword });
    resetPw();
  };

  return (
    <div className="max-w-3xl animate-fade-in">
      <h1 className="text-2xl font-bold mb-6">Company <span className="text-amber-400">Profile</span></h1>

      {/* Header with logo */}
      <Card className="p-6 mb-6">
        <div className="flex items-center gap-5">
          <div className="relative">
            {rp?.companyLogo ? (
              <img src={getFileUrl(rp.companyLogo)} alt="Logo" className="w-20 h-20 rounded-xl object-cover border border-[#2a3045]" />
            ) : (
              <div className="w-20 h-20 rounded-xl bg-[#1e2330] border border-[#2a3045] flex items-center justify-center text-4xl">🏢</div>
            )}
            <label className="absolute -bottom-1 -right-1 w-7 h-7 bg-amber-400 rounded-full flex items-center justify-center cursor-pointer hover:bg-amber-300 transition-colors">
              <Upload className="w-3.5 h-3.5 text-gray-950" />
              <input type="file" accept="image/*" className="hidden"
                onChange={e => { if (e.target.files?.[0]) uploadLogo.mutate(e.target.files[0]); }} />
            </label>
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-100">{rp?.companyName || 'Your Company'}</h2>
            <p className="text-gray-500 text-sm">{rp?.industry || 'Industry not set'}</p>
            <p className="text-gray-600 text-xs mt-1">{user?.firstName} {user?.lastName} · {rp?.jobTitle || 'Recruiter'}</p>
          </div>
        </div>
      </Card>

      {/* Tabs */}
      <div className="flex gap-1 bg-[#161922] border border-[#2a3045] rounded-xl p-1 mb-6">
        {(['company', 'personal', 'security'] as const).map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all capitalize ${
              activeTab === tab ? 'bg-amber-400 text-gray-950' : 'text-gray-500 hover:text-gray-300'
            }`}
          >{tab === 'company' ? 'Company Info' : tab === 'personal' ? 'Personal' : 'Security'}</button>
        ))}
      </div>

      <form onSubmit={handleSubmit(onSave)}>
        {activeTab === 'company' && (
          <Card className="p-6 space-y-4">
            <Input label="Company Name" placeholder="Acme Corporation" {...register('companyName')} />
            <Input label="Your Job Title" placeholder="e.g. Head of Talent" {...register('jobTitle')} />
            <div className="grid grid-cols-2 gap-4">
              <Select label="Industry" options={INDUSTRY_OPTIONS} {...register('industry')} />
              <Select label="Company Size" options={SIZE_OPTIONS} {...register('companySize')} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Input label="Founded Year" type="number" placeholder="2010" {...register('foundedYear')} />
              <Input label="Headquarters" placeholder="San Francisco, CA" {...register('headquarters')} />
            </div>
            <Input label="Company Website" placeholder="https://yourcompany.com" {...register('companyWebsite')} />
            <Textarea label="Company Description" placeholder="Tell candidates about your company, culture, and mission…" className="min-h-[140px]" {...register('companyDescription')} />
            <Input label="LinkedIn Page" placeholder="https://linkedin.com/company/yourcompany" {...register('linkedinUrl')} />
            <Input label="Twitter / X" placeholder="https://twitter.com/yourcompany" {...register('twitterUrl')} />
            <Button type="submit" loading={updateProfile.isPending}>Save Company Profile</Button>
          </Card>
        )}

        {activeTab === 'personal' && (
          <Card className="p-6 space-y-4">
            <div className="flex items-center gap-4 mb-4">
              <div className="relative">
                <Avatar name={`${user?.firstName} ${user?.lastName}`} src={user?.profilePhoto ? getFileUrl(user.profilePhoto) : undefined} size="lg" />
                <label className="absolute -bottom-1 -right-1 w-7 h-7 bg-amber-400 rounded-full flex items-center justify-center cursor-pointer hover:bg-amber-300 transition-colors">
                  <Upload className="w-3.5 h-3.5 text-gray-950" />
                  <input type="file" accept="image/*" className="hidden"
                    onChange={e => { if (e.target.files?.[0]) uploadPhoto.mutate(e.target.files[0]); }} />
                </label>
              </div>
              <div>
                <p className="font-semibold text-gray-200">{user?.firstName} {user?.lastName}</p>
                <p className="text-sm text-gray-500">{user?.email}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Input label="First Name" {...register('firstName')} />
              <Input label="Last Name" {...register('lastName')} />
            </div>
            <Input label="Phone" type="tel" placeholder="+1 (555) 000-0000" {...register('phone')} />
            <Button type="submit" loading={updateProfile.isPending}>Save Personal Info</Button>
          </Card>
        )}
      </form>

      {activeTab === 'security' && (
        <Card className="p-6">
          <h3 className="font-semibold text-gray-100 mb-4">Change Password</h3>
          <form onSubmit={handlePwSubmit(onPasswordChange)} className="space-y-4">
            <Input label="Current Password" type="password" placeholder="••••••••" {...regPw('currentPassword', { required: true })} />
            <Input label="New Password" type="password" placeholder="Min. 8 characters" {...regPw('newPassword', { required: true, minLength: 8 })} />
            <Input label="Confirm Password" type="password" placeholder="Repeat new password" {...regPw('confirmPassword', { required: true })} />
            <Button type="submit" loading={changePassword.isPending}>Update Password</Button>
          </form>
        </Card>
      )}
    </div>
  );
}
