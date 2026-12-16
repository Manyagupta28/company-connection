import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Calendar, Video } from 'lucide-react';
import DashboardLayout from '../../components/common/DashboardLayout';
import SpotlightCard from '../../components/SpotlightCard';
import { LoadingSpinner, StatusBadge } from '../../components/common/UI';
import api from '../../services/api';

export default function MockInterviewsPage() {
  const [mentors, setMentors] = useState([]);
  const [interviews, setInterviews] = useState([]);
  const [feedbackMap, setFeedbackMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    interviewerId: '',
    role: '',
    interviewType: 'technical',
    scheduledAt: '',
    notes: '',
  });

  const load = async () => {
    try {
      const [mRes, iRes] = await Promise.all([api.get('/mock-interviews/mentors'), api.get('/mock-interviews/my')]);
      const mList = mRes.data.mentors || [];
      setMentors(mList);
      if (mList[0] && !form.interviewerId) {
        setForm((f) => ({ ...f, interviewerId: mList[0].userId?._id || '' }));
      }
      setInterviews(iRes.data.interviews || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const requestMock = async (e) => {
    e.preventDefault();
    try {
      await api.post('/mock-interviews/request', form);
      toast.success('Mock interview requested!');
      setForm((f) => ({ ...f, role: '', notes: '' }));
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Booking failed');
    }
  };

  const viewFeedback = async (id) => {
    const res = await api.get(`/mock-interviews/${id}/feedback`);
    setFeedbackMap((m) => ({ ...m, [id]: res.data.feedback }));
  };

  return (
    <DashboardLayout title="Mock Interviews" subtitle="Book 1:1 practice interviews with verified mentors and review private feedback">
      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="grid lg:grid-cols-3 gap-6">
          <form onSubmit={requestMock} className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 space-y-4 h-fit">
            <h2 className="font-semibold flex items-center gap-2"><Calendar className="h-4 w-4 text-indigo-400" /> Request Mock Interview</h2>
            <p className="text-[11px] text-slate-400">Privacy note: Sessions are never recorded without explicit consent.</p>

            <div>
              <label className="text-xs text-slate-400">Verified Mentor</label>
              <select
                required
                value={form.interviewerId}
                onChange={(e) => setForm({ ...form, interviewerId: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
              >
                <option value="">Select Mentor</option>
                {mentors.map((m) => (
                  <option key={m._id} value={m.userId?._id}>
                    {m.userId?.name} — {m.designation} ({m.organization})
                  </option>
                ))}
              </select>
            </div>

            <input
              required
              placeholder="Target Role (e.g. Full Stack SDE)"
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
            />

            <select
              value={form.interviewType}
              onChange={(e) => setForm({ ...form, interviewType: e.target.value })}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
            >
              <option value="technical">Technical</option>
              <option value="hr">HR</option>
              <option value="behavioural">Behavioural</option>
              <option value="role_specific">Role Specific</option>
            </select>

            <input
              type="datetime-local"
              required
              value={form.scheduledAt}
              onChange={(e) => setForm({ ...form, scheduledAt: e.target.value })}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
            />

            <textarea
              rows={2}
              placeholder="Focus areas or notes..."
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
            />

            <button type="submit" className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-sm font-semibold">
              Send Request
            </button>
          </form>

          <div className="lg:col-span-2 space-y-4">
            <h2 className="font-semibold">Your Scheduled & Past Mock Interviews</h2>
            {interviews.length === 0 ? (
              <p className="text-sm text-slate-400">No mock interviews requested yet.</p>
            ) : (
              interviews.map((m) => (
                <SpotlightCard key={m._id} className="!p-5 !rounded-2xl border border-slate-800 space-y-3">
                  <div className="flex flex-wrap justify-between items-start gap-2">
                    <div>
                      <h3 className="font-semibold">{m.role} — <span className="capitalize">{m.interviewType}</span></h3>
                      <p className="text-xs text-slate-400">
                        Mentor: {m.interviewerId?.name} • {new Date(m.scheduledAt).toLocaleString()}
                      </p>
                    </div>
                    <StatusBadge status={m.status} />
                  </div>

                  {m.meetingLink && (
                    <a href={m.meetingLink} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-xs text-cyan-400 hover:underline">
                      <Video className="h-3.5 w-3.5" /> Join Meeting Link
                    </a>
                  )}

                  {m.status === 'completed' && (
                    <div>
                      <button onClick={() => viewFeedback(m._id)} className="text-xs text-indigo-400 hover:underline">
                        {feedbackMap[m._id] ? 'Feedback Loaded' : 'View Private Feedback'}
                      </button>
                      {feedbackMap[m._id] && (
                        <div className="mt-2 p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs space-y-1">
                          <p>
                            Ratings: Relevance {feedbackMap[m._id].ratings?.relevance}/5 • Clarity {feedbackMap[m._id].ratings?.clarity}/5 • Technical {feedbackMap[m._id].ratings?.technicalCorrectness}/5
                          </p>
                          <p className="text-emerald-300">Strengths: {(feedbackMap[m._id].strengths || []).join(', ')}</p>
                          <p className="text-amber-300">Improvements: {(feedbackMap[m._id].improvements || []).join(', ')}</p>
                          {feedbackMap[m._id].notes && <p className="text-slate-300">Notes: {feedbackMap[m._id].notes}</p>}
                        </div>
                      )}
                    </div>
                  )}
                </SpotlightCard>
              ))
            )}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

