import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import DashboardLayout from '../../components/common/DashboardLayout';
import { LoadingSpinner, StatusBadge } from '../../components/common/UI';
import api from '../../services/api';

export default function AdminVerificationsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notes, setNotes] = useState({});

  const load = () => {
    api
      .get('/verifications/admin/pending')
      .then((res) => setItems(res.data.verifications || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const review = async (id, status, promoteToRecruiter = false) => {
    try {
      await api.patch(`/verifications/admin/${id}/review`, {
        status,
        reviewNotes: notes[id] || '',
        promoteToRecruiter,
      });
      toast.success(`Verification marked ${status}`);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Review failed');
    }
  };

  return (
    <DashboardLayout title="Admin Verification Queue" subtitle="Inspect submitted credentials and approve or reject with audit trail">
      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="space-y-4">
          {items.map((v) => (
            <div key={v._id} className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 space-y-3">
              <div className="flex flex-wrap justify-between items-start gap-2">
                <div>
                  <span className="text-xs uppercase text-indigo-400 font-semibold">{v.verificationType} Verification</span>
                  <h3 className="font-semibold">{v.userId?.name} ({v.userId?.email})</h3>
                  <p className="text-xs text-slate-400">
                    Organization: {v.submittedData?.organization || v.companyId?.name} • Work Email: {v.submittedData?.workEmail}
                  </p>
                </div>
                <StatusBadge status={v.status} />
              </div>

              {v.documentUrls?.length > 0 && (
                <div className="flex gap-3 text-xs">
                  {v.documentUrls.map((_, idx) => (
                    <a
                      key={idx}
                      href={`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/verifications/admin/document/${v._id}/${idx}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-cyan-400 hover:underline"
                    >
                      View Document #{idx + 1}
                    </a>
                  ))}
                </div>
              )}

              <div className="flex flex-wrap gap-2 items-center pt-2">
                <input
                  placeholder="Review notes..."
                  value={notes[v._id] ?? v.reviewNotes ?? ''}
                  onChange={(e) => setNotes({ ...notes, [v._id]: e.target.value })}
                  className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs min-w-64"
                />
                <button onClick={() => review(v._id, 'approved', false)} className="px-3 py-1.5 rounded-lg bg-emerald-600 text-xs font-medium">
                  Approve
                </button>
                {v.verificationType === 'employee' && (
                  <button onClick={() => review(v._id, 'approved', true)} className="px-3 py-1.5 rounded-lg bg-indigo-600 text-xs font-medium">
                    Approve as Recruiter
                  </button>
                )}
                <button onClick={() => review(v._id, 'needs_more_info')} className="px-3 py-1.5 rounded-lg bg-amber-600 text-xs font-medium">
                  Needs Info
                </button>
                <button onClick={() => review(v._id, 'rejected')} className="px-3 py-1.5 rounded-lg bg-rose-600 text-xs font-medium">
                  Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}

