# TalentBridge — System Design & Function Reference

This document explains the architecture, data flow, and every function in the TalentBridge job portal.

---

## Architecture Overview

```
┌─────────────────┐         ┌─────────────────┐         ┌─────────────────┐
│   Next.js       │  HTTP   │   Express.js    │  ODM    │   MongoDB       │
│   Frontend      │ ──────► │   Backend API   │ ──────► │   Database      │
│   (React)       │  REST   │   (Node.js)     │ Mongoose│                 │
└─────────────────┘         └─────────────────┘         └─────────────────┘
       │                              │
       │ Zustand + TanStack Query     │ JWT + bcrypt
       ▼                              ▼
  Local state / Auth             File storage (Multer)
```

**Flow:** User interacts with Next.js pages → API calls via Axios → Express routes → Controllers → Mongoose models → MongoDB. Responses flow back; JWT is sent in `Authorization` header for protected routes.

---

## Backend — File-by-File

### `backend/src/index.js` — Application Entry Point

| Purpose | What it does |
|---------|--------------|
| **Bootstrap** | Loads env vars, mounts Express, connects MongoDB, starts HTTP server |
| **Middleware** | Helmet (security headers), CORS, Morgan (logging), JSON body parser |
| **Static files** | Serves `/uploads` for resumes, photos, logos |
| **Rate limiting** | 200 req/15min on all `/api` routes |
| **Routes** | Mounts auth, users, jobs, applications under `/api/*` |
| **Health check** | `GET /api/health` returns server status |
| **404** | Returns JSON for unknown routes |
| **Error handler** | Catches unhandled errors, returns consistent error JSON |

---

### `backend/src/utils/response.utils.js` — API Response Helpers

| Function | Purpose |
|----------|---------|
| `sendSuccess(res, data, message, statusCode)` | Sends `{ success: true, message, data }` with given status |
| `sendError(res, message, statusCode, errors)` | Sends `{ success: false, message, errors? }` |
| `sendPaginated(res, data, pagination, message)` | Sends paginated list with `{ success, message, data, pagination }` |

---

### `backend/src/utils/jwt.utils.js` — JWT Utilities

| Function | Purpose |
|----------|---------|
| `generateToken(payload)` | Creates signed JWT with expiry (default 7d) |
| `verifyToken(token)` | Verifies and decodes JWT; throws if invalid/expired |
| `createTokenPayload(user)` | Builds `{ id, email, role }` from user doc for token |

---

### `backend/src/middleware/error.middleware.js` — Global Error Handler

| Function | Purpose |
|----------|---------|
| `errorHandler(err, req, res, next)` | Express error middleware. Maps Mongoose ValidationError, duplicate key (11000), CastError to proper HTTP status and JSON. Adds `errors` array for validation; `stack` in development. |

---

### `backend/src/middleware/auth.middleware.js` — Authentication & Authorization

| Function | Purpose |
|----------|---------|
| `protect(req, res, next)` | Reads `Authorization: Bearer <token>`, verifies JWT, loads user, attaches to `req.user`. Returns 401 if missing/invalid/expired. |
| `requireRole(...roles)` | Factory that returns middleware. Checks `req.user.role`; 403 if not in allowed roles. |
| `requireSeeker` | Shorthand for `requireRole('seeker')` |
| `requireRecruiter` | Shorthand for `requireRole('recruiter')` |

---

### `backend/src/middleware/rateLimit.middleware.js` — Rate Limiting

| Export | Purpose |
|--------|---------|
| `apiLimiter` | 200 requests per 15 min for general API |
| `authLimiter` | 10 requests per 15 min for auth routes; skips successful requests |

---

### `backend/src/middleware/upload.middleware.js` — File Upload (Multer)

| Export | Purpose |
|--------|---------|
| `ensureDir(dir)` | Creates directory recursively if it doesn't exist |
| `uploadResume` | Multer instance: stores in `uploads/resumes`, accepts PDF/DOC/DOCX, max 5MB |
| `uploadPhoto` | Multer instance: stores in `uploads/photos`, JPG/PNG/WEBP, max 2MB |
| `uploadLogo` | Multer instance: stores in `uploads/logos`, same as photo |
| `handleUpload(uploadFn)` | Wraps Multer to catch errors and return JSON instead of HTML |

