import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, MessageSquareText, ShieldCheck, Users } from 'lucide-react';
import DashboardLayout from '../../components/common/DashboardLayout';
import SpotlightCard from '../../components/SpotlightCard';
import CountUp from '../../components/CountUp';
import { LoadingSpinner } from '../../components/common/UI';
import api from '../../services/api';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/admin/overview')
      .then((res) => setStats(res.data.stats))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardLayout title="Admin Control Center" subtitle="Verify accounts, approve jobs, moderate content, and monitor platform activity">
      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <SpotlightCard className="!p-5 !rounded-2xl border border-slate-800">
              <p className="text-xs text-slate-400">Total Users</p>
              <div className="text-2xl font-bold mt-1"><CountUp to={stats?.usersCount || 0} duration={1} /></div>
            </SpotlightCard>
            <SpotlightCard className="!p-5 !rounded-2xl border border-slate-800">
              <p className="text-xs text-slate-400">Companies</p>
              <div className="text-2xl font-bold mt-1"><CountUp to={stats?.companiesCount || 0} duration={1} /></div>
            </SpotlightCard>
            <SpotlightCard className="!p-5 !rounded-2xl border border-slate-800">
              <p className="text-xs text-slate-400">Total Jobs</p>
              <div className="text-2xl font-bold mt-1"><CountUp to={stats?.jobsCount || 0} duration={1} /></div>
            </SpotlightCard>
            <SpotlightCard className="!p-5 !rounded-2xl border border-slate-800">
              <p className="text-xs text-slate-400">Applications</p>
              <div className="text-2xl font-bold mt-1"><CountUp to={stats?.applicationsCount || 0} duration={1} /></div>
            </SpotlightCard>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Link to="/admin/verifications" className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 hover:border-indigo-500/40">
              <ShieldCheck className="h-5 w-5 text-amber-400 mb-2" />
              <p className="font-semibold">Pending Verifications</p>
              <p className="text-2xl font-bold mt-1 text-amber-300">{stats?.queues?.pendingVerifications || 0}</p>
            </Link>
            <Link to="/admin/jobs" className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 hover:border-cyan-500/40">
              <Briefcase className="h-5 w-5 text-cyan-400 mb-2" />
              <p className="font-semibold">Pending Job Approvals</p>
              <p className="text-2xl font-bold mt-1 text-cyan-300">{stats?.queues?.pendingJobs || 0}</p>
            </Link>
            <Link to="/admin/moderation" className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 hover:border-rose-500/40">
              <MessageSquareText className="h-5 w-5 text-rose-400 mb-2" />
              <p className="font-semibold">Content Moderation</p>
              <p className="text-2xl font-bold mt-1 text-rose-300">
                {(stats?.queues?.pendingExperiences || 0) + (stats?.queues?.pendingQuestions || 0)}
              </p>
            </Link>
            <Link to="/admin/users" className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 hover:border-emerald-500/40">
              <Users className="h-5 w-5 text-emerald-400 mb-2" />
              <p className="font-semibold">User Accounts</p>
              <p className="text-xs text-slate-400 mt-2">Search, role management & suspend/activate</p>
            </Link>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

