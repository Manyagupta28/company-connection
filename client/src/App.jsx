import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/common/ProtectedRoute';
import { ErrorBoundary } from './components/common/UI';

import HomePage from './pages/HomePage';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import VerifyEmailPage from './pages/auth/VerifyEmailPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';
import ResetPasswordPage from './pages/auth/ResetPasswordPage';

import StudentDashboard from './pages/student/StudentDashboard';
import StudentProfilePage from './pages/student/StudentProfilePage';
import ResumeManagerPage from './pages/student/ResumeManagerPage';
import JobsPage from './pages/student/JobsPage';
import JobDetailPage from './pages/student/JobDetailPage';
import ApplicationsPage from './pages/student/ApplicationsPage';
import RecommendationsPage from './pages/student/RecommendationsPage';
import ChatbotPage from './pages/student/ChatbotPage';
import PracticeHubPage from './pages/student/PracticeHubPage';
import QuizRunnerPage from './pages/student/QuizRunnerPage';
import ProgressPage from './pages/student/ProgressPage';

import ExperiencesPage from './pages/shared/ExperiencesPage';
import NewExperiencePage from './pages/shared/NewExperiencePage';
import MockInterviewsPage from './pages/shared/MockInterviewsPage';
import LiveSessionsPage from './pages/shared/LiveSessionsPage';

import EmployeeDashboard from './pages/employee/EmployeeDashboard';
import EmployeeProfilePage from './pages/employee/EmployeeProfilePage';
import VerificationPage from './pages/employee/VerificationPage';
import MentorMockInterviewsPage from './pages/employee/MentorMockInterviewsPage';
import MentorSessionsPage from './pages/employee/MentorSessionsPage';
import MentorQuestionsPage from './pages/employee/MentorQuestionsPage';

import RecruiterDashboard from './pages/recruiter/RecruiterDashboard';
import RecruiterCompanyPage from './pages/recruiter/RecruiterCompanyPage';
import RecruiterJobsPage from './pages/recruiter/RecruiterJobsPage';
import JobApplicantsPage from './pages/recruiter/JobApplicantsPage';

import AdminDashboard from './pages/admin/AdminDashboard';
import AdminVerificationsPage from './pages/admin/AdminVerificationsPage';
import AdminJobsPage from './pages/admin/AdminJobsPage';
import AdminModerationPage from './pages/admin/AdminModerationPage';
import AdminUsersPage from './pages/admin/AdminUsersPage';

function NotFoundPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-6 text-center">
      <h1 className="text-4xl font-bold">404</h1>
      <p className="text-slate-400 mt-2">The page you requested does not exist.</p>
      <Link to="/" className="mt-4 px-4 py-2 rounded-xl bg-indigo-600 text-sm font-medium">
        Return Home
      </Link>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <BrowserRouter>
          <Toaster position="top-right" />
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/verify-email" element={<VerifyEmailPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password/:token" element={<ResetPasswordPage />} />
            <Route path="/jobs" element={<JobsPage />} />
            <Route path="/jobs/:id" element={<JobDetailPage />} />
            <Route path="/experiences" element={<ExperiencesPage />} />
            <Route path="/sessions" element={<LiveSessionsPage />} />

            {/* Student Routes */}
            <Route path="/student/dashboard" element={<ProtectedRoute roles={['student']}><StudentDashboard /></ProtectedRoute>} />
            <Route path="/student/profile" element={<ProtectedRoute roles={['student']}><StudentProfilePage /></ProtectedRoute>} />
            <Route path="/student/resume" element={<ProtectedRoute roles={['student']}><ResumeManagerPage /></ProtectedRoute>} />
            <Route path="/student/applications" element={<ProtectedRoute roles={['student']}><ApplicationsPage /></ProtectedRoute>} />
            <Route path="/student/recommendations" element={<ProtectedRoute roles={['student']}><RecommendationsPage /></ProtectedRoute>} />
            <Route path="/student/chatbot" element={<ProtectedRoute roles={['student', 'employee', 'recruiter', 'admin']}><ChatbotPage /></ProtectedRoute>} />
            <Route path="/practice" element={<ProtectedRoute><PracticeHubPage /></ProtectedRoute>} />
            <Route path="/practice/quiz" element={<ProtectedRoute roles={['student']}><QuizRunnerPage /></ProtectedRoute>} />
            <Route path="/student/progress" element={<ProtectedRoute roles={['student']}><ProgressPage /></ProtectedRoute>} />
            <Route path="/mock-interviews" element={<ProtectedRoute roles={['student']}><MockInterviewsPage /></ProtectedRoute>} />
            <Route path="/experiences/new" element={<ProtectedRoute><NewExperiencePage /></ProtectedRoute>} />

            {/* Employee & Mentor Routes */}
            <Route path="/employee/dashboard" element={<ProtectedRoute roles={['employee', 'recruiter', 'admin']}><EmployeeDashboard /></ProtectedRoute>} />
            <Route path="/employee/profile" element={<ProtectedRoute roles={['employee', 'recruiter', 'admin']}><EmployeeProfilePage /></ProtectedRoute>} />
            <Route path="/employee/verification" element={<ProtectedRoute roles={['employee', 'recruiter']}><VerificationPage /></ProtectedRoute>} />
            <Route path="/mentor/mock-interviews" element={<ProtectedRoute roles={['employee', 'recruiter', 'admin']}><MentorMockInterviewsPage /></ProtectedRoute>} />
            <Route path="/mentor/sessions" element={<ProtectedRoute roles={['employee', 'recruiter', 'admin']}><MentorSessionsPage /></ProtectedRoute>} />
            <Route path="/mentor/questions" element={<ProtectedRoute roles={['employee', 'recruiter', 'admin']}><MentorQuestionsPage /></ProtectedRoute>} />

            {/* Recruiter Routes */}
            <Route path="/recruiter/dashboard" element={<ProtectedRoute roles={['recruiter', 'employee', 'admin']}><RecruiterDashboard /></ProtectedRoute>} />
            <Route path="/recruiter/company" element={<ProtectedRoute roles={['employee', 'recruiter', 'admin']}><RecruiterCompanyPage /></ProtectedRoute>} />
            <Route path="/recruiter/jobs" element={<ProtectedRoute roles={['employee', 'recruiter', 'admin']}><RecruiterJobsPage /></ProtectedRoute>} />
            <Route path="/recruiter/jobs/:jobId/applicants" element={<ProtectedRoute roles={['employee', 'recruiter', 'admin']}><JobApplicantsPage /></ProtectedRoute>} />

            {/* Admin Routes */}
            <Route path="/admin/dashboard" element={<ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>} />
            <Route path="/admin/verifications" element={<ProtectedRoute roles={['admin']}><AdminVerificationsPage /></ProtectedRoute>} />
            <Route path="/admin/jobs" element={<ProtectedRoute roles={['admin']}><AdminJobsPage /></ProtectedRoute>} />
            <Route path="/admin/moderation" element={<ProtectedRoute roles={['admin']}><AdminModerationPage /></ProtectedRoute>} />
            <Route path="/admin/users" element={<ProtectedRoute roles={['admin']}><AdminUsersPage /></ProtectedRoute>} />

            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ErrorBoundary>
  );
}
