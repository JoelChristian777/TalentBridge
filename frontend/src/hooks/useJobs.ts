/**
 * Job Hooks — TanStack Query hooks for job data and mutations
 */
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { Job, JobFilters, PaginatedResponse } from '@/types';
import toast from 'react-hot-toast';

/** Query keys for cache invalidation */
export const jobKeys = {
  all: ['jobs'] as const,
  lists: () => [...jobKeys.all, 'list'] as const,
  list: (filters: JobFilters) => [...jobKeys.lists(), filters] as const,
  mine: () => [...jobKeys.all, 'mine'] as const,
  detail: (id: string) => [...jobKeys.all, 'detail', id] as const,
  categoryCounts: () => [...jobKeys.all, 'categoryCounts'] as const,
};

/** Fetches job counts per category for homepage. 5s timeout, no retry. */
export const useCategoryCounts = () =>
  useQuery({
    queryKey: jobKeys.categoryCounts(),
    queryFn: async () => {
      const res = await api.get<{ success: boolean; data: { counts: Record<string, number> } }>('/jobs/category-counts', {
        timeout: 5000,
      });
      return res.data.data.counts;
    },
    staleTime: 60_000,
    retry: false,
    refetchOnWindowFocus: false,
  });

/** Fetches paginated job list with filters (search, category, etc.) */
export const usePublicJobs = (filters: JobFilters) =>
  useQuery({
    queryKey: jobKeys.list(filters),
    queryFn: async () => {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([k, v]) => {
        if (v !== undefined && v !== '') params.set(k, String(v));
      });
      const res = await api.get<PaginatedResponse<Job>>(`/jobs?${params}`);
      return res.data;
    },
    staleTime: 30_000,
  });

export const useJob = (id: string) =>
  useQuery({
    queryKey: jobKeys.detail(id),
    queryFn: async () => {
      const res = await api.get(`/jobs/${id}`);
      return res.data.data.job as Job;
    },
    enabled: !!id,
  });

export const useMyJobs = (params?: { page?: number; limit?: number; status?: string }) =>
  useQuery({
    queryKey: [...jobKeys.mine(), params],
    queryFn: async () => {
      const res = await api.get('/jobs/recruiter/mine', { params });
      return res.data as PaginatedResponse<Job>;
    },
  });

// ── Mutations ──
export const useCreateJob = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<Job>) => api.post('/jobs', data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: jobKeys.mine() });
      toast.success('Job posted successfully!');
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to create job');
    },
  });
};

export const useUpdateJob = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Job> }) =>
      api.put(`/jobs/${id}`, data),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: jobKeys.mine() });
      qc.invalidateQueries({ queryKey: jobKeys.detail(id) });
      toast.success('Job updated!');
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to update job');
    },
  });
};

export const useUpdateJobStatus = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      api.patch(`/jobs/${id}/status`, { status }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: jobKeys.mine() });
      toast.success('Status updated!');
    },
  });
};

export const useDeleteJob = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete(`/jobs/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: jobKeys.mine() });
      toast.success('Job deleted.');
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to delete job');
    },
  });
};
