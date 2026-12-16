import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, Bot, FileText, Flame, Sparkles, Trophy, Video, Users } from 'lucide-react';
import DashboardLayout from '../../components/common/DashboardLayout';
import SpotlightCard from '../../components/SpotlightCard';
import CountUp from '../../components/CountUp';
import { LoadingSpinner, StatusBadge } from '../../components/common/UI';
import api from '../../services/api';

export default function StudentDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/students/dashboard')
      .then((res) => setData(res.data.dashboard))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardLayout title="Student Placement Dashboard" subtitle="Track profile readiness, applications, AI tools, and sessions">
      {loading ? (
        <LoadingSpinner label="Loading your dashboard..." />
      ) : (
        <div className="space-y-6">
          {/* Top Metric Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <SpotlightCard className="!p-5 !rounded-2xl border border-slate-800">
              <p className="text-xs text-slate-400">Profile Completion</p>
              <div className="text-2xl font-bold mt-1">
                <CountUp to={data?.profileCompletion || 0} suffix="%" duration={1} />
              </div>
              <Link to="/student/profile" className="text-xs text-indigo-400 hover:underline mt-2 inline-block">
                Update Profile →
              </Link>
            </SpotlightCard>

            <SpotlightCard className="!p-5 !rounded-2xl border border-slate-800">
              <p className="text-xs text-slate-400">Applications Sent</p>
              <div className="text-2xl font-bold mt-1">
                <CountUp to={data?.applications?.length || 0} duration={1} />
              </div>
              <Link to="/student/applications" className="text-xs text-cyan-400 hover:underline mt-2 inline-block">
                View Pipeline →
              </Link>
            </SpotlightCard>

            <SpotlightCard className="!p-5 !rounded-2xl border border-slate-800">
              <p className="text-xs text-slate-400">Saved Jobs</p>
              <div className="text-2xl font-bold mt-1">
                <CountUp to={data?.savedJobsCount || 0} duration={1} />
              </div>
              <Link to="/jobs" className="text-xs text-emerald-400 hover:underline mt-2 inline-block">
                Explore Jobs →
              </Link>
            </SpotlightCard>

            <SpotlightCard className="!p-5 !rounded-2xl border border-slate-800">
              <p className="text-xs text-slate-400 flex items-center gap-1">
                <Flame className="h-3.5 w-3.5 text-amber-400" /> Learning Streak
              </p>
              <div className="text-2xl font-bold mt-1">
                <CountUp to={data?.currentStreak || 0} suffix="d" duration={1} />
              </div>
              <Link to="/student/progress" className="text-xs text-amber-400 hover:underline mt-2 inline-block">
                Badges & Points →
              </Link>
            </SpotlightCard>
          </div>

          {/* Quick AI & Prep Shortcuts */}
          <div className="grid sm:grid-cols-3 gap-4">
            <Link to="/student/resume" className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 hover:border-indigo-500/40 transition">
              <FileText className="h-6 w-6 text-indigo-400 mb-2" />
              <h3 className="font-semibold">AI Resume Reviewer</h3>
              <p className="text-xs text-slate-400 mt-1">
                {data?.hasPrimaryResume ? 'Run Gemini AI review against any job' : 'Upload your PDF/DOCX resume first'}
              </p>
            </Link>
            <Link to="/student/chatbot" className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 hover:border-cyan-500/40 transition">
              <Bot className="h-6 w-6 text-cyan-400 mb-2" />
              <h3 className="font-semibold">AI Placement Chatbot</h3>
              <p className="text-xs text-slate-400 mt-1">Ask HR, DSA, SQL, or JD breakdown questions</p>
            </Link>
            <Link to="/student/recommendations" className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 hover:border-emerald-500/40 transition">
              <Sparkles className="h-6 w-6 text-emerald-400 mb-2" />
              <h3 className="font-semibold">AI Job Recommendations</h3>
              <p className="text-xs text-slate-400 mt-1">See matched roles, skill gaps, and prep plans</p>
            </Link>
          </div>

          {/* Recent Applications & Upcoming Events */}
          <div className="grid lg:grid-cols-2 gap-6">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold flex items-center gap-2">
                  <Briefcase className="h-4 w-4 text-indigo-400" /> Recent Applications
                </h2>
                <Link to="/student/applications" className="text-xs text-indigo-400 hover:underline">View all</Link>
              </div>
              {data?.applications?.length ? (
                <div className="space-y-3">
                  {data.applications.map((app) => (
                    <div key={app._id} className="flex items-center justify-between p-3 rounded-xl bg-slate-950/60 border border-slate-800/80">
                      <div>
                        <p className="text-sm font-medium">{app.jobId?.title || 'Role'}</p>
                        <p className="text-xs text-slate-400">{app.jobId?.companyId?.name || 'Company'}</p>
                      </div>
                      <StatusBadge status={app.status} />
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-slate-400">No applications submitted yet. Browse open jobs to apply.</p>
              )}
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-5 space-y-4">
              <h2 className="font-semibold flex items-center gap-2">
                <Video className="h-4 w-4 text-cyan-400" /> Upcoming Mock Interviews & Live Sessions
              </h2>
              {data?.upcomingMockInterviews?.length > 0 && (
                <div className="space-y-2">
                  {data.upcomingMockInterviews.map((m) => (
                    <div key={m._id} className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80 flex justify-between items-center">
                      <div>
                        <p className="text-sm font-medium">{m.role} ({m.interviewType})</p>
                        <p className="text-xs text-slate-400">Mentor: {m.interviewerId?.name}</p>
                      </div>
                      <StatusBadge status={m.status} />
                    </div>
                  ))}
                </div>
              )}
              {data?.upcomingSessions?.length > 0 && (
                <div className="space-y-2">
                  {data.upcomingSessions.map((s) => (
                    <div key={s._id} className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80 flex justify-between items-center">
                      <div>
                        <p className="text-sm font-medium flex items-center gap-1.5">
                          <Users className="h-3.5 w-3.5 text-emerald-400" /> {s.title}
                        </p>
                        <p className="text-xs text-slate-400">{new Date(s.startTime).toLocaleString()}</p>
                      </div>
                      <StatusBadge status={s.status} />
                    </div>
                  ))}
                </div>
              )}
              {!data?.upcomingMockInterviews?.length && !data?.upcomingSessions?.length && (
                <p className="text-sm text-slate-400">
                  No upcoming interviews or sessions.{' '}
                  <Link to="/mock-interviews" className="text-indigo-400 hover:underline">Book a mock</Link> or{' '}
                  <Link to="/sessions" className="text-cyan-400 hover:underline">join a live session</Link>.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

