# TalentBridge — Full-Stack Job Portal

A production-grade job portal connecting **Job Seekers** and **Recruiters**,
built with **Next.js 14 · Node.js · Express · MongoDB · bcryptjs · JWT**.

You can check the  Website at : https://talent-bridge-gilt.vercel.app/

---

## Architecture

```
talentbridge/
├── backend/                  # Express REST API
│   ├── src/
│   │   ├── index.js          # Server entry point
│   │   ├── config/
│   │   ├── controllers/
│   │   │   ├── auth.controller.js
│   │   │   ├── job.controller.js
│   │   │   ├── application.controller.js
│   │   │   └── user.controller.js
│   │   ├── middleware/
│   │   │   ├── auth.middleware.js      # JWT protect + role guard
│   │   │   ├── upload.middleware.js    # Multer (resume/photo/logo)
│   │   │   ├── error.middleware.js
│   │   │   └── rateLimit.middleware.js
│   │   ├── models/
│   │   │   ├── User.model.js           # bcrypt pre-save hook
│   │   │   ├── Job.model.js
│   │   │   └── Application.model.js
│   │   ├── routes/
│   │   │   ├── auth.routes.js
│   │   │   ├── user.routes.js
│   │   │   ├── job.routes.js
│   │   │   └── application.routes.js
│   │   └── utils/
│   │       ├── jwt.utils.js
│   │       └── response.utils.js
│   └── uploads/              # Stored locally (gitignored)
│       ├── resumes/
│       ├── photos/
│       └── logos/
│
└── frontend/                 # Next.js 14 App Router
    └── src/
        ├── app/
        │   ├── page.tsx                          # Home / landing
        │   ├── auth/
        │   │   ├── login/page.tsx
        │   │   └── register/page.tsx
        │   ├── jobs/
        │   │   ├── page.tsx                      # Browse + search
        │   │   └── [id]/page.tsx                 # Job detail + Apply
        │   └── dashboard/
        │       ├── layout.tsx                    # Auth guard + sidebar
        │       ├── seeker/
        │       │   ├── page.tsx                  # Overview & stats
        │       │   ├── applications/page.tsx     # Track applications
        │       │   └── profile/page.tsx          # Edit profile + resume
        │       └── recruiter/
        │           ├── page.tsx                  # Overview & stats
        │           ├── jobs/
        │           │   ├── page.tsx              # Manage listings
        │           │   ├── new/page.tsx          # Post job
        │           │   └── [id]/
        │           │       ├── page.tsx          # View candidates
        │           │       └── edit/page.tsx     # Edit job
        │           ├── applications/page.tsx     # All candidates
        │           └── profile/page.tsx          # Company profile
        ├── components/
        │   ├── ui/index.tsx        # Button, Input, Card, Badge, Avatar…
        │   ├── ui/StatusBadge.tsx
        │   ├── shared/
        │   │   ├── Navbar.tsx
        │   │   ├── DashSidebar.tsx
        │   │   └── JobCard.tsx
        │   └── recruiter/
        │       └── JobForm.tsx     # Shared create/edit form
        ├── context/
        │   └── auth.store.ts       # Zustand persisted auth store
        ├── hooks/
        │   ├── useJobs.ts          # TanStack Query job hooks
        │   ├── useApplications.ts  # Application hooks
        │   └── useProfile.ts       # Profile + upload hooks
        ├── lib/
        │   ├── api.ts              # Axios client + interceptors
        │   └── utils.ts            # cn, formatSalary, formatDate…
        └── types/index.ts          # TypeScript interfaces
```

---

## Tech Stack

| Layer       | Technology                                      |
|-------------|-------------------------------------------------|
| Frontend    | Next.js 14 (App Router), TypeScript, Tailwind   |
| State       | Zustand (auth), TanStack Query (server data)    |
| Forms       | React Hook Form + Zod validation                |
| Backend     | Node.js, Express.js                             |
| Database    | MongoDB + Mongoose ODM                          |
| Auth        | bcryptjs (salt rounds: 12) + JWT (7d expiry)    |
| File Upload | Multer → local disk storage                     |
| Security    | Helmet, CORS, express-rate-limit, input validation |

---

## Quick Start

### Prerequisites
- Node.js ≥ 18
- MongoDB running locally (`mongod`) **or** a MongoDB Atlas URI

---

### 1 — Clone & Install

```bash
git clone <repo-url> talentbridge
cd talentbridge

# Install root + both apps in one command
npm run install:all
```

---

### 2 — Configure Backend

```bash
cd backend
cp .env.example .env
```

Edit `backend/.env`:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/talentbridge
JWT_SECRET=replace_this_with_a_long_random_secret_min_32_chars
JWT_EXPIRES_IN=7d
NODE_ENV=development
CLIENT_URL=http://localhost:3000
MAX_FILE_SIZE=5242880
```

> **Generate a strong JWT secret:**
> ```bash
> node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
> ```

---

### 3 — Configure Frontend

```bash
cd frontend
cp .env.local.example .env.local
```

Edit `frontend/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_UPLOADS_URL=http://localhost:5000
```

---

### 4 — Run Both Servers

From the **root** directory:

```bash
npm run dev
```

This starts:
- **Backend** → `http://localhost:5000`
- **Frontend** → `http://localhost:3000`

