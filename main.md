Company Connection — How It Works & Module-by-Module Plan
Part 1: How the Website Works (Big Picture)
The platform connects students preparing for placements, employees/mentors who support interview preparation, and companies/recruiters who publish opportunities and manage recruitment.
The user's journey
•	Student opens the website and sees the Home page with platform information, placement resources and Login/Registeroptions.
•	Student registers, verifies the account if verification is enabled, completes the profile and adds education, skills, projects andplacement preferences.
•	Student uploads a resume. The system extracts its text and can generate an AI-based resume review with improvementsuggestions.
•	Student explores verified companies and job/internship openings, checks eligibility and submits an application.
•	AI Recommendation suggests relevant jobs, skills to learn, question sets and preparation activities using profile and resumeinformation.
•	Student uses the AI Chatbot for placement-related doubts, accesses the Question Bank and reads Interview Experiences.
•	Student books or joins a Mock Interview with an employee/mentor and receives feedback on performance.
•	Student joins scheduled Live Sessions such as interview workshops, company talks or doubt-clearing sessions.
•	Gamification records learning activity, points, badges and progress to encourage consistent preparation.
•	Employee/mentor manages assigned sessions, conducts mock interviews, shares feedback and contributes questions orexperiences.
•	Company/recruiter manages its company profile, posts openings, reviews applications and updates recruitment status.
•	Admin verifies employee/company accounts, manages users and platform content, and monitors reports, feedback and activity.
The main system components
Part	Role	Suggested technology
Frontend	Pages, dashboards, forms and user interaction	React.js + Tailwind CSS
Backend	Authentication, APIs, business logic, AI integration and permissions	Node.js + Express.js
Database	Users, profiles, jobs, applications, sessions, reviews and activity	MongoDB + Mongoose
AI services	Chatbot, resume analysis and personalized recommendations	AI API; optional Python service
Overall flow: Browser → React Frontend → Express Backend → MongoDB / AI services / file storage / notification service.
The frontend should communicate with the backend through APIs. The backend validates requests, checks user roles and permissions, accesses the database and calls AI services. Secret API keys must remain on the backend and must never be exposed in frontend code.
 
Part 2: Required Modules — Module-by-Module Plan
The following 13 modules form the proposed core scope of Company Connection. Some functions are shared across roles; access should be controlled by role-based permissions.
Module 1 — Student Module
Purpose: Manage the student's placement profile and preparation activities.
•	Student registration/profile: name, email, phone, college, course, semester, graduation year, CGPA/percentage, skills, projects and location.
•	Profile completion: edit personal, academic and professional details; show a profile-completion indicator.
•	Resume: upload, replace and view resume; keep the latest resume linked to the student's account.
•	Placement dashboard: show recommended jobs, application status, upcoming mock interviews, live sessions and preparation progress.
•	Job activity: browse openings, view eligibility, save jobs and apply.
•	Preparation: access chatbot, question bank, interview experiences, mock interviews and learning recommendations.
Data stored: StudentProfile (userId, college, course, semester, graduationYear, marks, skills, projects, location, preferences, profileCompletion); resume references and student activity records.
Important: A student must only be able to view or edit their own private profile, resume and applications.
 
Module 2 — Employee / Mentor Module
Purpose: Allow employees, mentors, interviewers or coordinators to support student preparation.
•	Employee profile: name, email, designation, organization, experience, expertise and professional skills.
•	Role-based capabilities: mentor, interviewer, session host, question contributor or placement coordinator.
•	Mock interview management: view assigned requests, accept/decline, schedule, conduct and submit feedback.
•	Live session management: create or host approved sessions, share joining details and attendance.
•	Contribution: add interview questions, share interview experiences and preparation resources, subject to review.
•	Dashboard: upcoming sessions, pending feedback and contribution history.
Data stored: EmployeeProfile (userId, designation, organization, experience, expertise, employeeType, verificationStatus) and related session/feedback records.
Important: Employee accounts should be verified before receiving privileged interviewer or recruiter permissions.
 
