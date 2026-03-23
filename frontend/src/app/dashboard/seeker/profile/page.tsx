'use client';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Upload, FileText, Linkedin, Globe, Github } from 'lucide-react';
import { useAuthStore } from '@/context/auth.store';
import { useUpdateProfile, useUploadResume, useUploadPhoto, useChangePassword } from '@/hooks/useProfile';
import { Button, Input, Textarea, Select, Card, Avatar, TagsInput } from '@/components/ui';
import { getFileUrl } from '@/lib/api';
import toast from 'react-hot-toast';

const AVAILABILITY_OPTIONS = [
  { value: 'immediately', label: 'Available immediately' },
  { value: '2-weeks', label: 'In 2 weeks' },
  { value: '1-month', label: 'In 1 month' },
  { value: '3-months', label: 'In 3 months' },
  { value: 'not-looking', label: 'Not actively looking' },
];

export default function SeekerProfilePage() {
  const { user } = useAuthStore();
  const updateProfile = useUpdateProfile();
  const uploadResume = useUploadResume();
  const uploadPhoto = useUploadPhoto();
  const changePassword = useChangePassword();

  const [skills, setSkills] = useState<string[]>(user?.seekerProfile?.skills || []);
  const [jobTypes, setJobTypes] = useState<string[]>(user?.seekerProfile?.jobTypes || []);
  const [activeTab, setActiveTab] = useState<'basic' | 'professional' | 'security'>('basic');

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    defaultValues: {
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      phone: user?.phone || '',
      headline: user?.seekerProfile?.headline || '',
      bio: user?.seekerProfile?.bio || '',
      location: user?.seekerProfile?.location || '',
      linkedinUrl: user?.seekerProfile?.linkedinUrl || '',
      portfolioUrl: user?.seekerProfile?.portfolioUrl || '',
      githubUrl: user?.seekerProfile?.githubUrl || '',
      availability: user?.seekerProfile?.availability || 'immediately',
    },
  });

  const { register: regPw, handleSubmit: handlePwSubmit, reset: resetPw, formState: { errors: pwErrors } } = useForm({
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
  });

  useEffect(() => {
    if (user) {
      reset({
        firstName: user.firstName,
        lastName: user.lastName,
        phone: user.phone || '',
        headline: user.seekerProfile?.headline || '',
        bio: user.seekerProfile?.bio || '',
        location: user.seekerProfile?.location || '',
        linkedinUrl: user.seekerProfile?.linkedinUrl || '',
        portfolioUrl: user.seekerProfile?.portfolioUrl || '',
        githubUrl: user.seekerProfile?.githubUrl || '',
        availability: user.seekerProfile?.availability || 'immediately',
      });
      setSkills(user.seekerProfile?.skills || []);
      setJobTypes(user.seekerProfile?.jobTypes || []);
    }
  }, [user]);

  const onSave = async (data: any) => {
    await updateProfile.mutateAsync({ ...data, skills, jobTypes });
  };

  const onPasswordChange = async (data: any) => {
    if (data.newPassword !== data.confirmPassword) {
      toast.error('Passwords do not match'); return;
    }
    await changePassword.mutateAsync({ currentPassword: data.currentPassword, newPassword: data.newPassword });
    resetPw();
  };

  const JOB_TYPE_OPTIONS = ['full-time', 'part-time', 'contract', 'internship', 'freelance'];

  return (
    <div className="max-w-3xl animate-fade-in">
      <h1 className="text-2xl font-bold mb-6">My <span className="text-amber-400">Profile</span></h1>

      {/* Profile header */}
      <Card className="p-6 mb-6">
        <div className="flex items-center gap-5">
          <div className="relative">
            <Avatar
              name={`${user?.firstName} ${user?.lastName}`}
              src={user?.profilePhoto ? getFileUrl(user.profilePhoto) : undefined}
              size="xl"
            />
            <label className="absolute -bottom-1 -right-1 w-7 h-7 bg-amber-400 rounded-full flex items-center justify-center cursor-pointer hover:bg-amber-300 transition-colors">
              <Upload className="w-3.5 h-3.5 text-gray-950" />
              <input type="file" accept="image/*" className="hidden"
                onChange={e => { if (e.target.files?.[0]) uploadPhoto.mutate(e.target.files[0]); }} />
            </label>
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-100">{user?.firstName} {user?.lastName}</h2>
            <p className="text-gray-500 text-sm">{user?.email}</p>
            {user?.seekerProfile?.headline && (
              <p className="text-amber-400 text-sm mt-1">{user.seekerProfile.headline}</p>
            )}
          </div>
        </div>
      </Card>

      {/* Tabs */}
      <div className="flex gap-1 bg-[#161922] border border-[#2a3045] rounded-xl p-1 mb-6">
        {(['basic', 'professional', 'security'] as const).map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all capitalize ${
              activeTab === tab
                ? 'bg-amber-400 text-gray-950'
                : 'text-gray-500 hover:text-gray-300'
            }`}
          >
            {tab === 'basic' ? 'Basic Info' : tab === 'professional' ? 'Professional' : 'Security'}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit(onSave)}>
        {/* Basic Info */}
        {activeTab === 'basic' && (
          <Card className="p-6 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Input label="First Name" error={errors.firstName?.message as string} {...register('firstName', { required: true })} />
              <Input label="Last Name" error={errors.lastName?.message as string} {...register('lastName', { required: true })} />
            </div>
            <Input label="Phone Number" type="tel" placeholder="+1 (555) 000-0000" {...register('phone')} />
            <Input label="Headline" placeholder="e.g. Senior React Developer" {...register('headline')} />
            <Textarea label="Professional Summary" placeholder="Brief overview of your experience and goals…" {...register('bio')} className="min-h-[120px]" />
            <Input label="Location" placeholder="e.g. San Francisco, CA" {...register('location')} />
            <Select
              label="Availability"
              options={AVAILABILITY_OPTIONS}
              {...register('availability')}
            />
            <Button type="submit" loading={updateProfile.isPending}>Save Basic Info</Button>
          </Card>
        )}

        {/* Professional */}
        {activeTab === 'professional' && (
          <Card className="p-6 space-y-5">
            <TagsInput
              label="Skills"
              value={skills}
              onChange={setSkills}
              placeholder="Add a skill…"
            />

            {/* Job types */}
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2">Preferred Job Types</p>
              <div className="flex flex-wrap gap-2">
                {JOB_TYPE_OPTIONS.map(t => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setJobTypes(prev => prev.includes(t) ? prev.filter(x => x !== t) : [...prev, t])}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all capitalize ${
                      jobTypes.includes(t)
                        ? 'border-amber-400/50 bg-amber-400/10 text-amber-400'
                        : 'border-[#2a3045] text-gray-500 hover:border-[#3a4060]'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <Input label="LinkedIn URL" placeholder="https://linkedin.com/in/yourprofile"
              {...register('linkedinUrl')} />
            <Input label="Portfolio / Website" placeholder="https://yoursite.com"
              {...register('portfolioUrl')} />
            <Input label="GitHub URL" placeholder="https://github.com/yourusername"
              {...register('githubUrl')} />

            {/* Resume upload */}
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2">Resume</p>
              {user?.seekerProfile?.resumeFile && (
                <div className="flex items-center gap-3 p-3 bg-emerald-400/5 border border-emerald-400/20 rounded-xl mb-3">
                  <FileText className="w-4 h-4 text-emerald-400" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-300 truncate">{user.seekerProfile.resumeFile.originalName}</p>
                    <p className="text-xs text-gray-500">
                      {(user.seekerProfile.resumeFile.size / 1024).toFixed(0)} KB · Uploaded {new Date(user.seekerProfile.resumeFile.uploadedAt).toLocaleDateString()}
                    </p>
                  </div>
                  <a
                    href={`${process.env.NEXT_PUBLIC_API_URL}/users/resume/${user.seekerProfile.resumeFile.filename}`}
                    target="_blank"
                    className="text-xs text-amber-400 hover:underline"
                  >
                    View
                  </a>
                </div>
              )}
              <label className="flex items-center gap-3 border border-dashed border-[#2a3045] rounded-xl p-4 cursor-pointer hover:border-amber-400/40 hover:bg-amber-400/5 transition-all">
                <Upload className="w-5 h-5 text-gray-500" />
                <div>
                  <p className="text-sm text-gray-400">{uploadResume.isPending ? 'Uploading…' : 'Upload new resume'}</p>
                  <p className="text-xs text-gray-600">PDF, DOC, DOCX — max 5MB</p>
                </div>
                <input type="file" accept=".pdf,.doc,.docx" className="hidden"
                  onChange={e => { if (e.target.files?.[0]) uploadResume.mutate(e.target.files[0]); }} />
              </label>
            </div>

            <Button type="submit" loading={updateProfile.isPending}>Save Professional Info</Button>
          </Card>
        )}
      </form>

      {/* Security tab */}
      {activeTab === 'security' && (
        <Card className="p-6">
          <h3 className="font-semibold text-gray-100 mb-4">Change Password</h3>
          <form onSubmit={handlePwSubmit(onPasswordChange)} className="space-y-4">
            <Input label="Current Password" type="password" placeholder="••••••••" {...regPw('currentPassword', { required: true })} />
            <Input label="New Password" type="password" placeholder="Min. 8 characters" {...regPw('newPassword', { required: true, minLength: 8 })} />
            <Input label="Confirm New Password" type="password" placeholder="Repeat new password" {...regPw('confirmPassword', { required: true })} />
            <Button type="submit" loading={changePassword.isPending}>Update Password</Button>
          </form>
        </Card>
      )}
    </div>
  );
}
