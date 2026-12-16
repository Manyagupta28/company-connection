import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Briefcase } from 'lucide-react';
import DashboardLayout from '../../components/common/DashboardLayout';
import { EmptyState, LoadingSpinner, StatusBadge } from '../../components/common/UI';
import api from '../../services/api';

export default function ApplicationsPage() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    api
      .get('/applications/my')
      .then((res) => setApplications(res.data.applications || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const withdraw = async (id) => {
    try {
      await api.patch(`/applications/${id}/withdraw`);
      toast.success('Application withdrawn');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not withdraw');
    }
  };

  return (
    <DashboardLayout title="My Job Applications" subtitle="Track recruitment stages and recruiter updates">
      {loading ? (
        <LoadingSpinner />
      ) : applications.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No applications yet"
          description="Explore published openings and submit your first application."
          action={
            <Link to="/jobs" className="px-4 py-2 rounded-xl bg-indigo-600 text-sm font-medium">
              Browse Jobs
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {applications.map((app) => (
            <div
              key={app._id}
              className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div>
                <p className="text-xs text-indigo-400">{app.jobId?.companyId?.name || 'Company'}</p>
                <h3 className="text-lg font-semibold">{app.jobId?.title || 'Job Role'}</h3>
                <p className="text-xs text-slate-400 mt-1">
                  Applied {new Date(app.appliedAt).toLocaleDateString()} • Resume: {app.resumeId?.fileName || 'Primary'}
                </p>
                {app.recruiterNotes && (
                  <p className="text-xs text-slate-300 mt-2 p-2 rounded-lg bg-slate-950 border border-slate-800">
                    Recruiter Note: {app.recruiterNotes}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-3">
                <StatusBadge status={app.status} />
                {!['withdrawn', 'rejected', 'offered'].includes(app.status) && (
                  <button
                    onClick={() => withdraw(app._id)}
                    className="px-3 py-1.5 rounded-lg border border-slate-700 text-xs text-slate-300 hover:bg-slate-800"
                  >
                    Withdraw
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