Module 3 — Authentication & Authorization Module
Purpose: Secure account creation, login and access according to user roles.
•	Registration: collect required details and select an allowed account type (student or employee); company/recruiter access may be linked to a verified organization.
•	Login/logout: email and password login, secure session/token handling and logout.
•	Password security: hash passwords with bcrypt; never store plain-text passwords.
•	Forgot/reset password: issue a time-limited reset token and verify it before allowing a new password.
•	Email verification: verify email ownership through a one-time link or code.
•	Role-based access control: student, employee/mentor, recruiter/company and admin permissions.
•	Account safety: validation, rate limiting, secure cookies/token handling and account status checks.
Data stored: Users (name, email, passwordHash, phone, role, isVerified, status, createdAt); optional RefreshTokens/Sessions and LoginLogs.
Important: Every protected backend API must verify identity and permission. Hiding a button in React alone is not security.
 
Module 4 — Company & Job Management Module
Purpose: Represent organizations on the platform and manage placement opportunities.
•	Company profile: company name, logo, website, industry, description, location, contact details and organization email/domain.
•	Recruiter access: approved employees can manage the company profile and openings assigned to them.
•	Job creation: title, role, description, skills, eligibility, degree/branch, graduation year, CGPA/marks criteria, location, work mode, salary/stipend and deadline.
•	Job lifecycle: draft, pending approval, published, paused, closed or archived.
•	Student view: search/filter openings, view details, save jobs and apply before deadline.
•	Recruitment dashboard: view applicants and update application stages.
Data stored: Companies (name, logo, website, industry, description, address, contact, verificationStatus); Jobs (companyId, recruiterId, title, description, skills, eligibility, deadline, status).
Important: Only authorized recruiters should create or edit jobs for their company. Admin approval can be required before publication.
 
Module 5 — Verification Module
Purpose: Build trust by checking employee and company accounts before granting sensitive access.
•	Company verification: collect organization email/domain, website and supporting details/documents.
•	Employee verification: verify work email, organization association and submitted details.
•	Admin review: show pending requests with submitted information and review notes.
•	Status: pending, approved, rejected or needs-more-information.
•	Notifications: inform the applicant when verification status changes.
•	Audit trail: record reviewer, decision, reason and timestamp.
Data stored: Verifications (userId/companyId, verificationType, submittedData, documentUrls, status, reviewedBy, reviewNotes, submittedAt, reviewedAt).
Important: Do not expose identity documents publicly. Restrict document access to authorized reviewers and store files securely.
 
Module 6 — AI Chatbot Module
Purpose: Provide an interactive assistant for placement and interview-preparation questions.
•	Chat interface: student types a question and receives a response in a conversation view.
•	Placement support: explain interview rounds, HR questions, technical concepts, aptitude topics and job descriptions.
•	Context-aware help: use permitted profile or selected job context when relevant.
•	Conversation history: save and reopen previous chats; allow users to delete their own conversations.
•	Safety and boundaries: show that AI responses may be incorrect; avoid claiming guaranteed placement outcomes.
•	Fallback: display a friendly error if the AI service is unavailable.
Data stored: Conversations (userId, title, createdAt) and ChatMessages (conversationId, sender, message, timestamp, metadata).
Important: Call the AI provider from the backend only. Apply usage limits and avoid sending unnecessary personal information.
 
Company Connection — Module Plan (continued)
Module 7 — AI Recommendation Module
Purpose: Suggest relevant jobs and preparation activities based on student information.
•	Job recommendations: compare student skills, education, preferences and eligibility with published job requirements.
•	Skill-gap analysis: identify skills mentioned in a job description but missing from the student's profile/resume.
•	Preparation plan: suggest topics, question sets and practice activities for a target role.
•	Reason for recommendation: show matched skills, eligibility match and areas to improve.
•	Refresh: update suggestions when profile, resume or job listings change.
•	Feedback: allow students to mark recommendations useful/not useful.
Data stored: Recommendations (userId, jobId, matchScore, matchedSkills, missingSkills, reasons, suggestedActions, generatedAt, feedback).
Important: Treat scores as guidance, not a guarantee. Use transparent matching rules and do not invent eligibility facts.
 
Module 8 — Resume Reviewer Module
Purpose: Help students understand and improve their resumes for target roles.
•	Resume upload: accept PDF/DOCX with file type and size validation.
•	Text extraction: extract education, skills, projects, experience and certifications where possible.
•	AI review: assess clarity, structure, role relevance, measurable achievements and missing sections.
•	Suggestions: provide section-wise improvement points and keyword suggestions based on a selected job description.
•	Score/report: show a clearly explained review summary and actionable recommendations.
•	History: keep previous reviews so the student can compare improvements.
Data stored: Resumes (userId, fileUrl, fileName, parsedText, uploadedAt); ResumeReviews (resumeId, jobId, score, strengths, issues, suggestions, createdAt).
Important: The review is advisory. Do not fabricate experience, skills or achievements in suggested resume content.
 
