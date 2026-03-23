/**
 * Profile Hooks — Fetch profile, update, upload resume/photo/logo
 */
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useAuthStore } from '@/context/auth.store';
import toast from 'react-hot-toast';

export const useUpdateProfile = () => {
  const updateUser = useAuthStore((s) => s.updateUser);
  return useMutation({
    mutationFn: (data: Record<string, unknown>) => api.patch('/users/profile', data),
    onSuccess: (res) => {
      updateUser(res.data.data.user);
      toast.success('Profile updated!');
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Update failed');
    },
  });
};

export const useUploadResume = () => {
  const updateUser = useAuthStore((s) => s.updateUser);
  return useMutation({
    mutationFn: (file: File) => {
      const fd = new FormData();
      fd.append('resume', file);
      return api.post('/users/upload/resume', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
    },
    onSuccess: () => {
      toast.success('Resume uploaded!');
      // Refresh user
      api.get('/auth/me').then((r) => updateUser(r.data.data.user));
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Upload failed');
    },
  });
};

export const useUploadPhoto = () => {
  const updateUser = useAuthStore((s) => s.updateUser);
  return useMutation({
    mutationFn: (file: File) => {
      const fd = new FormData();
      fd.append('photo', file);
      return api.post('/users/upload/photo', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
    },
    onSuccess: () => {
      toast.success('Photo uploaded!');
      api.get('/auth/me').then((r) => updateUser(r.data.data.user));
    },
  });
};

export const useUploadLogo = () => {
  const updateUser = useAuthStore((s) => s.updateUser);
  return useMutation({
    mutationFn: (file: File) => {
      const fd = new FormData();
      fd.append('logo', file);
      return api.post('/users/upload/logo', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
    },
    onSuccess: () => {
      toast.success('Logo uploaded!');
      api.get('/auth/me').then((r) => updateUser(r.data.data.user));
    },
  });
};

export const useChangePassword = () =>
  useMutation({
    mutationFn: (data: { currentPassword: string; newPassword: string }) =>
      api.post('/auth/change-password', data),
    onSuccess: () => toast.success('Password changed!'),
    onError: (err: any) => toast.error(err.response?.data?.message || 'Failed to change password'),
  });