Or start individually:

```bash
# Terminal 1
cd backend && npm run dev

# Terminal 2
cd frontend && npm run dev
```

---

## API Reference

### Authentication — `/api/auth`

| Method | Endpoint              | Auth | Description                       |
|--------|-----------------------|------|-----------------------------------|
| POST   | `/register`           | ✗    | Register seeker or recruiter      |
| POST   | `/login`              | ✗    | Login, returns JWT token          |
| GET    | `/me`                 | ✓    | Get current user                  |
| POST   | `/change-password`    | ✓    | Change own password               |

**Register body:**
```json
{
  "firstName": "Jane",
  "lastName": "Doe",
  "email": "jane@example.com",
  "password": "securepassword",
  "role": "seeker",
  "companyName": ""
}
```

**Login response:**
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGci...",
    "user": { "_id": "...", "email": "...", "role": "seeker" }
  }
}
```

---

### Jobs — `/api/jobs`

| Method | Endpoint                  | Auth       | Description                            |
|--------|---------------------------|------------|----------------------------------------|
| GET    | `/`                       | ✗          | Browse active jobs (paginated, filtered)|
| GET    | `/:id`                    | ✗          | Get single job detail                  |
| POST   | `/`                       | Recruiter  | Create new job listing                 |
| GET    | `/recruiter/mine`         | Recruiter  | Get own listings (all statuses)        |
| PUT    | `/:id`                    | Recruiter  | Update own job (full update)           |
| PATCH  | `/:id/status`             | Recruiter  | Change job status only                 |
| DELETE | `/:id`                    | Recruiter  | Delete job + all related applications  |

**Query params for `GET /`:**
```
?search=react&jobType=full-time&category=Engineering
 &experienceLevel=senior&remote=true
 &salaryMin=80000&salaryMax=150000
 &page=1&limit=12&sort=-createdAt
```

---

### Applications — `/api/applications`

| Method | Endpoint                  | Auth      | Description                                         |
|--------|---------------------------|-----------|-----------------------------------------------------|
| POST   | `/:jobId`                 | Seeker    | Apply to job (multipart/form-data with resume file) |
| GET    | `/seeker/mine`            | Seeker    | Get own applications                                |
| PATCH  | `/:id/withdraw`           | Seeker    | Withdraw application                                |
| GET    | `/job/:jobId`             | Recruiter | Get applicants for ONE job (owner only)             |
| GET    | `/recruiter/all`          | Recruiter | Get all applications across all own jobs            |
| PATCH  | `/:id/status`             | Recruiter | Update application status                           |
| PATCH  | `/:id/notes`              | Recruiter | Add private notes + star rating                     |

**Application Status Flow:**
```
applied → under-review → shortlisted → interview → offered → hired
                                                           ↘ rejected
                         ← withdrawn (seeker can withdraw anytime)
```

---

### Users — `/api/users`

| Method | Endpoint               | Auth      | Description                        |
|--------|------------------------|-----------|------------------------------------|
| GET    | `/profile`             | ✓         | Get own full profile               |
| PATCH  | `/profile`             | ✓         | Update own profile fields          |
| POST   | `/upload/resume`       | Seeker    | Upload/replace resume (PDF/DOC)    |
| POST   | `/upload/photo`        | ✓         | Upload profile photo               |
| POST   | `/upload/logo`         | Recruiter | Upload company logo                |
| GET    | `/resume/:filename`    | ✓         | Download resume file               |
| GET    | `/public/:id`          | ✓         | Get public profile of any user     |

---

## Security Model

### Password Security
- Passwords hashed with **bcryptjs** at **12 salt rounds**
- `password` field has `select: false` — never returned in queries
- Separate `comparePassword()` instance method on User model
- Password change requires current password verification

### JWT
- Signed with `HS256` + configurable secret (min 32 chars recommended)
- 7-day expiry (configurable via `JWT_EXPIRES_IN`)
- Attached as `Authorization: Bearer <token>` header
- Auto-intercepted by Axios on every request
- 401 responses auto-logout and redirect to login

### Authorization
- `protect` middleware validates JWT and attaches `req.user`
- `requireSeeker` / `requireRecruiter` role guards on sensitive routes
- Recruiters can **only** see applications for jobs they own
  - `Job.findOne({ _id, recruiter: req.user._id })` enforced in controller
- Resume downloads require authentication

### File Uploads
- Multer validates MIME type by file extension
- Separate size limits: 5 MB resumes, 2 MB images
- Uploaded files served as static assets via Express
- Old files cleaned up on re-upload

---

## Data Models

### User
```
email, password (hashed), role (seeker|recruiter), firstName, lastName, phone,
profilePhoto, isActive

seekerProfile: {
  headline, bio, location, skills[], experience[], education[],
  resumeFile { filename, originalName, mimetype, size },
  linkedinUrl, portfolioUrl, githubUrl, expectedSalary,
  jobTypes[], availability
}