Module 9 — Mock Interview Module
Purpose: Let students practise interviews and receive structured feedback.
•	Request/schedule: student chooses role, interview type, preferred date/time and available interviewer.
•	Interview types: technical, HR, behavioural or role-specific.
•	Conduct session: interviewer asks questions; student responds through the agreed session method.
•	Feedback: rate answer relevance, clarity, communication, technical correctness and confidence where assessable.
•	Improvement plan: provide strengths, areas to improve and recommended practice topics.
•	Status tracking: requested, accepted, scheduled, completed, cancelled or no-show.
Data stored: MockInterviews (studentId, interviewerId, role, interviewType, scheduledAt, status, meetingLink); InterviewFeedback (mockInterviewId, ratings, strengths, improvements, notes).
Important: Keep feedback private to the student and authorized interviewer/admin. Do not record audio/video without clear consent.
 
Module 10 — Interview Experience Module
Purpose: Build a searchable library of real interview experiences shared by students or employees.
•	Submit experience: company, job role, interview date/year, rounds and difficulty level.
•	Round-wise details: aptitude, coding, technical, managerial and HR rounds, where applicable.
•	Questions and tips: allow contributors to share questions, preparation strategy and lessons learned.
•	Moderation: admin reviews submissions for relevance, privacy and inappropriate content.
•	Search/filter: filter by company, role, year, round or difficulty.
•	Engagement: helpful vote, bookmark and report content.
Data stored: InterviewExperiences (authorId, companyId/companyName, role, year, rounds, questions, tips, difficulty, moderationStatus, createdAt); ExperienceReactions.
Important: Ask contributors not to publish confidential interview material or personal information about interviewers.
 
Module 11 — Question Bank Module
Purpose: Organize practice questions for technical, aptitude, HR and role-specific preparation.
•	Categories: programming, DSA, DBMS, SQL, OOP, operating systems, networking, aptitude and HR.
•	Question details: question text, options if MCQ, correct answer, explanation, difficulty and tags.
•	Practice mode: topic-wise practice, random questions and timed quizzes.
•	Result: calculate score, correct/incorrect answers and time taken.
•	Progress: save attempted questions and identify weak topics.
•	Admin/mentor tools: add, edit, approve or archive questions.
Data stored: Questions (text, type, options, answer, explanation, category, topic, difficulty, tags, createdBy, status); QuizAttempts (userId, questionIds, answers, score, duration).
Important: Restrict answer keys to the backend until a question is submitted, where required for quiz integrity.
 
Module 12 — Live Session Module
Purpose: Schedule and manage group learning events, workshops and company interaction sessions.
•	Create session: title, description, host, topic, date/time, duration, capacity and joining link.
•	Session types: company pre-placement talk, technical workshop, mock group discussion and doubt-clearing session.
•	Registration: students register, cancel and view upcoming sessions.
•	Reminders: notify registered students before the session.
•	Attendance: host/admin marks attendance and can share approved resources afterward.
•	Session status: draft, scheduled, live, completed or cancelled.
Data stored: LiveSessions (title, description, hostId, sessionType, startTime, duration, capacity, meetingLink, status); SessionRegistrations (sessionId, studentId, attendanceStatus).
Important: Use an approved meeting provider/link. Protect private meeting links and manage capacity and time zones carefully.
 
Module 13 — Gamification & Progress Module
Purpose: Encourage regular preparation and help students track their learning progress.
•	Points: award points for approved activities such as completing profile, practising questions or attending sessions.
•	Badges: achievements for milestones such as completing a mock interview or a practice streak.
•	Streaks: track consecutive days of meaningful learning activity.
•	Progress dashboard: show questions attempted, mock interviews completed, sessions attended and skills practised.
•	Leaderboard: optional ranking among students, with privacy controls.
•	Rules: define point values and prevent duplicate or fraudulent reward claims.
Data stored: UserPoints (userId, points, reason, referenceId, createdAt); Badges (name, description, criteria, icon); UserBadges (userId, badgeId, earnedAt); ActivityLogs.
Important: Gamification should reward learning and participation, not promise or imply placement success.
 
 Company Connection — Database, Build & Deployment