---

### `backend/src/models/User.model.js` — User Schema

**Fields:** email, password (hashed), role (seeker|recruiter), firstName, lastName, phone, profilePhoto, isActive, seekerProfile (headline, bio, skills, experience, education, resumeFile, links, etc.), recruiterProfile (companyName, logo, website, industry, etc.)

| Method/Hook | Purpose |
|-------------|---------|
| `pre('save')` | Hashes password with bcrypt (12 rounds) before saving |
| `comparePassword(candidate)` | Instance method: bcrypt.compare for login |
| `toSafeObject()` | Returns user without password for API responses |
| `fullName` (virtual) | firstName + lastName |

---

### `backend/src/models/Job.model.js` — Job Schema

**Fields:** recruiter, title, description, responsibilities, qualifications, skills, jobType, experienceLevel, category, location, salary, status (draft|active|paused|closed), companySnapshot, viewCount, applicationCount

| Virtual | Purpose |
|---------|---------|
| `locationString` | "Remote" or "City, State, Country" for display |
| `salaryRange` | Formatted salary string or "Not disclosed" / "Competitive" |

---

### `backend/src/models/Application.model.js` — Application Schema

**Fields:** job, seeker, recruiter, coverLetter, resumeFile, applicantSnapshot, status (applied→hired/rejected/withdrawn), statusHistory, recruiterNotes, rating, seekerViewed, recruiterViewed

**Indexes:** Unique (job, seeker) to prevent duplicate applications.

---

### `backend/src/controllers/auth.controller.js` — Authentication

| Function | Endpoint | Purpose |
|----------|----------|---------|
| `register` | POST /register | Validates input, checks email uniqueness, creates User (with recruiterProfile if role=recruiter), returns JWT + user |
| `login` | POST /login | Finds user by email, verifies password, returns JWT + user |
| `getMe` | GET /me | Returns current user from `req.user` |
| `changePassword` | POST /change-password | Verifies current password, sets new (hashed via pre-save) |

---

### `backend/src/controllers/user.controller.js` — User Profile & Uploads

| Function | Endpoint | Purpose |
|----------|----------|---------|
| `getProfile` | GET /profile | Returns own full profile |
| `updateProfile` | PATCH /profile | Updates firstName, lastName, phone + role-specific fields (seekerProfile or recruiterProfile) |
| `uploadResume` | POST /upload/resume | Replaces seeker resume, deletes old file |
| `uploadPhoto` | POST /upload/photo | Replaces profile photo |
| `uploadLogo` | POST /upload/logo | Sets company logo for recruiter |
| `downloadResume` | GET /resume/:filename | Serves resume file; checks owner or recruiter |
| `getPublicProfile` | GET /public/:id | Returns user profile (no password, no resume file) for viewing applicants |

---

### `backend/src/controllers/job.controller.js` — Jobs

| Function | Endpoint | Purpose |
|----------|----------|---------|
| `buildCompanySnapshot(recruiter)` | — | Helper: extracts company info for denormalized job display |
| `createJob` | POST / | Creates job, sets recruiter, companySnapshot |
| `getCategoryCounts` | GET /category-counts | Aggregates active jobs by category; returns counts object |
| `getPublicJobs` | GET / | Filters active jobs by search, jobType, location, category, experienceLevel, salary; paginated |
| `getJobById` | GET /:id | Returns job, increments viewCount |
| `getMyJobs` | GET /recruiter/mine | Recruiter's jobs, paginated, filterable by status |
| `updateJob` | PUT /:id | Full update; refreshes companySnapshot |
| `updateJobStatus` | PATCH /:id/status | Changes status only |
| `deleteJob` | DELETE /:id | Deletes job and all applications |

---

### `backend/src/controllers/application.controller.js` — Applications

