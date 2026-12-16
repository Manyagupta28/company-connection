import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, ShieldCheck, Users, Video } from 'lucide-react';
import DashboardLayout from '../../components/common/DashboardLayout';
import SpotlightCard from '../../components/SpotlightCard';
import { LoadingSpinner, StatusBadge } from '../../components/common/UI';
import api from '../../services/api';

export default function EmployeeDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/employees/dashboard')
      .then((res) => setData(res.data.dashboard))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardLayout title="Employee & Mentor Dashboard" subtitle="Manage mock interviews, live sessions, verification, and contributions">
      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="space-y-6">
          <SpotlightCard className="!p-5 !rounded-2xl border border-slate-800 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <ShieldCheck className="h-6 w-6 text-indigo-400" />
              <div>
                <p className="text-sm font-semibold">Verification Status</p>
                <p className="text-xs text-slate-400">
                  {data?.verificationStatus === 'approved'
                    ? 'You are verified to conduct mock interviews, host sessions, and manage recruiter jobs.'
                    : 'Submit your organization verification to unlock mentor & recruiter privileges.'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <StatusBadge status={data?.verificationStatus || 'unverified'} />
              {data?.verificationStatus !== 'approved' && (
                <Link to="/employee/verification" className="px-4 py-2 rounded-xl bg-indigo-600 text-xs font-semibold">
                  Verify Now
                </Link>
              )}
            </div>
          </SpotlightCard>

          <div className="grid sm:grid-cols-3 gap-4">
            <Link to="/mentor/mock-interviews" className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 hover:border-indigo-500/40">
              <Video className="h-5 w-5 text-indigo-400 mb-2" />
              <p className="font-semibold">Mock Interviews ({data?.upcomingMockInterviews?.length || 0})</p>
              <p className="text-xs text-slate-400 mt-1">Accept requests, schedule & submit feedback</p>
            </Link>
            <Link to="/mentor/sessions" className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 hover:border-cyan-500/40">
              <Users className="h-5 w-5 text-cyan-400 mb-2" />
              <p className="font-semibold">Live Sessions ({data?.hostedSessions?.length || 0})</p>
              <p className="text-xs text-slate-400 mt-1">Host workshops, send reminders & mark attendance</p>
            </Link>
            <Link to="/mentor/questions" className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 hover:border-emerald-500/40">
              <BookOpen className="h-5 w-5 text-emerald-400 mb-2" />
              <p className="font-semibold">Contributions ({(data?.contributions?.questionsCount || 0) + (data?.contributions?.experiencesCount || 0)})</p>
              <p className="text-xs text-slate-400 mt-1">Contribute practice questions & experiences</p>
            </Link>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

