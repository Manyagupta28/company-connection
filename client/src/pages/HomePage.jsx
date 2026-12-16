import { Link } from 'react-router-dom';
import {
  Bot,
  Briefcase,
  FileSearch,
  GraduationCap,
  ShieldCheck,
  Sparkles,
  Trophy,
  Users,
  Video,
  ArrowRight,
  BookOpen,
} from 'lucide-react';
import Aurora from '../components/Aurora';
import SplitText from '../components/SplitText';
import BlurText from '../components/BlurText';
import MagicBento from '../components/MagicBento';
import CountUp from '../components/CountUp';
import StarBorder from '../components/StarBorder';
import SpotlightCard from '../components/SpotlightCard';
import { useAuth } from '../context/AuthContext';
import { getDashboardPath } from '../components/common/ProtectedRoute';

const BENTO_ITEMS = [
  {
    id: 'jobs',
    label: 'Verified Openings',
    title: 'Smart Job & Internship Discovery',
    description: 'Browse verified companies, check transparent academic eligibility, save roles, and track applications.',
    icon: <Briefcase className="h-5 w-5 text-indigo-300" />,
    colSpan: 2,
  },
  {
    id: 'resume',
    label: 'Gemini AI',
    title: 'AI Resume Reviewer',
    description: 'Upload PDF/DOCX resumes for section-wise advisory feedback and target JD keyword gaps.',
    icon: <FileSearch className="h-5 w-5 text-cyan-300" />,
  },
  {
    id: 'chat',
    label: '24/7 Mentor',
    title: 'Placement AI Chatbot',
    description: 'Practice HR answers, decode job descriptions, and clear technical doubts with persistent history.',
    icon: <Bot className="h-5 w-5 text-emerald-300" />,
  },
  {
    id: 'mocks',
    label: 'Real Mentors',
    title: 'Mock Interviews & Live Sessions',
    description: 'Book 1:1 mock interviews with verified industry mentors and join live workshops.',
    icon: <Video className="h-5 w-5 text-amber-300" />,
    colSpan: 2,
  },
  {
    id: 'practice',
    label: 'Preparation',
    title: 'Question Bank & Gamified Progress',
    description: 'Timed quizzes across DSA, DBMS, SQL, OOP, OS, and Aptitude with streaks and badges.',
    icon: <Trophy className="h-5 w-5 text-purple-300" />,
  },
];

