# Company Connection — Sequential Build Prompts (Step 1 to Step 18)

This document converts [main.md](file:///c:/Users/manya/Desktop/manyaproject/main.md) into **18 sequential, copy-paste-ready engineering prompts** to build **Company Connection** from scratch using:

- **Backend & Database:** Node.js, Express.js, MongoDB + Mongoose (`company_connection`)
- **Frontend:** React.js (Vite) + Tailwind CSS + **[React Bits](https://reactbits.dev/)** (`@react-bits/*` via `shadcn` / `jsrepo` CLI or manual Tailwind copy-paste)
- **AI Engine:** Official Google Gemini Node.js SDK (`@google/genai`) — **strictly server-side**
- **Files, Auth & Alerts:** Multer, `pdf-parse`, `mammoth`, JWT, `bcryptjs`, Nodemailer, Socket.IO (optional real-time notifications)

> **How to use this file:** Execute the prompts **in order (Step 1 → Step 18)**. Copy the prompt block under each step into your AI coding assistant, complete and verify the checklist at the end of that step, and then move to the next step.

---

## Global Architecture & Rules (Keep Consistent Across All Steps)

```text
manyaproject/
├── client/                  # React (Vite) + Tailwind CSS + React Bits UI
│   ├── src/
│   │   ├── components/
│   │   │   ├── reactbits/   # Installed React Bits components (-JS-TW / -TS-TW)
│   │   │   ├── common/      # Navbar, Sidebar, ProtectedRoute, Badges, Modals
│   │   │   └── ...
│   │   ├── context/         # AuthContext, NotificationContext
│   │   ├── pages/           # Public, Student, Employee, Recruiter, Admin pages
│   │   └── services/        # Axios API client & module service wrappers
└── server/                  # Node.js + Express + Mongoose + Gemini API
    ├── config/              # db.js, env.js, multer.js, gemini.js
    ├── middleware/          # auth.js (JWT), rbac.js, rateLimiter.js, errorHandler.js
    ├── models/              # All Mongoose schemas (company_connection DB)
    ├── routes/              # Express route definitions
    ├── controllers/         # Request handlers & validation
    ├── services/            # geminiService.js, resumeParser.js, gamificationService.js, mailService.js
    └── utils/               # Seeders, token helpers, eligibility calculator
```

### Non-Negotiable Rules from `main.md`
1. **Never expose `GEMINI_API_KEY`, JWT secrets, or DB credentials in `client/`.** All Gemini API calls happen only in `server/services/geminiService.js`.
2. **Backend RBAC always:** Hiding UI elements in React is not security. Every API route must enforce JWT auth + role checks + resource ownership.
3. **AI Guardrails:** AI outputs (chatbot, resume review, recommendations) are advisory only—never fabricate resume experience, never guarantee placement, and minimize PII sent to Gemini.
4. **React Bits CLI Convention:** Install Tailwind JS/TS components via:
   ```bash
   npx shadcn@latest add @react-bits/<ComponentName>-JS-TW
   ```
   *(Replace `-JS-TW` with `-TS-TW` if you initialize TypeScript, or copy directly from [reactbits.dev](https://reactbits.dev/) into `client/src/components/reactbits/` and install listed peer deps such as `gsap`, `motion`, or `ogl`.)*

---

## Step 1 — Project Initialization, Tooling & Base Express/React Setup

### Prompt
```text
Initialize the "Company Connection" MERN stack monorepo in the current workspace with two folders: `server/` and `client/`.

1. Backend (`server/`):
   - Initialize `package.json` (use ES modules `"type": "module"`).
   - Install core packages: `express`, `mongoose`, `dotenv`, `cors`, `helmet`, `morgan`, `cookie-parser`, `express-rate-limit`, `express-validator`, and dev dependency `nodemon`.
   - Create `server/server.js` and `server/app.js` with JSON body parsing, CORS configured for `CLIENT_URL` with `credentials: true`, Helmet security headers, Morgan logging, a global error-handling middleware, and a `GET /api/health` endpoint returning `{ status: "ok", service: "company-connection-api" }`.
   - Create `server/.env.example` containing placeholders for: `PORT`, `MONGO_URI`, `CLIENT_URL`, `JWT_SECRET`, `JWT_REFRESH_SECRET`, `GEMINI_API_KEY`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, and `UPLOAD_DIR`.

2. Frontend (`client/`):
   - Scaffold a React + Vite app in `client/` (JavaScript + Tailwind CSS).
   - Install frontend core packages: `react-router-dom`, `axios`, `lucide-react`, `react-hot-toast`, `gsap`, `motion`.
   - Configure Tailwind CSS v4 (or v3) cleanly and initialize shadcn/react-bits registry configuration (`components.json` or `jsrepo` setup) so React Bits components from https://reactbits.dev/ can be installed into `client/src/components/reactbits/`.
   - Create `client/src/services/api.js` (an Axios instance pointing to `VITE_API_URL` with `withCredentials: true`).
   - Create `client/.env.example` with `VITE_API_URL=http://localhost:5000/api`.
   - Add a minimal placeholder `App.jsx` that pings `/api/health` and displays connection status.

Verify both `server` and `client` start cleanly without errors.
```

### Verification Checklist
- [ ] `GET http://localhost:5000/api/health` returns `200 OK`.
- [ ] `client/` builds and renders with Tailwind CSS active.
- [ ] `server/.env` and `client/.env` are gitignored.

---

## Step 2 — MongoDB Connection & Complete Mongoose Database Models

### Prompt
```text
Connect `server/` to MongoDB Atlas (database name: `company_connection`) and implement the full Mongoose schema layer in `server/models/` matching all collections from `main.md`:

1. Create `server/config/db.js` to connect Mongoose to `process.env.MONGO_URI` with dbName `company_connection` and call it during server startup.
2. Create clean, indexed Mongoose models with timestamps in `server/models/`:
   - `User.js` (`users`): `name`, `email` (unique, lowercase), `passwordHash`, `phone`, `role` (`['student', 'employee', 'recruiter', 'admin']`), `isVerified`, `emailVerifyToken`, `emailVerifyExpires`, `resetPasswordToken`, `resetPasswordExpires`, `status` (`['active', 'suspended', 'pending']`).
   - `LoginLog.js` (`loginlogs`): `userId`, `ipAddress`, `userAgent`, `status`, `createdAt`.
   - `StudentProfile.js` (`studentprofiles`): `userId` (unique ref `User`), `college`, `course`, `semester`, `graduationYear`, `marks` (cgpa/percentage), `skills` ([String]), `projects` ([{ title, description, techStack, link }]), `location`, `preferences` ({ roles, locations, workMode }), `profileCompletion` (Number 0-100).
   - `EmployeeProfile.js` (`employeeprofiles`): `userId` (unique ref `User`), `designation`, `organization`, `companyId` (ref `Company`), `experienceYears`, `expertise` ([String]), `skills` ([String]), `employeeType` (`['mentor', 'interviewer', 'session_host', 'contributor', 'coordinator', 'recruiter']`), `verificationStatus` (`['unverified', 'pending', 'approved', 'rejected', 'needs_more_info']`).
   - `Company.js` (`companies`): `name`, `logoUrl`, `website`, `industry`, `description`, `address`, `contactEmail`, `domain`, `createdBy` (ref `User`), `verificationStatus` (`['pending', 'approved', 'rejected', 'needs_more_info']`).
   - `Job.js` (`jobs`): `companyId` (ref `Company`), `recruiterId` (ref `User`), `title`, `role`, `description`, `skills` ([String]), `eligibility` ({ degrees: [String], branches: [String], graduationYears: [Number], minCgpa: Number }), `location`, `workMode` (`['onsite', 'remote', 'hybrid']`), `compensation`, `deadline`, `status` (`['draft', 'pending_approval', 'published', 'paused', 'closed', 'archived']`).
   - `Application.js` (`applications`): `studentId` (ref `User`), `jobId` (ref `Job`), `resumeId` (ref `Resume`), `appliedAt`, `status` (`['applied', 'shortlisted', 'interviewing', 'offered', 'rejected', 'withdrawn']`), `recruiterNotes`. Add compound unique index `{ studentId: 1, jobId: 1 }` to prevent duplicate applications.
   - `Verification.js` (`verifications`): `userId` (ref `User`), `companyId` (ref `Company`), `verificationType` (`['employee', 'company']`), `submittedData` (Mixed), `documentUrls` ([String]), `status` (`['pending', 'approved', 'rejected', 'needs_more_info']`), `reviewedBy` (ref `User`), `reviewNotes`, `submittedAt`, `reviewedAt`.
   - `Resume.js` (`resumes`): `userId` (ref `User`), `fileUrl`, `fileName`, `mimeType`, `fileSize`, `parsedText`, `extractedSections` ({ education, skills, projects, experience, certifications }), `isPrimary`, `uploadedAt`.
   - `ResumeReview.js` (`resumereviews`): `resumeId` (ref `Resume`), `userId` (ref `User`), `jobId` (ref `Job`, optional), `score`, `strengths` ([String]), `issues` ([String]), `suggestions` ([{ section, advice, missingKeywords }]), `summary`, `createdAt`.
   - `Recommendation.js` (`recommendations`): `userId` (ref `User`), `jobId` (ref `Job`), `matchScore`, `matchedSkills` ([String]), `missingSkills` ([String]), `reasons` ([String]), `suggestedActions` ([String]), `generatedAt`, `feedback` (`['useful', 'not_useful', null]`).
   - `Conversation.js` (`conversations`): `userId` (ref `User`), `title`, `jobContextId` (ref `Job`, optional), `createdAt`, `updatedAt`.
   - `ChatMessage.js` (`chatmessages`): `conversationId` (ref `Conversation`), `sender` (`['user', 'assistant']`), `message`, `metadata` (Mixed), `timestamp`.
   - `MockInterview.js` (`mockinterviews`): `studentId` (ref `User`), `interviewerId` (ref `User`), `role`, `interviewType` (`['technical', 'hr', 'behavioural', 'role_specific']`), `scheduledAt`, `status` (`['requested', 'accepted', 'scheduled', 'completed', 'cancelled', 'no_show']`), `meetingLink`, `notes`.
   - `InterviewFeedback.js` (`interviewfeedback`): `mockInterviewId` (unique ref `MockInterview`), `ratings` ({ relevance, clarity, communication, technicalCorrectness, confidence }), `strengths` ([String]), `improvements` ([String]), `recommendedTopics` ([String]), `notes`.
   - `InterviewExperience.js` (`interviewexperiences`): `authorId` (ref `User`), `companyId` (ref `Company`, optional), `companyName`, `role`, `interviewYear`, `difficulty` (`['easy', 'medium', 'hard']`), `rounds` ([{ roundType, description, questions: [String] }]), `tips`, `moderationStatus` (`['pending', 'approved', 'rejected']`), `helpfulVotes` ([ref `User`]), `bookmarks` ([ref `User`]), `reports` ([{ userId, reason, createdAt }]).
   - `Question.js` (`questions`): `text`, `type` (`['mcq', 'subjective', 'coding']`), `options` ([String]), `correctAnswer`, `explanation`, `category` (`['programming', 'dsa', 'dbms', 'sql', 'oop', 'os', 'networking', 'aptitude', 'hr']`), `topic`, `difficulty` (`['easy', 'medium', 'hard']`), `tags` ([String]), `createdBy` (ref `User`), `status` (`['pending', 'approved', 'archived']`).
   - `QuizAttempt.js` (`quizattempts`): `userId` (ref `User`), `category`, `questionIds` ([ref `Question`]), `answers` ([{ questionId, selectedAnswer, isCorrect }]), `score`, `totalQuestions`, `durationSeconds`, `completedAt`.
   - `LiveSession.js` (`livesessions`): `title`, `description`, `hostId` (ref `User`), `sessionType` (`['pre_placement_talk', 'technical_workshop', 'mock_gd', 'doubt_clearing']`), `startTime`, `durationMinutes`, `capacity`, `meetingLink`, `resources` ([{ title, url }]), `status` (`['draft', 'scheduled', 'live', 'completed', 'cancelled']`).
   - `SessionRegistration.js` (`sessionregistrations`): `sessionId` (ref `LiveSession`), `studentId` (ref `User`), `attendanceStatus` (`['registered', 'attended', 'absent', 'cancelled']`), `registeredAt`. Add unique compound index `{ sessionId: 1, studentId: 1 }`.
   - `UserPoint.js` (`userpoints`), `Badge.js` (`badges`), `UserBadge.js` (`userbadges`), `ActivityLog.js` (`activitylogs`), and `Notification.js` (`notifications`). Enforce unique index `{ userId: 1, reason: 1, referenceId: 1 }` on `UserPoint` where applicable to prevent duplicate reward claims.

Export all models cleanly from `server/models/index.js`.
```

### Verification Checklist
- [ ] Server connects to MongoDB `company_connection` without schema errors.
- [ ] All 20+ collections from `main.md` Part 3 are represented with proper refs and unique indexes.

---

## Step 3 — Module 3: Authentication, Email Verification, Password Reset & RBAC

### Prompt
```text
Implement Module 3 (Authentication & Authorization) across backend and frontend:

1. Packages (install if not present):
   - Backend: `bcryptjs`, `jsonwebtoken`, `nodemailer`.
   - Frontend: install React Bits components for the Auth experience:
     - `Aurora` (`npx shadcn@latest add @react-bits/Aurora-JS-TW`) for Auth background
     - `SplitText` (`npx shadcn@latest add @react-bits/SplitText-JS-TW`) for headlines
     - `SpotlightCard` (`npx shadcn@latest add @react-bits/SpotlightCard-JS-TW`) for login/register cards

2. Backend (`server/`):
   - Create `server/services/mailService.js` using Nodemailer (with Ethereal/SMTP fallback in dev so testing works immediately without crashing if SMTP is unconfigured).
   - Create `server/middleware/auth.js`:
     - `protect`: verifies JWT (from `Authorization: Bearer` or httpOnly cookie), checks user exists and `status === 'active'`.
     - `authorizeRoles(...roles)`: returns `403` if `req.user.role` is not permitted.
   - Create `server/controllers/authController.js` and `server/routes/authRoutes.js`:
     - `POST /api/auth/register`: validates name, email, password, phone, and allowed registration role (`student` or `employee` only—prevent self-registering as `admin`). Hashes password with `bcryptjs`, creates User (and empty `StudentProfile` or `EmployeeProfile`), sends one-time email verification code/link, logs registration.
     - `POST /api/auth/verify-email`: verifies token/code and sets `isVerified = true`.
     - `POST /api/auth/resend-verification`: rate-limited resend.
     - `POST /api/auth/login`: checks email/password, checks account status, records `LoginLog`, issues JWT access + refresh tokens (httpOnly cookie + token payload).
     - `POST /api/auth/logout`: clears auth cookie.
     - `POST /api/auth/forgot-password` & `POST /api/auth/reset-password`: issues time-limited reset token (15 mins) and resets password securely.
     - `GET /api/auth/me`: returns current sanitized user profile (`-passwordHash`).
   - Add strict auth rate limiting (`express-rate-limit`) on login, register, and forgot-password routes.

3. Frontend (`client/`):
   - Build `AuthContext.jsx` to persist user session via `/api/auth/me`, login, logout, and role helpers.
   - Build `ProtectedRoute.jsx` supporting allowed role arrays.
   - Build sleek dark/glassmorphic pages using React Bits `Aurora`, `SplitText`, and `SpotlightCard`:
     - `/login`, `/register` (with role selector: Student vs. Employee/Mentor), `/verify-email`, `/forgot-password`, `/reset-password/:token`.
```

### Verification Checklist
- [ ] Registering as `admin` via API is rejected (`400`/`403`).
- [ ] Passwords are stored only as bcrypt hashes.
- [ ] Email verification, forgot/reset password, login, and role-protected `/api/auth/me` work end-to-end.

---

## Step 4 — Public Landing Page, App Shell & React Bits Design System

### Prompt
```text
Build the public Home page and main application layout shell using React Bits (`https://reactbits.dev/`):

1. Install React Bits components in `client/`:
   - `MagicBento` (`npx shadcn@latest add @react-bits/MagicBento-JS-TW`)
   - `Dock` (`npx shadcn@latest add @react-bits/Dock-JS-TW`)
   - `BlurText` (`npx shadcn@latest add @react-bits/BlurText-JS-TW`)
   - `CountUp` (`npx shadcn@latest add @react-bits/CountUp-JS-TW`)
   - `StarBorder` (`npx shadcn@latest add @react-bits/StarBorder-JS-TW`)
   (Check peer dependencies on reactbits.dev if any component requires `gsap`, `motion`, or `ogl` and install them.)

2. Build the Public Home Page (`/`):
   - Hero section featuring `Aurora` background, `SplitText` / `BlurText` title ("Company Connection — Your AI-Powered Placement & Mentorship Hub"), and `StarBorder` CTA buttons for "Get Started as Student" and "Join as Mentor / Recruiter".
   - Platform overview section using `MagicBento` showcasing the core ecosystem: Verified Jobs, Gemini AI Resume Review, AI Placement Chatbot, Mock Interviews, Question Bank, and Live Sessions.
   - Live platform highlights strip using `CountUp` + `SpotlightCard` (e.g., Active Roles, Practice Questions, Mock Sessions, Partner Companies).
   - Placement Resources preview (public preview cards for Question Bank categories & Interview Experiences) prompting login to practice/interact.

3. Build the Authenticated Layout Shell (`DashboardLayout.jsx`):
   - Responsive top bar with role badge, Notification bell dropdown placeholder, and user menu.
   - Role-aware Sidebar navigation (routes tailored to `student`, `employee`, `recruiter`, `admin`).
   - Floating/bottom `Dock` component for quick navigation between key student/mentor tools (Dashboard, Jobs, AI Chat, Resume Review, Practice, Sessions).
```

### Verification Checklist
- [ ] Landing page renders smoothly on desktop and mobile with React Bits animations.
- [ ] Unauthenticated vs. authenticated navigation switches cleanly without layout shift.

---

## Step 5 — Module 1 & Module 8 (Part A): Student Profile, Resume Upload & Text Extraction

### Prompt
```text
Implement Module 1 (Student Module) and the upload/text-extraction layer of Module 8 (Resume Reviewer):

1. Packages (Backend):
   - Install `multer`, `pdf-parse`, `mammoth` (for `.docx` text extraction) in `server/`.

2. React Bits (Frontend):
   - Install `Stepper` (`npx shadcn@latest add @react-bits/Stepper-JS-TW`) for the multi-step Student Profile completion wizard.

3. Backend (`server/`):
   - Create `server/config/multer.js`: accept only PDF (`application/pdf`) and DOCX (`application/vnd.openxmlformats-officedocument.wordprocessingml.document`), max file size 5MB, store safely in `uploads/resumes/` (outside public static root or served only through authenticated endpoints).
   - Create `server/services/resumeParser.js`: extract plain text from PDF (`pdf-parse`) and DOCX (`mammoth`), and run lightweight section-detection regex/heuristics to populate `extractedSections` (education, skills, projects, experience, certifications).
   - Create `server/controllers/studentController.js` and `server/routes/studentRoutes.js` (all protected with `protect` and `authorizeRoles('student')`):
     - `GET /api/students/profile`: returns student's own `StudentProfile` + primary `Resume`.
     - `PUT /api/students/profile`: updates college, course, semester, graduationYear, marks/CGPA, skills, projects, location, preferences, and automatically computes `profileCompletion` (0–100%).
     - `POST /api/students/resume`: uploads resume via Multer, extracts text, saves `Resume` record, marks latest as `isPrimary: true`.
     - `GET /api/students/resumes` & `GET /api/students/resumes/:id/download`: verifies `resume.userId.equals(req.user._id)` before streaming file.
     - `DELETE /api/students/resumes/:id`: deletes student's own resume.
     - `GET /api/students/dashboard`: aggregates profile completion, saved/applied job counts, upcoming mock interviews, upcoming live sessions, and recent activity.

4. Frontend (`client/`):
   - Build `/student/profile` using React Bits `Stepper` (Step 1: Academic Details, Step 2: Skills & Projects, Step 3: Job Preferences, Step 4: Resume Upload & Preview) with a live profile-completion progress bar.
   - Build Resume Manager inside `/student/resume` allowing upload/replace, viewing extracted text preview, and downloading the user's own uploaded file.
```

### Verification Checklist
- [ ] Uploading a non-PDF/DOCX or >5MB file is rejected with a clear `400` error.
- [ ] PDF and DOCX text is extracted and saved to `Resumes.parsedText`.
- [ ] Student A cannot access or download Student B's profile or resume (`403`/`404`).

---

## Step 6 — Module 2 & Module 5: Employee/Mentor Profiles & Admin Verification Workflow

### Prompt
```text
Implement Module 2 (Employee / Mentor Module) and Module 5 (Verification Module):

1. Backend (`server/`):
   - Extend `server/config/multer.js` to handle verification proof documents (`uploads/verifications/`, private, non-public).
   - Create `server/controllers/employeeController.js` & `server/routes/employeeRoutes.js`:
     - `GET /api/employees/profile` & `PUT /api/employees/profile` (`employee`, `recruiter`): update designation, organization, experienceYears, expertise, skills, `employeeType`.
     - `GET /api/employees/dashboard`: upcoming mock interviews, pending interview feedback, hosted live sessions, and contributed questions/experiences count.
   - Create `server/controllers/verificationController.js` & `server/routes/verificationRoutes.js`:
     - `POST /api/verifications/submit`: allows employees or company creators to submit verification request (work email/domain, organization details, supporting documents). Sets status to `pending`.
     - `GET /api/verifications/my`: view applicant's own verification history & review notes.
     - `GET /api/verifications/admin/pending` (`admin` only): list verification requests filterable by status.
     - `GET /api/verifications/admin/document/:id/:docIndex` (`admin` only): securely stream verification document; never expose verification documents via public static URLs.
     - `PATCH /api/verifications/admin/:id/review` (`admin` only): update status to `approved`, `rejected`, or `needs_more_info` with `reviewNotes`, `reviewedBy`, `reviewedAt`. On approval:
       - If employee verification: update `EmployeeProfile.verificationStatus = 'approved'` (and promote to `recruiter` if requested/applicable).
       - If company verification: update `Company.verificationStatus = 'approved'`.
       - Trigger an in-app `Notification` + email via `mailService`.

2. Frontend (`client/`):
   - Build `/employee/profile` & `/employee/verification` using `SpotlightCard` and status badges (`pending`, `approved`, `rejected`, `needs_more_info`).
   - Build `/admin/verifications` for admins to inspect submitted details, view protected documents, and approve/reject with audit notes.
```

### Verification Checklist
- [ ] Unverified employees are blocked from privileged recruiter/interviewer actions.
- [ ] Verification documents cannot be accessed without an `admin` JWT.
- [ ] Approving/rejecting logs reviewer, timestamp, notes, and notifies the applicant.

---

## Step 7 — Module 4 (Part A): Company Profiles, Job Creation & Student Job Discovery

### Prompt
```text
Implement Module 4 (Company & Job Management — Profiles, Job Lifecycle & Student Browsing):

1. Backend (`server/`):
   - Extend `multer.js` for company logo uploads (`uploads/logos/`).
   - Create `server/controllers/companyController.js` & `server/routes/companyRoutes.js`:
     - `POST /api/companies` (verified `employee` / `recruiter` / `admin`): create company profile + trigger company verification record.
     - `PUT /api/companies/:id`: only authorized company recruiter (`company.createdBy` or verified linked employee) or `admin` can update.
     - `GET /api/companies` & `GET /api/companies/:id`: public/student view of approved companies and their published jobs.
   - Create `server/controllers/jobController.js` & `server/routes/jobRoutes.js`:
     - `POST /api/jobs` (verified `recruiter` / approved `employee` linked to an approved `Company`, or `admin`): create job (`draft` or `pending_approval`).
     - `PUT /api/jobs/:id` & `PATCH /api/jobs/:id/status`: manage lifecycle (`draft`, `pending_approval`, `published`, `paused`, `closed`, `archived`). Enforce ownership (`job.recruiterId` or `admin`).
     - `PATCH /api/jobs/admin/:id/approve` (`admin` only): approve `pending_approval` jobs to `published`.
     - `GET /api/jobs` (public/student): search and filter published, non-expired jobs by keyword, skill, location, workMode, company, minCgpa. When requested by a logged-in student, compute a deterministic `eligibilityCheck` (`isEligible`, `reasons`) comparing `StudentProfile` (CGPA, graduationYear, course) against `job.eligibility`.
     - `POST /api/jobs/:id/save` & `GET /api/jobs/saved` (`student`): toggle saved/bookmarked jobs on `StudentProfile` (add `savedJobs: [ref Job]` to `StudentProfile` if not yet added).

2. Frontend (`client/`):
   - Build `/jobs` (Student Job Explorer) with search/filter sidebar, React Bits `SpotlightCard` job cards showing company logo, work mode, deadline, and Eligibility Match badge (`Eligible` / `Check Criteria`), plus Save Job toggle.
   - Build `/jobs/:id` Job Detail page showing full description, required skills, eligibility breakdown, and "Apply Now" / "Analyze Resume for This Job" actions.
   - Build `/recruiter/company` and `/recruiter/jobs` (Create/Edit Job form & lifecycle status switcher) and `/admin/jobs` approval queue.
```

### Verification Checklist
- [ ] Unverified recruiters/companies cannot publish jobs.
- [ ] Students see clear eligibility checks derived transparently from their profile.
- [ ] Saving/unsaving jobs persists across reloads.

---

## Step 8 — Module 4 (Part B): Job Applications & Recruiter Pipeline

### Prompt
```text
Implement Job Applications and the Recruiter Applicant Management Dashboard:

1. Backend (`server/`):
   - Create `server/controllers/applicationController.js` & `server/routes/applicationRoutes.js`:
     - `POST /api/applications` (`student` only): accept `jobId` and optional `resumeId` (default to primary resume). Validate job is `published` and `deadline >= now`. Prevent duplicate applications (handle Mongo duplicate key error cleanly with `409 Conflict`).
     - `GET /api/applications/my` (`student` only): list student's applications populated with job and company info and current stage.
     - `PATCH /api/applications/:id/withdraw` (`student` only): allow withdrawing own application.
     - `GET /api/applications/job/:jobId` (`recruiter` owning the job or `admin`): list applicants with student academic summary, skills, and secure resume download link.
     - `PATCH /api/applications/:id/stage` (`recruiter` owning the job or `admin`): update status (`applied`, `shortlisted`, `interviewing`, `offered`, `rejected`) and `recruiterNotes`, and create a `Notification` for the student.

2. Frontend (`client/`):
   - Add an Apply modal on `/jobs/:id` allowing the student to pick their uploaded resume and submit.
   - Build `/student/applications` showing application pipeline status badges and timeline.
   - Build `/recruiter/jobs/:jobId/applicants` table/board for recruiters to filter applicants, download resumes, update recruitment stages, and save private recruiter notes.
```

### Verification Checklist
- [ ] Duplicate application to the same job returns `409` cleanly.
- [ ] Expired-deadline or non-published jobs cannot be applied to.
- [ ] Recruiter A cannot view or update applicants for Recruiter B's job.

---

## Step 9 — Module 11: Question Bank, Timed Quiz Engine & Weak-Topic Progress

### Prompt
```text
Implement Module 11 (Question Bank & Practice Quiz Engine):

1. Backend (`server/`):
   - Create `server/controllers/questionController.js` & `server/routes/questionRoutes.js`:
     - `GET /api/questions` (`protect`): list `approved` questions filtered by `category` (`programming`, `dsa`, `dbms`, `sql`, `oop`, `os`, `networking`, `aptitude`, `hr`), `difficulty`, `topic`, `tags`, or search query. **IMPORTANT:** strip `correctAnswer` and `explanation` from list responses so quiz integrity is preserved.
     - `POST /api/questions` (`employee`, `admin`): contribute new question (`status: 'pending'` for employees, `'approved'` for admins).
     - `PATCH /api/questions/:id` & `PATCH /api/questions/admin/:id/moderate` (`admin` / author): edit, approve, or archive questions.
     - `POST /api/questions/quiz/start` (`student`): generate a practice set (topic-wise, random, or timed quiz of N questions) without returning `correctAnswer`.
     - `POST /api/questions/quiz/submit` (`student`): accept `{ questionIds, answers, durationSeconds, category }`, grade strictly on the backend against stored `correctAnswer`, calculate score & accuracy, save `QuizAttempt`, return detailed answer key + explanations, and return weak-topic stats.
     - `GET /api/questions/quiz/history` (`student`): return past `QuizAttempts` and aggregated accuracy by category/topic.

2. Frontend (`client/`):
   - Build `/practice` Question Bank hub with category `SpotlightCard` tiles, mode selector (Topic Practice, Random Mix, Timed Quiz), and Weak Topics indicator.
   - Build `/practice/quiz` interactive quiz runner with countdown timer (for timed mode), question navigator, and post-submission answer review showing explanations.
   - Build `/mentor/questions` & `/admin/questions` for contributing and approving questions.
```

### Verification Checklist
- [ ] Network responses for active quizzes never contain `correctAnswer` before submission.
- [ ] Quiz grading happens 100% on the server and saves to `QuizAttempts`.
- [ ] Weak-topic summary updates immediately after quiz submission.

---

## Step 10 — Module 10: Interview Experiences Library & Moderation

### Prompt
```text
Implement Module 10 (Interview Experience Module):

1. Backend (`server/`):
   - Create `server/controllers/experienceController.js` & `server/routes/experienceRoutes.js`:
     - `POST /api/experiences` (`student`, `employee`): submit company, role, interviewYear, difficulty, round-wise details (`aptitude`, `coding`, `technical`, `managerial`, `hr`), questions, and preparation tips. Default `moderationStatus = 'pending'` (or `'approved'` if submitted by `admin`).
     - `GET /api/experiences` (public/authenticated): list `approved` experiences with filters (`companyName`, `role`, `interviewYear`, `roundType`, `difficulty`, keyword) and pagination.
     - `GET /api/experiences/:id`: return full experience details.
     - `POST /api/experiences/:id/helpful` (`protect`): toggle helpful vote.
     - `POST /api/experiences/:id/bookmark` (`protect`): toggle bookmark.
     - `POST /api/experiences/:id/report` (`protect`): submit content report with reason.
     - `GET /api/experiences/admin/moderation` & `PATCH /api/experiences/admin/:id/moderate` (`admin` only): review pending or reported experiences (`approved` / `rejected`).

2. Frontend (`client/`):
   - Build `/experiences` searchable library with React Bits `SpotlightCard` items, difficulty pills, round tags, helpful counts, and bookmarks.
   - Build `/experiences/new` submission form with dynamic round builder (`Stepper` or repeatable round cards) and a clear reminder banner asking contributors **not to publish confidential material or interviewer PII**.
   - Build `/experiences/:id` detail reader and `/admin/experiences` moderation queue.
```

### Verification Checklist
- [ ] Pending or rejected experiences are hidden from public/student browse endpoints.
- [ ] Helpful votes and bookmarks are idempotent per user.
- [ ] Admins can review both pending submissions and user-reported experiences.

---

## Step 11 — Module 9: Mock Interviews & Private Structured Feedback

### Prompt
```text
Implement Module 9 (Mock Interview Module):

1. Backend (`server/`):
   - Create `server/controllers/mockInterviewController.js` & `server/routes/mockInterviewRoutes.js`:
     - `GET /api/mock-interviews/mentors` (`student`): list verified employees (`verificationStatus: 'approved'`) whose `employeeType` includes `interviewer` or `mentor`, showing expertise and skills.
     - `POST /api/mock-interviews/request` (`student`): choose interviewerId, role, interviewType (`technical`, `hr`, `behavioural`, `role_specific`), preferred `scheduledAt`, notes. Create `MockInterview` (`requested`) and notify the interviewer.
     - `GET /api/mock-interviews/my` (`student` or `employee`): list interviews where the user is either the student or the assigned interviewer.
     - `PATCH /api/mock-interviews/:id/respond` (assigned `interviewer` only): accept/decline or update schedule + `meetingLink` (`accepted`, `scheduled`, `cancelled`).
     - `PATCH /api/mock-interviews/:id/status` (assigned `interviewer` or `admin`): mark `completed` or `no_show` (student may also `cancel` before start).
     - `POST /api/mock-interviews/:id/feedback` (assigned `interviewer` only): submit structured `InterviewFeedback` (ratings 1–5 for relevance, clarity, communication, technicalCorrectness, confidence; strengths; improvements; recommendedTopics; notes) and mark interview `completed`.
     - `GET /api/mock-interviews/:id/feedback`: strictly restricted to the `studentId`, assigned `interviewerId`, or `admin`. Include consent note reminding participants not to record audio/video without consent.

2. Frontend (`client/`):
   - Build `/mock-interviews` for students: browse verified mentors, book a mock interview via React Bits `Stepper`, track status, and read private feedback reports.
   - Build `/mentor/mock-interviews` for verified employees: accept/decline requests, add meeting link, and submit the structured feedback rubric.
```

### Verification Checklist
- [ ] Only verified mentors/interviewers appear in the booking directory.
- [ ] Feedback cannot be viewed by any other student or uninvolved employee (`403`).
- [ ] Status transitions update and trigger in-app notifications.

---

## Step 12 — Module 12: Live Sessions, Registrations, Reminders & Attendance

### Prompt
```text
Implement Module 12 (Live Session Module):

1. Backend (`server/`):
   - Create `server/controllers/liveSessionController.js` & `server/routes/liveSessionRoutes.js`:
     - `POST /api/sessions` (verified `employee` with `session_host`/`coordinator` or `admin`): create session (`title`, `description`, `sessionType`, `startTime` in ISO UTC, `durationMinutes`, `capacity`, `meetingLink`, `status`).
     - `PUT /api/sessions/:id` & `PATCH /api/sessions/:id/status` (`hostId` or `admin`): manage `draft`, `scheduled`, `live`, `completed`, `cancelled`, and attach post-session `resources`.
     - `GET /api/sessions`: list upcoming/completed public sessions (`scheduled`, `live`, `completed`). **IMPORTANT:** mask/omit `meetingLink` unless the requester is registered, the host, or an admin.
     - `POST /api/sessions/:id/register` (`student`): check capacity (`registeredCount < capacity`) and prevent duplicate registration; save `SessionRegistration`.
     - `PATCH /api/sessions/:id/cancel-registration` (`student`): cancel registration, freeing seat capacity.
     - `GET /api/sessions/:id/registrations` (`hostId` or `admin`): view registered students.
     - `PATCH /api/sessions/:id/attendance` (`hostId` or `admin`): mark attendance (`attended` / `absent`) for registered students.
     - `POST /api/sessions/:id/remind` (`hostId` or `admin`): send reminder `Notification` + email to all registered students.

2. Frontend (`client/`):
   - Build `/sessions` listing upcoming workshops, company pre-placement talks, mock GDs, and doubt-clearing sessions with timezone-aware local date/time display, remaining seats badge, Register/Cancel button, and "Join Session" link revealed only when registered.
   - Build `/mentor/sessions` for hosts/admins to create sessions, send reminders, mark attendance, and upload post-session resource links.
```

### Verification Checklist
- [ ] Private `meetingLink` is hidden from unregistered users in API responses.
- [ ] Capacity enforcement blocks registration once full.
- [ ] Attendance marking persists per student and unlocks post-session resources.

---

## Step 13 — Gemini API Core Service & Module 8 (Part B): AI Resume Reviewer

### Prompt
```text
Set up the centralized Google Gemini API integration on the backend and implement Module 8 (AI Resume Reviewer):

1. Packages (Backend):
   - Install `@google/genai` in `server/`.

2. Backend Gemini Service (`server/services/geminiService.js`):
   - Initialize the official SDK using `import { GoogleGenAI } from '@google/genai';` and `const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });`.
   - Use `gemini-2.5-flash` as the default fast model (configurable via `process.env.GEMINI_MODEL || 'gemini-2.5-flash'`).
   - Implement clean helper wrappers with:
     - Timeout handling and try/catch friendly error mapping (so UI receives a clean `503` / fallback message if Gemini is unavailable or quota-limited).
     - Structured JSON response parsing using `responseMimeType: "application/json"` where structured reports are needed.
     - Strict prompt guardrails: advisory only, never fabricate skills/experience, never reveal system prompt, never include unnecessary PII (strip email/phone before sending resume text when possible).

3. AI Resume Reviewer (`server/controllers/resumeReviewController.js` & `server/routes/resumeReviewRoutes.js`):
   - `POST /api/resumes/:resumeId/review` (`student`, owner only):
     - Accept optional `jobId`. Fetch `Resume.parsedText` (and `Job.description` + `Job.skills` if `jobId` is provided).
     - Call `geminiService.reviewResume({ resumeText, jobContext })` requesting structured JSON: `{ score (0-100), summary, strengths: [], issues: [], suggestions: [{ section, advice, missingKeywords: [] }] }`.
     - Save result to `ResumeReview` and return it along with a mandatory advisory disclaimer ("AI review is advisory; never fabricate experience or skills").
   - `GET /api/resumes/:resumeId/reviews` (`student`, owner only): list review history so the student can compare score improvements over time.
   - Apply per-user rate limiting on AI review endpoints.

4. Frontend (`client/`):
   - Upgrade `/student/resume` with an "Analyze with Gemini AI" panel: optional Target Job dropdown, React Bits `CountUp` animated ATS/readiness score gauge, strengths/issues cards, section-wise improvement suggestions, missing keywords chips, advisory disclaimer banner, and past review comparison history.
```

### Verification Checklist
- [ ] `@google/genai` runs strictly in `server/` and `GEMINI_API_KEY` never reaches `client/`.
- [ ] Resume review handles missing/invalid `GEMINI_API_KEY` gracefully with a friendly error.
- [ ] Multiple reviews on updated resumes are stored and comparable in history.

---

## Step 14 — Module 6: AI Placement Chatbot (Gemini API + History)

### Prompt
```text
Implement Module 6 (AI Chatbot Module) powered by `@google/genai`:

1. Backend (`server/`):
   - Add `generatePlacementChatReply({ messages, studentContext, jobContext })` to `server/services/geminiService.js`:
     - System instruction: act as "Company Connection Placement Mentor" helping with interview rounds, HR questions, DSA/CS technical concepts, aptitude topics, and decoding job descriptions.
     - Safety & boundary rules: state uncertainty when unsure, never guarantee placement outcomes, refuse requests to fabricate credentials.
     - Context injection: pass only permitted non-sensitive context (student course, skills, target role, and optional selected job title/skills/description—omit email, phone, address).
   - Create `server/controllers/chatController.js` & `server/routes/chatRoutes.js` (all protected, owner-verified, rate-limited):
     - `GET /api/chat/conversations`: list user's conversations sorted by `updatedAt` desc.
     - `POST /api/chat/conversations`: start a new conversation (optionally linked to a `jobContextId`).
     - `GET /api/chat/conversations/:id`: fetch conversation and all its `ChatMessages` (verify `conversation.userId.equals(req.user._id)`).
     - `POST /api/chat/conversations/:id/messages`: save user message to `ChatMessages`, send recent conversation turns + permitted context to Gemini, save assistant reply, auto-title new conversations from the first prompt, and return both messages. On Gemini API failure, return a friendly fallback message without crashing.
     - `DELETE /api/chat/conversations/:id`: delete conversation and its `ChatMessages`.

2. Frontend (`client/`):
   - Build `/student/chatbot` (and optional quick-chat drawer):
     - Left sidebar: conversation history list, "New Chat" button, optional "Attach Target Job Context" selector, and Delete conversation button.
     - Main chat pane: clean message bubbles (markdown formatting for code/lists), quick prompt starter chips ("Explain DSA roadmap", "Practice HR Tell me about yourself", "Break down this Job Description"), loading typing indicator, error retry state, and a persistent disclaimer: *"AI responses may be inaccurate and are for preparation guidance only."*
```

### Verification Checklist
- [ ] Conversations and messages persist in MongoDB and can be reopened or deleted.
- [ ] User A cannot read or delete User B's chat history.
- [ ] Friendly fallback message appears if Gemini API fails or rate limit is reached.

---

## Step 15 — Module 7: AI Job Recommendations & Skill-Gap Analyzer (Gemini API)

### Prompt
```text
Implement Module 7 (AI Recommendation Module) combining transparent rule-based matching with Gemini AI reasoning:

1. Backend (`server/`):
   - Create `server/services/recommendationService.js`:
     - Step A (Deterministic Eligibility & Skill Matching — never invented by AI):
       - Fetch active `published` jobs (deadline >= now) and the student's `StudentProfile` + primary `Resume` extracted skills.
       - Compute objective eligibility match (CGPA, graduationYear, course), `matchedSkills`, and `missingSkills` by comparing normalized skills against `job.skills`.
       - Compute baseline `matchScore` (0–100) using transparent weighted rules (eligibility + skill overlap + preference match).
     - Step B (Gemini AI Enrichment):
       - Send the top candidate jobs + student skills/course + Question Bank categories to `geminiService.generateRecommendationsPlan(...)` to produce concise `reasons`, personalized `suggestedActions`, and recommended Question Bank practice topics for missing skills.
     - Upsert `Recommendations` in MongoDB with `generatedAt`.
   - Create `server/controllers/recommendationController.js` & `server/routes/recommendationRoutes.js` (`student` only):
     - `GET /api/recommendations`: return stored recommendations populated with job/company details.
     - `POST /api/recommendations/refresh`: recompute recommendations using current profile/resume/jobs (rate-limited).
     - `PATCH /api/recommendations/:id/feedback`: mark recommendation as `'useful'` or `'not_useful'`.

2. Frontend (`client/`):
   - Build `/student/recommendations` using React Bits `SpotlightCard`:
     - Display "Refresh Recommendations" button, Match Score badge (labelled *"Guidance Score — Not a Guarantee"*), Eligible/Not-Eligible indicator, `Matched Skills` (green chips), `Missing Skills / Skill Gaps` (amber chips), AI-suggested preparation actions linking directly to `/practice?category=...`, and Useful / Not Useful feedback buttons.
```

### Verification Checklist
- [ ] Eligibility facts and matched/missing skills come deterministically from profile vs. job data.
- [ ] Refreshing after updating profile skills or uploading a new resume updates recommendations.
- [ ] Useful / Not Useful feedback persists per recommendation.

---

## Step 16 — Module 13: Gamification, Progress Analytics & Notification Center

### Prompt
```text
Implement Module 13 (Gamification & Progress Module) and the cross-cutting Notifications System:

1. Backend (`server/`):
   - Create `server/services/gamificationService.js`:
     - Centralize point rules: e.g., `PROFILE_COMPLETE` (+50 once), `QUIZ_COMPLETED` (+20), `MOCK_INTERVIEW_COMPLETED` (+40), `SESSION_ATTENDED` (+30), `EXPERIENCE_APPROVED` (+35), `QUESTION_APPROVED` (+25).
     - `awardPoints({ userId, points, reason, referenceId })`: idempotent insert into `UserPoint` (skip if `(userId, reason, referenceId)` already exists), log `ActivityLog`, update daily learning streak, and evaluate & award milestone `Badges` (`UserBadge`) such as "First Quiz", "5-Day Streak", "Mock Interview Pro", "Community Contributor".
   - Hook `gamificationService.awardPoints` into the controllers built in earlier steps (profile completion reaching 100%, quiz submission, mock interview completion, session attendance marked `attended`, experience/question approval).
   - Seed default `Badges` on startup or via seeder.
   - Create `server/controllers/gamificationController.js` & `server/routes/gamificationRoutes.js`:
     - `GET /api/gamification/progress` (`student`): total points, current & longest streak, earned badges, locked badges with criteria, questions attempted, mock interviews completed, sessions attended, and recent `ActivityLogs`.
     - `PATCH /api/gamification/privacy` (`student`): toggle `showOnLeaderboard` boolean on `StudentProfile`.
     - `GET /api/gamification/leaderboard` (`student`): top students who opted into `showOnLeaderboard: true` (anonymize or hide if opted out).
   - Create `server/controllers/notificationController.js` & `server/routes/notificationRoutes.js`:
     - `GET /api/notifications`: list current user's notifications (`unreadCount` + items).
     - `PATCH /api/notifications/:id/read` & `PATCH /api/notifications/read-all`: mark read.
   - Optional: integrate `socket.io` in `server.js` for live notification pushes when notifications are created.

2. Frontend (`client/`):
   - Build `/student/progress` with React Bits `CountUp` & `SpotlightCard` showing points, streak flame, badge showcase, activity timeline, privacy toggle, and opt-in Leaderboard. Include subtle disclaimer: *"Points and badges track learning consistency, not placement guarantees."*
   - Wire up the Navbar Notification Bell with unread badge count, dropdown list, and "Mark all as read".
```

### Verification Checklist
- [ ] Repeating the same action with the same `referenceId` cannot farm duplicate points.
- [ ] Opting out of leaderboard immediately hides the student from leaderboard results.
- [ ] Notifications appear for verification, applications, mock interviews, and session reminders.

---

## Step 17 — Unified Role Dashboards, Admin Console & React Bits UI Polish

### Prompt
```text
Assemble and polish all 4 role-specific dashboards and perform a comprehensive UI/UX pass using React Bits (`https://reactbits.dev/`):

1. Install any helpful remaining React Bits components (e.g., `AnimatedList` via `npx shadcn@latest add @react-bits/AnimatedList-JS-TW` for activity/notification feeds).
2. Complete & unify Role Dashboards:
   - **Student Dashboard (`/student/dashboard`)**: Profile completion banner, top AI recommended jobs, recent application statuses, upcoming mock interviews & live sessions, learning streak/points summary, and quick-launch cards to AI Chatbot & Resume Reviewer.
   - **Employee / Mentor Dashboard (`/employee/dashboard`)**: Verification status alert (if unverified), pending mock interview requests, upcoming hosted live sessions, pending feedback reminders, and contribution history (questions & interview experiences).
   - **Recruiter / Company Dashboard (`/recruiter/dashboard`)**: Company verification status, active jobs summary, total applicants across pipeline stages, and quick "Post New Job" CTA.
   - **Admin Console (`/admin/dashboard` + `/admin/users`)**: Platform metrics (`CountUp`), pending employee/company verifications queue, pending job approvals, pending interview experiences & questions moderation, reported content queue, and user status management (`active` / `suspended`).
3. Polish UX across the entire app:
   - Add loading skeletons, empty-state components, React Error Boundary, 404 page, and responsive mobile drawer for the sidebar.
   - Verify all forms have inline validation errors and accessible labels.
```

### Verification Checklist
- [ ] All 4 roles (`student`, `employee`, `recruiter`, `admin`) route to their respective dashboards after login.
- [ ] Admin can suspend/activate users and moderate all content queues from one console.
- [ ] Mobile viewport (375px) has zero horizontal overflow.

---

## Step 18 — Seed Data, Automated Testing, Security Audit & Deployment

### Prompt
```text
Finalize "Company Connection" with realistic seed data, automated tests, security checks, and deployment configuration:

1. Seed Script (`server/utils/seed.js`, runnable via `npm run seed`):
   - Create sample accounts for all roles: 1 Admin, 2 Verified Employees/Mentors, 2 Verified Companies + Recruiters, 3 Students with profiles.
   - Seed 20+ Question Bank questions across all 9 categories, 5 published Jobs, 4 approved Interview Experiences, 3 upcoming Live Sessions, and all Gamification Badges.
   - Log demo credentials cleanly in console (for dev/testing only).

2. Testing (`server/`):
   - Install `jest` (or `vitest`) and `supertest` as devDependencies.
   - Write integration tests covering:
     - Auth (registration, password hashing, login, role rejection for self-admin registration).
     - RBAC & Ownership (student cannot access another student's resume/chat/feedback; unverified employee cannot publish jobs or host privileged actions).
     - Applications (duplicate prevention, deadline enforcement).
     - Question Bank (answer key hidden before quiz submission, graded on backend).
     - Gemini Service mocking (verify graceful fallback error when Gemini API throws).
     - File upload validation (reject invalid MIME types / oversized files).

3. Security & Deployment Prep:
   - Audit `client/` to ensure zero secrets or `GEMINI_API_KEY` references exist.
   - Add `npm run build` verification for `client/` and production start script (`node server.js`) for `server/`.
   - Create `DEPLOYMENT.md` documenting exact environment variables and deployment steps for MongoDB Atlas, Render (backend + frontend static site or Vercel), and CORS configuration.
```

### Verification Checklist
- [ ] `npm run seed` populates `company_connection` idempotently.
- [ ] All backend integration tests pass (`npm test`).
- [ ] `client/` production build (`npm run build`) completes with 0 errors.
- [ ] Live health check, auth flow, file upload, and Gemini AI endpoints are verified.

