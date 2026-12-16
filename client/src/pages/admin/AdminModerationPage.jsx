import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import DashboardLayout from '../../components/common/DashboardLayout';
import { LoadingSpinner, StatusBadge } from '../../components/common/UI';
import api from '../../services/api';

export default function AdminModerationPage() {
  const [experiences, setExperiences] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const [eRes, qRes] = await Promise.all([
        api.get('/experiences/admin/moderation'),
        api.get('/questions?status=pending'),
      ]);
      setExperiences(eRes.data.experiences || []);
      setQuestions(qRes.data.questions || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const modExp = async (id, moderationStatus) => {
    await api.patch(`/experiences/admin/${id}/moderate`, { moderationStatus });
    toast.success(`Experience ${moderationStatus}`);
    load();
  };

  const modQues = async (id, status) => {
    await api.patch(`/questions/admin/${id}/moderate`, { status });
    toast.success(`Question ${status}`);
    load();
  };

  return (
    <DashboardLayout title="Content Moderation Queue" subtitle="Approve or reject contributed interview experiences and questions">
      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="space-y-8">
          <div className="space-y-3">
            <h2 className="font-semibold text-lg">Interview Experiences ({experiences.length})</h2>
            {experiences.map((exp) => (
              <div key={exp._id} className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 flex flex-wrap justify-between items-center gap-4">
                <div>
                  <h3 className="font-semibold">{exp.companyName} — {exp.role}</h3>
                  <p className="text-xs text-slate-400">Author: {exp.authorId?.name} • Reports: {exp.reports?.length || 0}</p>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={exp.moderationStatus} />
                  <button onClick={() => modExp(exp._id, 'approved')} className="px-3 py-1.5 rounded-lg bg-emerald-600 text-xs">Approve</button>
                  <button onClick={() => modExp(exp._id, 'rejected')} className="px-3 py-1.5 rounded-lg bg-rose-600 text-xs">Reject</button>
                </div>
              </div>
            ))}
            {experiences.length === 0 && <p className="text-sm text-slate-400">No pending or reported experiences.</p>}
          </div>

          <div className="space-y-3">
            <h2 className="font-semibold text-lg">Pending Question Bank Contributions ({questions.length})</h2>
            {questions.map((q) => (
              <div key={q._id} className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 flex flex-wrap justify-between items-center gap-4">
                <div>
                  <p className="text-xs uppercase text-indigo-400">{q.category} • {q.difficulty}</p>
                  <p className="text-sm mt-1">{q.text}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => modQues(q._id, 'approved')} className="px-3 py-1.5 rounded-lg bg-emerald-600 text-xs">Approve</button>
                  <button onClick={() => modQues(q._id, 'archived')} className="px-3 py-1.5 rounded-lg bg-rose-600 text-xs">Archive</button>
                </div>
              </div>
            ))}
            {questions.length === 0 && <p className="text-sm text-slate-400">No pending questions.</p>}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

