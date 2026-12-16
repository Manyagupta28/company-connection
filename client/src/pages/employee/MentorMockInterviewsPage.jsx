import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import DashboardLayout from '../../components/common/DashboardLayout';
import { LoadingSpinner, StatusBadge } from '../../components/common/UI';
import api from '../../services/api';

export default function MentorMockInterviewsPage() {
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [meetingLinks, setMeetingLinks] = useState({});
  const [feedbackOpen, setFeedbackOpen] = useState(null);
  const [fb, setFb] = useState({
    relevance: 4,
    clarity: 4,
    communication: 4,
    technicalCorrectness: 4,
    confidence: 4,
    strengths: '',
    improvements: '',
    recommendedTopics: '',
    notes: '',
  });

  const load = () => {
    api
      .get('/mock-interviews/my')
      .then((res) => setInterviews(res.data.interviews || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const respond = async (id, status) => {
    try {
      await api.patch(`/mock-interviews/${id}/respond`, {
        status,
        meetingLink: meetingLinks[id] || undefined,
      });
      toast.success(`Interview marked ${status}`);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    }
  };

  const submitFeedback = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/mock-interviews/${feedbackOpen}/feedback`, {
        ratings: {
          relevance: Number(fb.relevance),
          clarity: Number(fb.clarity),
          communication: Number(fb.communication),
          technicalCorrectness: Number(fb.technicalCorrectness),
          confidence: Number(fb.confidence),
        },
        strengths: fb.strengths.split(',').map((s) => s.trim()).filter(Boolean),
        improvements: fb.improvements.split(',').map((s) => s.trim()).filter(Boolean),
        recommendedTopics: fb.recommendedTopics.split(',').map((s) => s.trim()).filter(Boolean),
        notes: fb.notes,
      });
      toast.success('Feedback submitted!');
      setFeedbackOpen(null);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit feedback');
    }
  };

  return (
    <DashboardLayout title="Manage Mock Interviews" subtitle="Accept requests, attach meeting links, and share structured feedback">
      {loading ? (
        <LoadingSpinner />
      ) : interviews.length === 0 ? (
        <p className="text-slate-400">No mock interview requests assigned yet.</p>
      ) : (
        <div className="space-y-4">
          {interviews.map((m) => (
            <div key={m._id} className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 space-y-3">
              <div className="flex flex-wrap justify-between items-start gap-2">
                <div>
                  <h3 className="font-semibold">{m.role} ({m.interviewType})</h3>
                  <p className="text-xs text-slate-400">
                    Student: {m.studentId?.name} ({m.studentId?.email}) • {new Date(m.scheduledAt).toLocaleString()}
                  </p>
                </div>
                <StatusBadge status={m.status} />
              </div>

              {m.notes && <p className="text-xs text-slate-300">Student notes: {m.notes}</p>}

              <div className="flex flex-wrap gap-2 items-center">
                <input
                  placeholder="Meeting Link (https://...)"
                  value={meetingLinks[m._id] ?? m.meetingLink ?? ''}
                  onChange={(e) => setMeetingLinks({ ...meetingLinks, [m._id]: e.target.value })}
                  className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs min-w-60"
                />
                <button onClick={() => respond(m._id, 'scheduled')} className="px-3 py-1.5 rounded-lg bg-indigo-600 text-xs font-medium">
                  Accept & Schedule
                </button>
                <button onClick={() => respond(m._id, 'cancelled')} className="px-3 py-1.5 rounded-lg border border-slate-700 text-xs">
                  Decline
                </button>
                <button onClick={() => setFeedbackOpen(m._id)} className="px-3 py-1.5 rounded-lg bg-emerald-600 text-xs font-medium">
                  Submit Feedback
                </button>
              </div>

              {feedbackOpen === m._id && (
                <form onSubmit={submitFeedback} className="mt-3 p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs">
                    {['relevance', 'clarity', 'communication', 'technicalCorrectness', 'confidence'].map((field) => (
                      <label key={field} className="capitalize">
                        {field} (1-5)
                        <input
                          type="number"
                          min={1}
                          max={5}
                          value={fb[field]}
                          onChange={(e) => setFb({ ...fb, [field]: e.target.value })}
                          className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-2 py-1"
                        />
                      </label>
                    ))}
                  </div>
                  <input placeholder="Strengths (comma-separated)" value={fb.strengths} onChange={(e) => setFb({ ...fb, strengths: e.target.value })} className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs" />
                  <input placeholder="Areas to Improve (comma-separated)" value={fb.improvements} onChange={(e) => setFb({ ...fb, improvements: e.target.value })} className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs" />
                  <input placeholder="Recommended Topics (comma-separated)" value={fb.recommendedTopics} onChange={(e) => setFb({ ...fb, recommendedTopics: e.target.value })} className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs" />
                  <textarea rows={2} placeholder="Detailed feedback notes..." value={fb.notes} onChange={(e) => setFb({ ...fb, notes: e.target.value })} className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs" />
                  <div className="flex gap-2">
                    <button type="submit" className="px-4 py-1.5 rounded-lg bg-emerald-600 text-xs font-semibold">Save & Complete</button>
                    <button type="button" onClick={() => setFeedbackOpen(null)} className="px-4 py-1.5 rounded-lg border border-slate-700 text-xs">Cancel</button>
                  </div>
                </form>
              )}
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}

