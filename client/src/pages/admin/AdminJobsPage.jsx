import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import DashboardLayout from '../../components/common/DashboardLayout';
import { LoadingSpinner, StatusBadge } from '../../components/common/UI';
import api from '../../services/api';

export default function AdminJobsPage() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    api
      .get('/admin/jobs')
      .then((res) => setJobs(res.data.jobs || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const setStatus = async (id, status) => {
    await api.patch(`/jobs/admin/${id}/approve`, { status });
    toast.success(`Job marked ${status}`);
    load();
  };

  return (
    <DashboardLayout title="Job Approval Queue" subtitle="Review and publish recruiter job postings">
      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="space-y-4">
          {jobs.map((j) => (
            <div key={j._id} className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 flex flex-wrap justify-between items-center gap-4">
              <div>
                <p className="text-xs text-indigo-400">{j.companyId?.name}</p>
                <h3 className="font-semibold">{j.title}</h3>
                <p className="text-xs text-slate-400">Recruiter: {j.recruiterId?.name} ({j.recruiterId?.email})</p>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge status={j.status} />
                {j.status !== 'published' && (
                  <button onClick={() => setStatus(j._id, 'published')} className="px-3 py-1.5 rounded-lg bg-emerald-600 text-xs font-medium">
                    Publish
                  </button>
                )}
                {j.status !== 'paused' && (
                  <button onClick={() => setStatus(j._id, 'paused')} className="px-3 py-1.5 rounded-lg border border-slate-700 text-xs">
                    Pause
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}

