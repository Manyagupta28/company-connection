import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Calendar, Users, Video } from 'lucide-react';
import DashboardLayout from '../../components/common/DashboardLayout';
import SpotlightCard from '../../components/SpotlightCard';
import { EmptyState, LoadingSpinner, StatusBadge } from '../../components/common/UI';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export default function LiveSessionsPage() {
  const { user } = useAuth();
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const res = await api.get('/sessions');
      setSessions(res.data.sessions || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const register = async (id) => {
    try {
      await api.post(`/sessions/${id}/register`);
      toast.success('Registered for session!');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    }
  };

  const cancel = async (id) => {
    try {
      await api.patch(`/sessions/${id}/cancel-registration`);
      toast.success('Registration cancelled');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not cancel');
    }
  };

  const inner = loading ? (
    <LoadingSpinner />
  ) : sessions.length === 0 ? (
    <EmptyState icon={Users} title="No upcoming live sessions" description="Workshops, company talks, and doubt sessions will appear here." />
  ) : (
    <div className="grid md:grid-cols-2 gap-5">
      {sessions.map((s) => (
        <SpotlightCard key={s._id} className="!p-6 !rounded-2xl border border-slate-800 space-y-3">
          <div className="flex justify-between items-start gap-2">
            <div>
              <span className="text-[11px] uppercase text-cyan-400 font-semibold">{s.sessionType.replace(/_/g, ' ')}</span>
              <h3 className="text-lg font-semibold mt-0.5">{s.title}</h3>
              <p className="text-xs text-slate-400">Host: {s.hostId?.name}</p>
            </div>
            <StatusBadge status={s.status} />
          </div>

          <p className="text-xs text-slate-300">{s.description}</p>

          <div className="flex flex-wrap gap-3 text-xs text-slate-400">
            <span className="flex items-center gap-1"><Calendar className="h-3.5 w-3.5" /> {new Date(s.startTime).toLocaleString()}</span>
            <span>• {s.durationMinutes} mins</span>
            <span>• Seats: {s.registeredCount}/{s.capacity}</span>
          </div>

          {s.isRegistered && s.meetingLink && (
            <a href={s.meetingLink} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-xs text-emerald-400 hover:underline">
              <Video className="h-3.5 w-3.5" /> Join Session Link
            </a>
          )}

          {user?.role === 'student' && (
            <div className="pt-2 border-t border-slate-800">
              {s.isRegistered ? (
                <button onClick={() => cancel(s._id)} className="px-3.5 py-1.5 rounded-xl border border-slate-700 text-xs text-slate-300 hover:bg-slate-800">
                  Cancel Registration
                </button>
              ) : (
                <button onClick={() => register(s._id)} className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold">
                  Register Seat
                </button>
              )}
            </div>
          )}
        </SpotlightCard>
      ))}
    </div>
  );

  return user ? (
    <DashboardLayout title="Live Sessions & Workshops" subtitle="Register to reserve your seat and unlock protected joining links">
      {inner}
    </DashboardLayout>
  ) : (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6 max-w-5xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Live Sessions</h1>
        <Link to="/login" className="px-4 py-2 rounded-xl bg-indigo-600 text-sm">Sign In to Register</Link>
      </div>
      {inner}
    </div>
  );
}