| Function | Endpoint | Purpose |
|----------|----------|---------|
| `applyToJob` | POST /:jobId | Validates job active, not own, not already applied; creates application with applicantSnapshot; increments job.applicationCount |
| `getSeekerApplications` | GET /seeker/mine | Seeker's applications with populated job |
| `getJobApplications` | GET /job/:jobId | Applicants for one job (recruiter must own job); marks recruiterViewed |
| `getRecruiterAllApplications` | GET /recruiter/all | All applications across recruiter's jobs; filter by status, jobId |
| `updateApplicationStatus` | PATCH /:id/status | Updates status, appends to statusHistory |
| `withdrawApplication` | PATCH /:id/withdraw | Seeker withdraws; decrements job count |
| `updateNotes` | PATCH /:id/notes | Recruiter sets notes and rating |

---

## Frontend — File-by-File

### `frontend/src/lib/api.ts` — Axios Client

| Export | Purpose |
|--------|---------|
| `api` | Axios instance: baseURL from env, 15s timeout, attaches JWT from localStorage on request, clears token and redirects to login on 401 |
| `UPLOADS_URL` | Base URL for uploaded files |
| `getFileUrl(path)` | Converts relative path to full URL |

---

### `frontend/src/lib/utils.ts` — Utilities

| Function | Purpose |
|----------|---------|
| `cn(...inputs)` | Merges Tailwind classes with clsx + tailwind-merge |
| `formatSalary(min, max, currency, period)` | Returns formatted string e.g. "$80k – $150k/yr" |
| `getInitials(name)` | Returns first 2 letters e.g. "JD" |
| `formatDate(dateStr)` | Relative ("2 days ago") or formatted date |
| `STATUS_CONFIG` | Maps status keys to label + Tailwind color classes |

---

### `frontend/src/context/auth.store.ts` — Auth State (Zustand)

| State/Method | Purpose |
|--------------|---------|
| `user`, `token`, `isAuthenticated` | Current user and auth state |
| `login(email, password)` | POST /auth/login, stores token in localStorage + Zustand |
| `register(data)` | POST /auth/register, same |
| `logout()` | Clears token and user |
| `updateUser(user)` | Updates user in state |
| `fetchMe()` | GET /auth/me, refreshes user |

Persisted to `localStorage` under key `tb_auth`.

---

### `frontend/src/hooks/useJobs.ts` — Job Data (TanStack Query)

| Hook | Purpose |
|------|---------|
| `useCategoryCounts()` | Fetches job counts per category for homepage |
| `usePublicJobs(filters)` | Fetches paginated job list with filters |
| `useJob(id)` | Fetches single job |
| `useMyJobs(params)` | Recruiter's jobs |
| `useCreateJob()` | Mutation: create job |
| `useUpdateJob()` | Mutation: update job |
| `useUpdateJobStatus()` | Mutation: change status |
| `useDeleteJob()` | Mutation: delete job |

---

### `frontend/src/hooks/useApplications.ts` — Application Data

| Hook | Purpose |
|------|---------|
| `useMySeekerApplications(params)` | Seeker's applications |
| `useJobApplications(jobId, params)` | Applicants for one job |
| `useRecruiterApplications(params)` | All recruiter applications |
| `useApply()` | Mutation: apply to job |
| `useWithdraw()` | Mutation: withdraw |
| `useUpdateAppStatus()` | Mutation: update status |
| `useUpdateNotes()` | Mutation: update notes/rating |

---

### `frontend/src/hooks/useProfile.ts` — Profile & Uploads

| Hook | Purpose |
|------|---------|
| `useProfile()` | Fetches own profile via /auth/me |
| `useUpdateProfile()` | Mutation: PATCH profile |
| `useUploadResume()` | Mutation: upload resume, refetches profile |
| `useUploadPhoto()` | Mutation: upload photo |
| `useUploadLogo()` | Mutation: upload logo |

---

### `frontend/src/components/ui/index.tsx` — UI Components

Reusable components: Button, Input, Textarea, Select, Card, Badge, Avatar, Spinner, Divider, EmptyState, StatCard, TagsInput, ListInput. Each accepts standard props (className, etc.) and renders styled elements.

---

### `frontend/src/components/ui/StatusBadge.tsx` — Status Display

Renders application/job status with color from `STATUS_CONFIG`.

---

### `frontend/src/components/shared/Navbar.tsx` — Top Navigation

Shows logo, nav links (Jobs, Dashboard), and Sign in / User menu (with logout).

