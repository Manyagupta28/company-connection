import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, Building2, ShieldCheck } from 'lucide-react';
import DashboardLayout from '../../components/common/DashboardLayout';
import SpotlightCard from '../../components/SpotlightCard';
import CountUp from '../../components/CountUp';
import { LoadingSpinner, StatusBadge } from '../../components/common/UI';
import api from '../../services/api';

export default function RecruiterDashboard() {
  const [company, setCompany] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/companies/my'), api.get('/jobs/recruiter/my')])
      .then(([cRes, jRes]) => {
        setCompany(cRes.data.company);
        setJobs(jRes.data.jobs || []);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardLayout title="Recruiter Hub" subtitle="Manage your company presence, job openings, and applicant pipeline">
      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="space-y-6">
          <div className="grid sm:grid-cols-3 gap-4">
            <SpotlightCard className="!p-5 !rounded-2xl border border-slate-800">
              <p className="text-xs text-slate-400">Company Status</p>
              <div className="mt-2 flex items-center gap-2">
                <Building2 className="h-5 w-5 text-indigo-400" />
                <span className="font-semibold">{company?.name || 'Not Created'}</span>
              </div>
              <div className="mt-2">
                <StatusBadge status={company?.verificationStatus || 'unverified'} />
              </div>
            </SpotlightCard>

            <SpotlightCard className="!p-5 !rounded-2xl border border-slate-800">
              <p className="text-xs text-slate-400">Total Job Postings</p>
              <div className="text-2xl font-bold mt-1">
                <CountUp to={jobs.length} duration={1} />
              </div>
              <Link to="/recruiter/jobs" className="text-xs text-indigo-400 hover:underline mt-2 inline-block">
                Manage Jobs →
              </Link>
            </SpotlightCard>

            <SpotlightCard className="!p-5 !rounded-2xl border border-slate-800">
              <p className="text-xs text-slate-400">Published Openings</p>
              <div className="text-2xl font-bold mt-1 text-emerald-400">
                <CountUp to={jobs.filter((j) => j.status === 'published').length} duration={1} />
              </div>
              <Link to="/recruiter/company" className="text-xs text-cyan-400 hover:underline mt-2 inline-block">
                Company Profile →
              </Link>
            </SpotlightCard>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold flex items-center gap-2"><Briefcase className="h-4 w-4 text-indigo-400" /> Recent Openings</h2>
              <Link to="/recruiter/jobs" className="px-3.5 py-1.5 rounded-xl bg-indigo-600 text-xs font-semibold">Post / Manage Jobs</Link>
            </div>
            {jobs.length === 0 ? (
              <p className="text-sm text-slate-400 flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-amber-400" /> Ensure your employee & company profiles are verified, then post your first opening.
              </p>
            ) : (
              <div className="space-y-2.5">
                {jobs.slice(0, 5).map((j) => (
                  <div key={j._id} className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 flex justify-between items-center">
                    <div>
                      <p className="text-sm font-medium">{j.title}</p>
                      <p className="text-xs text-slate-400">Deadline: {new Date(j.deadline).toLocaleDateString()}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <StatusBadge status={j.status} />
                      <Link to={`/recruiter/jobs/${j._id}/applicants`} className="text-xs text-indigo-400 hover:underline">Applicants</Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