recruiterProfile: {
  companyName, companyLogo, companyWebsite, companyDescription,
  industry, companySize, foundedYear, headquarters,
  linkedinUrl, twitterUrl, jobTitle
}
```

### Job
```
recruiter (ref User), title, description, responsibilities[],
qualifications[], niceToHave[], jobType, experienceLevel,
category, skills[], location { city, state, country, remote, hybrid },
salary { min, max, currency, period, disclosed },
status (draft|active|paused|closed), applicationDeadline,
companySnapshot { name, logo, industry, size, website },
viewCount, applicationCount
```

### Application
```
job (ref Job), seeker (ref User), recruiter (ref User),
coverLetter, resumeFile, applicantSnapshot { ...profile at apply time },
status, statusHistory[], recruiterNotes, rating (1-5),
seekerViewed, recruiterViewed
```

---

## Key Design Decisions

### Why separate seeker/recruiter roles vs separate apps?
Single app with role-based routing is simpler to maintain, share auth logic, 
and deploy. The sidebar, dashboard pages, and API guards adapt cleanly to role.

### Why local disk storage for files vs S3/GridFS?
Local Multer disk storage requires zero cloud credentials and works immediately
for development. Migrating to S3 is straightforward: swap `diskStorage` for 
`multer-s3`, update the `getFileUrl()` helper and remove the static file serve.

### Applicant snapshot on Application model
The applicant's profile details are snapshotted at apply time. This means
if a seeker updates their profile later, the recruiter still sees what the
candidate looked like when they applied — accurate historical record.

### Company snapshot on Job model
Same logic — denormalized company info on each job for fast reads without
joining the recruiter's profile on every public job list query.

---

## Deployment

### Backend (Railway / Render / Fly.io)

```bash
# Set environment variables in platform dashboard
PORT=5000
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/talentbridge
JWT_SECRET=<your-strong-secret>
CLIENT_URL=https://yourfrontenddomain.com
NODE_ENV=production
```

For file uploads in production, switch Multer storage to **AWS S3**:
```bash
npm install @aws-sdk/client-s3 multer-s3
```

### Frontend (Vercel)

```bash
# In Vercel dashboard environment variables:
NEXT_PUBLIC_API_URL=https://your-backend.railway.app/api
NEXT_PUBLIC_UPLOADS_URL=https://your-backend.railway.app
```

```bash
cd frontend && npm run build
```

---

## Environment Variables Summary

### Backend (`backend/.env`)

| Variable          | Required | Default     | Description                          |
|-------------------|----------|-------------|--------------------------------------|
| `PORT`            | No       | `5000`      | Server port                          |
| `MONGODB_URI`     | Yes      | localhost   | MongoDB connection string            |
| `JWT_SECRET`      | Yes      | —           | Min 32-char secret for signing JWTs  |
| `JWT_EXPIRES_IN`  | No       | `7d`        | Token expiry                         |
| `NODE_ENV`        | No       | development | `development` or `production`        |
| `CLIENT_URL`      | Yes      | —           | Frontend URL for CORS                |
| `MAX_FILE_SIZE`   | No       | `5242880`   | Max upload size in bytes (5 MB)      |

### Frontend (`frontend/.env.local`)

| Variable                  | Required | Description                       |
|---------------------------|----------|-----------------------------------|
| `NEXT_PUBLIC_API_URL`     | Yes      | Backend API base URL              |
| `NEXT_PUBLIC_UPLOADS_URL` | Yes      | Backend base URL for file serving |

---

## Feature Checklist

- [x] **Dual-role auth** — Seeker and Recruiter with bcrypt + JWT
- [x] **Role-based routing** — Separate dashboards, protected routes
- [x] **Job CRUD** — Create, Read, Update, Delete, status toggle
- [x] **Job listings** — Title, description, responsibilities, qualifications, location, salary range
- [x] **Job search** — Keyword, type, category, experience level, remote filter, pagination
- [x] **Job apply** — Cover letter + resume upload, one application per job per user
- [x] **Application tracking** — Seeker tracks status, can withdraw
- [x] **Candidate management** — Recruiter sees only own jobs' applicants
- [x] **Status pipeline** — applied → under-review → shortlisted → interview → offered → hired/rejected
- [x] **Recruiter notes** — Private notes + 5-star rating per applicant
- [x] **Seeker profile** — Headline, bio, skills, experience, education, links, availability
- [x] **Resume upload** — PDF/DOC stored on disk, served securely
- [x] **Company profile** — Logo, description, industry, size, headquarters
- [x] **Profile photo** — Upload for both seeker and recruiter
- [x] **Profile completeness** — Visual progress on seeker dashboard
- [x] **Applicant snapshot** — Profile captured at apply time for accuracy
- [x] **Password change** — Requires current password verification
- [x] **Rate limiting** — 200 req/15min general, 10 req/15min auth endpoints
- [x] **Input validation** — express-validator on backend, Zod + RHF on frontend
- [x] **Toast notifications** — Success/error feedback on all actions
- [x] **Pagination** — All list views with prev/next controls
- [x] **Skeleton loaders** — Shimmer placeholders while fetching
- [x] **Dark theme** — Consistent design system with Tailwind CSS variables
# TalentBridge