export default function HomePage() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-slate-950/75 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 font-bold text-lg">
            <span className="h-8 w-8 rounded-lg bg-gradient-to-br from-indigo-500 to-cyan-500 flex items-center justify-center text-white text-sm">
              CC
            </span>
            <span>Company Connection</span>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm text-slate-300">
            <Link to="/jobs" className="hover:text-white">Jobs</Link>
            <Link to="/experiences" className="hover:text-white">Interview Experiences</Link>
            <Link to="/sessions" className="hover:text-white">Live Sessions</Link>
          </nav>

          <div className="flex items-center gap-3">
            {user ? (
              <Link
                to={getDashboardPath(user.role)}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-sm font-medium flex items-center gap-2"
              >
                Open Dashboard <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link to="/login" className="px-3.5 py-2 text-sm text-slate-300 hover:text-white">
                  Login
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-sm font-medium"
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section with React Bits Aurora + SplitText + StarBorder */}
      <section className="relative overflow-hidden py-20 sm:py-28 px-4 sm:px-6">
        <div className="absolute inset-0 opacity-60 pointer-events-none">
          <Aurora colorStops={['#4f46e5', '#06b6d4', '#8b5cf6']} amplitude={1.1} blend={0.6} />
        </div>

        <div className="relative z-10 max-w-4xl mx-auto text-center">
          <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-indigo-400/30 bg-indigo-500/10 text-indigo-300 text-xs font-medium mb-6">
            <Sparkles className="h-3.5 w-3.5" /> Powered by MERN + React Bits + Google Gemini AI
          </span>

          <SplitText
            text="Bridge Campus Talent with Mentors & Verified Recruiters"
            tag="h1"
            className="text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white"
            delay={25}
            duration={0.8}
            splitType="words"
            textAlign="center"
          />

          <div className="mt-6 max-w-2xl mx-auto">
            <BlurText
              text="Prepare smarter with AI resume reviews, personalized skill-gap roadmaps, real interview experiences, live workshops, and 1:1 mock interviews."
              className="text-base sm:text-lg text-slate-300 justify-center"
              delay={40}
            />
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Link to={user ? getDashboardPath(user.role) : '/register'}>
              <StarBorder as="span" className="cursor-pointer font-semibold">
                <GraduationCap className="h-4 w-4 text-indigo-400" />
                {user ? 'Go to My Workspace' : 'Join as Student'}
              </StarBorder>
            </Link>
            <Link
              to="/register?role=employee"
              className="px-6 py-3.5 rounded-2xl border border-slate-700 bg-slate-900/70 hover:bg-slate-800 text-sm font-medium flex items-center gap-2"
            >
              <ShieldCheck className="h-4 w-4 text-cyan-400" /> Join as Mentor / Recruiter
            </Link>
          </div>
        </div>
      </section>

      {/* Metrics Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 -mt-6 relative z-20">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Core Platform Modules', value: 13, suffix: '' },
            { label: 'Practice Categories', value: 9, suffix: '+' },
            { label: 'AI-Assisted Workflows', value: 3, suffix: 'x' },
            { label: 'Role Workspaces', value: 4, suffix: '' },
          ].map((stat) => (
            <SpotlightCard key={stat.label} className="!p-5 !rounded-2xl border border-slate-800/80">
              <div className="text-2xl sm:text-3xl font-bold text-white">
                <CountUp to={stat.value} duration={1.5} suffix={stat.suffix} />
              </div>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">{stat.label}</p>
            </SpotlightCard>
          ))}
        </div>
      </section>

      {/* Bento Ecosystem Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="mb-8">
          <h2 className="text-2xl sm:text-3xl font-bold">Everything Needed for Placement Readiness</h2>
          <p className="text-slate-400 mt-1 text-sm sm:text-base">
            Built for students, industry mentors, company recruiters, and campus admins.
          </p>
        </div>

        <MagicBento items={BENTO_ITEMS} enableSpotlight enableTilt glowColor="99, 102, 241" />
      </section>

      {/* Public Resource Previews */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-20 grid md:grid-cols-3 gap-6">
        <SpotlightCard className="!p-6 !rounded-2xl border border-slate-800">
          <BookOpen className="h-6 w-6 text-indigo-400 mb-3" />
          <h3 className="font-semibold text-lg">Question Bank</h3>
          <p className="text-sm text-slate-400 mt-1">
            Practice DSA, DBMS, SQL, OOP, OS, Networking, Aptitude, and HR rounds with timed quizzes.
          </p>
          <Link to="/practice" className="inline-flex items-center gap-1 text-sm text-indigo-400 mt-4 hover:underline">
            Explore Questions <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </SpotlightCard>

        <SpotlightCard className="!p-6 !rounded-2xl border border-slate-800">
          <Users className="h-6 w-6 text-cyan-400 mb-3" />
          <h3 className="font-semibold text-lg">Interview Experiences</h3>
          <p className="text-sm text-slate-400 mt-1">
            Read moderated round-by-round stories shared by seniors and mentors across companies.
          </p>
          <Link to="/experiences" className="inline-flex items-center gap-1 text-sm text-cyan-400 mt-4 hover:underline">
            Browse Library <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </SpotlightCard>

        <SpotlightCard className="!p-6 !rounded-2xl border border-slate-800">
          <Video className="h-6 w-6 text-emerald-400 mb-3" />
          <h3 className="font-semibold text-lg">Live Workshops & Talks</h3>
          <p className="text-sm text-slate-400 mt-1">
            Register for pre-placement talks, mock group discussions, and doubt-clearing sessions.
          </p>
          <Link to="/sessions" className="inline-flex items-center gap-1 text-sm text-emerald-400 mt-4 hover:underline">
            View Schedule <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </SpotlightCard>
      </section>
    </div>
  );
}

