import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Bookmark, Briefcase, MapPin, Search, CheckCircle2, AlertTriangle } from 'lucide-react';
import DashboardLayout from '../../components/common/DashboardLayout';
import SpotlightCard from '../../components/SpotlightCard';
import { EmptyState, LoadingSpinner } from '../../components/common/UI';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export default function JobsPage() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ q: '', workMode: '', jobType: '' });

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.q) params.append('q', filters.q);
      if (filters.workMode) params.append('workMode', filters.workMode);
      if (filters.jobType) params.append('jobType', filters.jobType);
      const res = await api.get(`/jobs?${params.toString()}`);
      setJobs(res.data.jobs || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, [filters.workMode, filters.jobType]);

  const toggleSave = async (jobId) => {
    if (!user) return toast.error('Please login as a student to save jobs');
    try {
      const res = await api.post(`/jobs/${jobId}/save`);
      setJobs((prev) => prev.map((j) => (j._id === jobId ? { ...j, isSaved: res.data.saved } : j)));
      toast.success(res.data.saved ? 'Saved job' : 'Removed from saved');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed');
    }
  };

  const content = (
    <div className="space-y-6">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          fetchJobs();
        }}
        className="grid sm:grid-cols-4 gap-3 rounded-2xl border border-slate-800 bg-slate-900/60 p-4"
      >
        <div className="sm:col-span-2 relative">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-3" />
          <input
            value={filters.q}
            onChange={(e) => setFilters({ ...filters, q: e.target.value })}
            placeholder="Search role, title, or keywords..."
            className="w-full rounded-xl border border-slate-700 bg-slate-950 pl-9 pr-3 py-2 text-sm"
          />
        </div>
        <select
          value={filters.workMode}
          onChange={(e) => setFilters({ ...filters, workMode: e.target.value })}
          className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
        >
          <option value="">All Work Modes</option>
          <option value="onsite">Onsite</option>
          <option value="remote">Remote</option>
          <option value="hybrid">Hybrid</option>
        </select>
        <select
          value={filters.jobType}
          onChange={(e) => setFilters({ ...filters, jobType: e.target.value })}
          className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
        >
          <option value="">All Types</option>
          <option value="full_time">Full Time</option>
          <option value="internship">Internship</option>
        </select>
      </form>

      {loading ? (
        <LoadingSpinner label="Searching open opportunities..." />
      ) : jobs.length === 0 ? (
        <EmptyState icon={Briefcase} title="No matching openings found" description="Try clearing your search filters or check back soon." />
      ) : (
        <div className="grid md:grid-cols-2 gap-5">
          {jobs.map((job) => (
            <SpotlightCard key={job._id} className="!p-6 !rounded-2xl border border-slate-800 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs text-indigo-400 font-medium">{job.companyId?.name || 'Verified Company'}</p>
                    <h3 className="text-lg font-semibold mt-0.5">{job.title}</h3>
                  </div>
                  {user?.role === 'student' && (
                    <button
                      onClick={() => toggleSave(job._id)}
                      className={`p-2 rounded-lg border ${
                        job.isSaved
                          ? 'border-indigo-500/40 bg-indigo-500/20 text-indigo-300'
                          : 'border-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      <Bookmark className="h-4 w-4" />
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap gap-3 text-xs text-slate-400 mt-3">
                  <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {job.location} ({job.workMode})</span>
                  {job.compensation && <span>• {job.compensation}</span>}
                  <span>• Deadline: {new Date(job.deadline).toLocaleDateString()}</span>
                </div>

                <div className="flex flex-wrap gap-1.5 mt-3">
                  {(job.skills || []).slice(0, 6).map((s) => (
                    <span key={s} className="px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 text-xs">
                      {s}
                    </span>
                  ))}
                </div>

                {job.eligibilityCheck && (
                  <div className={`mt-3 text-xs flex items-center gap-1.5 ${job.eligibilityCheck.isEligible ? 'text-emerald-400' : 'text-amber-400'}`}>
                    {job.eligibilityCheck.isEligible ? <CheckCircle2 className="h-3.5 w-3.5" /> : <AlertTriangle className="h-3.5 w-3.5" />}
                    {job.eligibilityCheck.isEligible ? 'Eligible based on your profile' : job.eligibilityCheck.reasons[0]}
                  </div>
                )}
              </div>

              <div className="mt-5 pt-4 border-t border-slate-800 flex justify-end">
                <Link
                  to={`/jobs/${job._id}`}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold"
                >
                  View Details & Apply
                </Link>
              </div>
            </SpotlightCard>
          ))}
        </div>
      )}
    </div>
  );

  if (user) {
    return (
      <DashboardLayout title="Explore Verified Jobs & Internships" subtitle="Check eligibility and apply with your latest resume">
        {content}
      </DashboardLayout>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6 max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Open Placement Opportunities</h1>
        <Link to="/login" className="px-4 py-2 rounded-xl bg-indigo-600 text-sm font-medium">Sign In to Apply</Link>
      </div>
      {content}
    </div>
  );
}