---

### `frontend/src/components/shared/DashSidebar.tsx` — Dashboard Sidebar

Role-based nav: Seeker (Overview, Applications, Profile) or Recruiter (Overview, Jobs, Applications, Profile).

---

### `frontend/src/components/shared/JobCard.tsx` — Job Summary Card

Displays job title, company, salary, location, skills, status; uses `locationString`/`salaryRange` when available. Click handler for navigation.

---

### `frontend/src/components/recruiter/JobForm.tsx` — Job Create/Edit Form

Form with Zod validation: title, description, responsibilities, qualifications, skills, jobType, experienceLevel, category, location, salary. Used by both new and edit pages.

---

### `frontend/src/app/layout.tsx` — Root Layout

Wraps app with QueryClientProvider and Toaster.

---

### `frontend/src/app/page.tsx` — Homepage

Hero, search bar (keyword + location), stats section, category grid (with real counts), featured jobs, CTA for signup.

---

### `frontend/src/app/auth/login/page.tsx` — Login Page

Form: email, password. Calls `auth.store.login`, redirects to dashboard.

---

### `frontend/src/app/auth/register/page.tsx` — Registration

Form: firstName, lastName, email, password, role, companyName (if recruiter). Calls `auth.store.register`.

---

### `frontend/src/app/jobs/page.tsx` — Job Listings

Search + filters (job type, category, experience, location, remote). Syncs filters from URL. Renders JobCards, pagination.

---

### `frontend/src/app/jobs/[id]/page.tsx` — Job Detail

Shows full job info, Apply button (opens form with cover letter + resume). Handles already-applied state.

---

### `frontend/src/app/dashboard/layout.tsx` — Dashboard Wrapper

Auth guard: redirects to login if not authenticated. Renders DashSidebar + children.

---

### `frontend/src/app/dashboard/seeker/page.tsx` — Seeker Overview

Profile completeness, recent applications, quick links.

---

### `frontend/src/app/dashboard/seeker/applications/page.tsx` — My Applications

List of applications with status filter, withdraw button.

---

### `frontend/src/app/dashboard/seeker/profile/page.tsx` — Seeker Profile Edit

Form for personal info, seeker profile, resume upload.

---

### `frontend/src/app/dashboard/recruiter/page.tsx` — Recruiter Overview

Stats (active jobs, applicants), recent jobs and applications.

---

### `frontend/src/app/dashboard/recruiter/jobs/page.tsx` — My Jobs

List of recruiter's jobs with status, actions (Candidates, Edit, Delete).

---

### `frontend/src/app/dashboard/recruiter/jobs/new/page.tsx` — Create Job

JobForm for new job.

---

### `frontend/src/app/dashboard/recruiter/jobs/[id]/page.tsx` — Job Candidates

Job header + candidate list + detail panel (notes, status, rating).

---

### `frontend/src/app/dashboard/recruiter/jobs/[id]/edit/page.tsx` — Edit Job

JobForm pre-filled with existing job.

---

### `frontend/src/app/dashboard/recruiter/applications/page.tsx` — All Applications

Paginated list of all applications across jobs; filter by status.

---

### `frontend/src/app/dashboard/recruiter/profile/page.tsx` — Company Profile

Form for recruiter profile fields.

---

## Data Flow Summary

1. **Auth:** Register/Login → JWT stored in localStorage + Zustand → Axios interceptor adds `Authorization` header.
2. **Jobs:** usePublicJobs/useMyJobs fetch from API → TanStack Query caches → components render.
3. **Applications:** Apply uses FormData (cover letter + resume) → API creates Application → invalidates queries.
4. **Profile:** useProfile fetches /auth/me; updates and uploads PATCH/POST → refetch.
5. **Files:** Multer saves to disk; served at `/uploads/*`; frontend uses `getFileUrl()` for full URLs.

---

## Security Summary

- Passwords: bcrypt, 12 rounds.
- JWT: HS256, 7-day expiry.
- Role-based routes: requireSeeker, requireRecruiter.
- Rate limiting on API and auth.
- Resume download: owner or recruiter only.
- Recruiter sees only applications for their jobs.
