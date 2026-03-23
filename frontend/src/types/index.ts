/**
 * TypeScript types and interfaces for TalentBridge
 */
// ── Auth ──
export type Role = 'seeker' | 'recruiter';

export interface SeekerProfile {
  headline?: string;
  bio?: string;
  location?: string;
  skills: string[];
  experience: Experience[];
  education: Education[];
  resumeFile?: ResumeFile;
  linkedinUrl?: string;
  portfolioUrl?: string;
  githubUrl?: string;
  expectedSalary?: { min: number; max: number; currency: string };
  jobTypes: string[];
  availability?: string;
}

export interface RecruiterProfile {
  companyName: string;
  companyLogo?: string;
  companyWebsite?: string;
  companyDescription?: string;
  industry?: string;
  companySize?: string;
  foundedYear?: number;
  headquarters?: string;
  linkedinUrl?: string;
  twitterUrl?: string;
  jobTitle?: string;
}

export interface Experience {
  _id?: string;
  company: string;
  title: string;
  startDate: string;
  endDate?: string;
  current: boolean;
  description?: string;
}

export interface Education {
  _id?: string;
  institution: string;
  degree: string;
  field: string;
  startYear: number;
  endYear?: number;
}

export interface ResumeFile {
  filename: string;
  originalName: string;
  mimetype: string;
  size: number;
  uploadedAt: string;
}

export interface User {
  _id: string;
  email: string;
  firstName: string;
  lastName: string;
  fullName: string;
  phone?: string;
  role: Role;
  profilePhoto?: string;
  isActive: boolean;
  seekerProfile?: SeekerProfile;
  recruiterProfile?: RecruiterProfile;
  createdAt: string;
  updatedAt: string;
}

// ── Jobs ──
export type JobType = 'full-time' | 'part-time' | 'contract' | 'internship' | 'freelance';
export type ExperienceLevel = 'entry' | 'mid' | 'senior' | 'lead' | 'executive';
export type JobStatus = 'draft' | 'active' | 'paused' | 'closed';

export interface JobLocation {
  city?: string;
  state?: string;
  country?: string;
  remote: boolean;
  hybrid: boolean;
}

export interface JobSalary {
  min?: number;
  max?: number;
  currency: string;
  period: 'hourly' | 'monthly' | 'yearly';
  disclosed: boolean;
}

export interface CompanySnapshot {
  name: string;
  logo?: string;
  industry?: string;
  size?: string;
  website?: string;
}

export interface Job {
  _id: string;
  recruiter?: string;
  title: string;
  description: string;
  responsibilities: string[];
  qualifications: string[];
  niceToHave: string[];
  jobType: JobType;
  experienceLevel: ExperienceLevel;
  category: string;
  skills: string[];
  location: JobLocation;
  salary: JobSalary;
  status: JobStatus;
  applicationDeadline?: string;
  startDate?: string;
  companySnapshot: CompanySnapshot;
  viewCount: number;
  applicationCount: number;
  locationString: string;
  salaryRange: string;
  createdAt: string;
  updatedAt: string;
}

// ── Applications ──
export type ApplicationStatus =
  | 'applied'
  | 'under-review'
  | 'shortlisted'
  | 'interview'
  | 'offered'
  | 'hired'
  | 'rejected'
  | 'withdrawn';

export interface StatusHistory {
  status: ApplicationStatus;
  changedAt: string;
  note?: string;
}

export interface Application {
  _id: string;
  job: Job | string;
  seeker: User | string;
  recruiter: string;
  coverLetter?: string;
  resumeFile?: ResumeFile;
  applicantSnapshot: {
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
    headline?: string;
    skills: string[];
    location?: string;
    linkedinUrl?: string;
    portfolioUrl?: string;
  };
  status: ApplicationStatus;
  statusHistory: StatusHistory[];
  recruiterNotes?: string;
  rating?: number;
  createdAt: string;
  updatedAt: string;
}

// ── API ──
export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  errors?: { msg: string; path: string }[];
}

export interface PaginatedResponse<T> {
  success: boolean;
  message: string;
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export interface JobFilters {
  search?: string;
  jobType?: string;
  location?: string;
  remote?: boolean;
  category?: string;
  experienceLevel?: string;
  salaryMin?: number;
  salaryMax?: number;
  page?: number;
  limit?: number;
  sort?: string;
}