Part 3: Database Collections Overview (MongoDB)
Recommended database name: company_connection. Use MongoDB with Mongoose models. Keep common login identity in Users and store role-specific details in separate profile collections.
Collection	Holds	Key fields (examples)
users	Login identity and permissions	name, email, passwordHash, phone, role, isVerified, status
studentprofiles	Student academic/profile data	userId, college, course, semester, graduationYear, marks, skills, projects, preferences
employeeprofiles	Employee/mentor details	userId, designation, organization, experience, expertise, verificationStatus
companies	Company information	name, logo, website, industry, description, address, verificationStatus
jobs	Placement opportunities	companyId, recruiterId, title, skills, eligibility, deadline, status
applications	Student applications	studentId, jobId, resumeId, appliedAt, status, recruiterNotes
verifications	Company/employee verification	userId, companyId, type, documents, status, reviewedBy
resumes	Uploaded resume files	userId, fileUrl, fileName, parsedText, uploadedAt
resumereviews	AI resume review results	resumeId, jobId, score, strengths, issues, suggestions
recommendations	Personalized job/skill suggestions	userId, jobId, matchScore, matchedSkills, missingSkills
conversations / chatmessages	Chatbot conversations	userId, conversationId, sender, message, timestamp
mockinterviews	Interview appointments	studentId, interviewerId, role, type, scheduledAt, status
interviewfeedback	Mock interview feedback	mockInterviewId, ratings, strengths, improvements
interviewexperiences	Shared interview stories	authorId, companyName, role, rounds, questions, tips, moderationStatus
questions	Question bank content	text, type, options, answer, explanation, category, difficulty
quizattempts	Practice results	userId, questionIds, answers, score, duration
livesessions	Workshops and events	hostId, title, sessionType, startTime, meetingLink, status
sessionregistrations	Student session registration	sessionId, studentId, attendanceStatus
userpoints / userbadges	Gamification records	userId, points, reason, badgeId, earnedAt
notifications	In-app alerts	userId, title, message, type, isRead, createdAt
Relationships: Users is the central identity collection. StudentProfiles and EmployeeProfiles link to Users through userId. Jobs link to Companies; Applications link Students to Jobs; MockInterviews link students and interviewers; session registrations link students to LiveSessions.
Part 4: Recommended Technology Stack
Layer	Technology	Use
Frontend	React.js, Tailwind CSS	Responsive pages, dashboards, forms and components
Backend	Node.js, Express.js	REST APIs, authentication, validation and business logic
Database	MongoDB Atlas, Mongoose	Store user, recruitment and learning data
Authentication	JWT, bcrypt	Secure login and role-based access
File handling	Multer + cloud file storage	Resume and company-logo uploads
AI	AI API; optional Python service	Chatbot, resume review and recommendations
Other services	Nodemailer, Socket.IO (when needed)	Email notifications and real-time features
Deployment	GitHub + Render or equivalent	Version control and hosting
Part 5: Build Order (What to Build First)
•	Plan requirements and roles — finalize student, employee, recruiter/company and admin permissions; draw the main user journeys.
•	Project setup — create GitHub repository, React frontend, Express backend and environment configuration.
•	MongoDB Atlas — create the database, connect Mongoose and define Users and profile models.
•	Authentication — implement registration, login, password hashing, email verification, reset password and role-based protected routes.
•	Student module — build profile, dashboard and resume upload.
•	Employee and verification modules — employee profile, company association and admin verification workflow.
•	Company and job modules — company profiles, job creation, eligibility and job listing.
•	Applications — apply to jobs, prevent duplicate applications and track application stages.
•	Question bank and interview experiences — build searchable content and admin moderation.
•	Mock interviews and live sessions — scheduling, registration, meeting details and feedback.
•	AI modules — integrate chatbot, resume review and recommendation services through backend APIs.
•	Gamification and notifications — points, badges, progress summaries and reminders.
•	Testing — test role permissions, form validation, file uploads, API errors, data relationships and mobile responsiveness.
•	Deployment — deploy frontend/backend, configure environment variables and test the live application.
