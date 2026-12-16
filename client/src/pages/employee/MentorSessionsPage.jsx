import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import DashboardLayout from '../../components/common/DashboardLayout';
import { LoadingSpinner, StatusBadge } from '../../components/common/UI';
import api from '../../services/api';

export default function MentorSessionsPage() {
  const [sessions, setSessions] = useState([]);
  const [registrations, setRegistrations] = useState({});
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    title: '',
    description: '',
    sessionType: 'technical_workshop',
    topic: '',
    startTime: '',
    durationMinutes: 60,
    capacity: 100,
    meetingLink: '',
  });

  const load = () => {
    api
      .get('/sessions?mine=true')
      .then((res) => setSessions(res.data.sessions || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const createSession = async (e) => {
    e.preventDefault();
    try {
      await api.post('/sessions', form);
      toast.success('Live session created!');
      setForm({ ...form, title: '', description: '', topic: '', meetingLink: '' });
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not create session');
    }
  };

  const loadRegs = async (id) => {
    const res = await api.get(`/sessions/${id}/registrations`);
    setRegistrations((r) => ({ ...r, [id]: res.data.registrations || [] }));
  };

  const markAttendance = async (sessionId, studentId, attendanceStatus) => {
    await api.patch(`/sessions/${sessionId}/attendance`, { studentId, attendanceStatus });
    toast.success(`Marked ${attendanceStatus}`);
    loadRegs(sessionId);
  };

  const sendReminder = async (id) => {
    const res = await api.post(`/sessions/${id}/remind`);
    toast.success(`Reminders sent to ${res.data.notifiedCount} registered student(s)`);
  };

  return (
    <DashboardLayout title="Host Live Sessions" subtitle="Create workshops, notify attendees, and mark attendance">
      <div className="grid lg:grid-cols-3 gap-6">
        <form onSubmit={createSession} className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 space-y-3 h-fit">
          <h2 className="font-semibold">Create New Session</h2>
          <input required placeholder="Session Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm" />
          <select value={form.sessionType} onChange={(e) => setForm({ ...form, sessionType: e.target.value })} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm">
            <option value="technical_workshop">Technical Workshop</option>
            <option value="pre_placement_talk">Pre-Placement Talk</option>
            <option value="mock_gd">Mock Group Discussion</option>
            <option value="doubt_clearing">Doubt-Clearing Session</option>
          </select>
          <input type="datetime-local" required value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm" />
          <div className="grid grid-cols-2 gap-2">
            <input type="number" placeholder="Duration (mins)" value={form.durationMinutes} onChange={(e) => setForm({ ...form, durationMinutes: e.target.value })} className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm" />
            <input type="number" placeholder="Capacity" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: e.target.value })} className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm" />
          </div>
          <input required placeholder="Meeting Link (https://...)" value={form.meetingLink} onChange={(e) => setForm({ ...form, meetingLink: e.target.value })} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm" />
          <textarea rows={2} placeholder="Description..." value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm" />
          <button type="submit" className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-sm font-semibold">Publish Session</button>
        </form>

        <div className="lg:col-span-2 space-y-4">
          {loading ? (
            <LoadingSpinner />
          ) : (
            sessions.map((s) => (
              <div key={s._id} className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 space-y-3">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-semibold">{s.title}</h3>
                    <p className="text-xs text-slate-400">{new Date(s.startTime).toLocaleString()} • {s.registeredCount}/{s.capacity} seats</p>
                  </div>
                  <StatusBadge status={s.status} />
                </div>

                <div className="flex flex-wrap gap-2">
                  <button onClick={() => loadRegs(s._id)} className="px-3 py-1.5 rounded-lg border border-slate-700 text-xs">View Attendees</button>
                  <button onClick={() => sendReminder(s._id)} className="px-3 py-1.5 rounded-lg bg-cyan-600 text-xs font-medium">Send Reminder</button>
                </div>

                {registrations[s._id] && (
                  <div className="space-y-2 pt-2 border-t border-slate-800">
                    {registrations[s._id].length === 0 ? (
                      <p className="text-xs text-slate-400">No students registered yet.</p>
                    ) : (
                      registrations[s._id].map((r) => (
                        <div key={r._id} className="flex items-center justify-between text-xs p-2 rounded-lg bg-slate-950">
                          <span>{r.studentId?.name} ({r.attendanceStatus})</span>
                          <div className="flex gap-1.5">
                            <button onClick={() => markAttendance(s._id, r.studentId?._id, 'attended')} className="px-2 py-1 rounded bg-emerald-600">Attended</button>
                            <button onClick={() => markAttendance(s._id, r.studentId?._id, 'absent')} className="px-2 py-1 rounded bg-slate-700">Absent</button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}

