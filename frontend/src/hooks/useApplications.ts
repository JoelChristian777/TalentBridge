/**
 * Application Hooks — TanStack Query hooks for applications
 */
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { Application, PaginatedResponse } from '@/types';
import toast from 'react-hot-toast';

export const appKeys = {
  all: ['applications'] as const,
  mine: () => [...appKeys.all, 'mine'] as const,
  forJob: (jobId: string) => [...appKeys.all, 'job', jobId] as const,
  recruiterAll: (params?: object) => [...appKeys.all, 'recruiter', params] as const,
};

// Seeker: my applications
export const useMySeekerApplications = (params?: { page?: number; status?: string }) =>
  useQuery({
    queryKey: [...appKeys.mine(), params],
    queryFn: async () => {
      const res = await api.get('/applications/seeker/mine', { params });
      return res.data as PaginatedResponse<Application>;
    },
  });

// Recruiter: applications for one job
export const useJobApplications = (jobId: string, params?: { page?: number; status?: string }) =>
  useQuery({
    queryKey: appKeys.forJob(jobId),
    queryFn: async () => {
      const res = await api.get(`/applications/job/${jobId}`, { params });
      return res.data as PaginatedResponse<Application>;
    },
    enabled: !!jobId,
  });

// Recruiter: all applications
export const useRecruiterApplications = (params?: { page?: number; limit?: number; status?: string; jobId?: string }) =>
  useQuery({
    queryKey: appKeys.recruiterAll(params),
    queryFn: async () => {
      const res = await api.get('/applications/recruiter/all', { params });
      return res.data as PaginatedResponse<Application>;
    },
  });

// Seeker: apply
export const useApply = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ jobId, formData }: { jobId: string; formData: FormData }) =>
      api.post(`/applications/${jobId}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: appKeys.mine() });
      toast.success('Application submitted!');
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to apply');
    },
  });
};

// Seeker: withdraw
export const useWithdraw = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.patch(`/applications/${id}/withdraw`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: appKeys.mine() });
      toast.success('Application withdrawn.');
    },
  });
};

// Recruiter: update status
export const useUpdateAppStatus = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status, note }: { id: string; status: string; note?: string }) =>
      api.patch(`/applications/${id}/status`, { status, note }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: appKeys.all });
      toast.success('Status updated!');
    },
  });
};

// Recruiter: update notes
export const useUpdateNotes = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, recruiterNotes, rating }: { id: string; recruiterNotes: string; rating?: number }) =>
      api.patch(`/applications/${id}/notes`, { recruiterNotes, rating }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: appKeys.all });
      toast.success('Notes saved.');
    },
  });
};
