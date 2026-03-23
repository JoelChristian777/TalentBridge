/**
 * API Client — Axios instance with JWT attachment and 401 handling
 */
import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

/** Axios instance: attaches JWT from localStorage, 15s timeout, redirects to login on 401 */
export const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
  withCredentials: false,
  timeout: 15000,
});

/** Adds Authorization: Bearer <token> to every request when token exists */
api.interceptors.request.use(
  (config) => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('tb_token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

/** On 401: clears token, redirects to /auth/login (except when already on auth page) */
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && typeof window !== 'undefined') {
      const path = window.location.pathname;
      if (!path.includes('/auth')) {
        localStorage.removeItem('tb_token');
        window.location.href = '/auth/login';
      }
    }
    return Promise.reject(error);
  }
);

/** Base URL for uploaded files (resumes, photos, logos) */
export const UPLOADS_URL =
  process.env.NEXT_PUBLIC_UPLOADS_URL || 'http://localhost:5000';

/** Converts relative path (e.g. /uploads/photos/xxx.jpg) to full URL */
export const getFileUrl = (path: string) => {
  if (!path) return '';
  if (path.startsWith('http')) return path;
  return `${UPLOADS_URL}${path}`;
};
