import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Bookmark, Flag, MessageSquareText, Plus, ThumbsUp } from 'lucide-react';
import DashboardLayout from '../../components/common/DashboardLayout';
import SpotlightCard from '../../components/SpotlightCard';
import { EmptyState, LoadingSpinner } from '../../components/common/UI';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export default function ExperiencesPage() {
  const { user } = useAuth();
  const [experiences, setExperiences] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ q: '', difficulty: '', roundType: '' });

  const load = async () => {
    setLoading(true);
    try {
      const p = new URLSearchParams();
      if (filters.q) p.append('q', filters.q);
      if (filters.difficulty) p.append('difficulty', filters.difficulty);
      if (filters.roundType) p.append('roundType', filters.roundType);
      const res = await api.get(`/experiences?${p.toString()}`);
      setExperiences(res.data.experiences || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [filters.difficulty, filters.roundType]);

  const handleHelpful = async (id) => {
    if (!user) return toast.error('Sign in to vote');
    await api.post(`/experiences/${id}/helpful`);
    load();
  };

  const handleBookmark = async (id) => {
    if (!user) return toast.error('Sign in to bookmark');
    const res = await api.post(`/experiences/${id}/bookmark`);
    toast.success(res.data.bookmarked ? 'Bookmarked' : 'Removed bookmark');
  };

  const handleReport = async (id) => {
    if (!user) return toast.error('Sign in to report');
    const reason = window.prompt('Reason for reporting (e.g., confidential info, spam):');
    if (!reason) return;
    await api.post(`/experiences/${id}/report`, { reason });
    toast.success('Reported for admin moderation');
  };

  const body = (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            load();
          }}
          className="flex flex-wrap gap-2 flex-1"
        >
          <input
            value={filters.q}
            onChange={(e) => setFilters({ ...filters, q: e.target.value })}
            placeholder="Search company, role, or tips..."
            className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm flex-1 min-w-48"
          />
          <select
            value={filters.difficulty}
            onChange={(e) => setFilters({ ...filters, difficulty: e.target.value })}
            className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
          >
            <option value="">All Difficulties</option>
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>
          <select
            value={filters.roundType}
            onChange={(e) => setFilters({ ...filters, roundType: e.target.value })}
            className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
          >
            <option value="">All Rounds</option>
            <option value="aptitude">Aptitude</option>
            <option value="coding">Coding</option>
            <option value="technical">Technical</option>
            <option value="managerial">Managerial</option>
            <option value="hr">HR</option>
          </select>
        </form>

        {user && (
          <Link
            to="/experiences/new"
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Plus className="h-4 w-4" /> Share Experience
          </Link>
        )}
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : experiences.length === 0 ? (
        <EmptyState icon={MessageSquareText} title="No approved interview experiences yet" description="Be the first to share a helpful interview story!" />
      ) : (
        <div className="space-y-4">
          {experiences.map((exp) => (
            <SpotlightCard key={exp._id} className="!p-6 !rounded-2xl border border-slate-800 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <span className="text-xs text-indigo-400 font-medium">{exp.companyName} • {exp.interviewYear}</span>
                  <h3 className="text-lg font-semibold">{exp.role}</h3>
                  <p className="text-xs text-slate-400">By {exp.authorId?.name || 'Member'} • Difficulty: <span className="capitalize">{exp.difficulty}</span></p>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => handleHelpful(exp._id)} className="px-2.5 py-1.5 rounded-lg border border-slate-800 text-xs flex items-center gap-1 hover:bg-slate-800">
                    <ThumbsUp className="h-3.5 w-3.5" /> {exp.helpfulVotes?.length || 0}
                  </button>
                  <button onClick={() => handleBookmark(exp._id)} className="p-1.5 rounded-lg border border-slate-800 text-slate-400 hover:text-white">
                    <Bookmark className="h-3.5 w-3.5" />
                  </button>
                  <button onClick={() => handleReport(exp._id)} className="p-1.5 rounded-lg border border-slate-800 text-slate-400 hover:text-rose-400">
                    <Flag className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                {exp.rounds?.map((r, i) => (
                  <div key={i} className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 text-xs">
                    <p className="font-semibold uppercase text-cyan-300">{r.roundType.replace(/_/g, ' ')}</p>
                    <p className="text-slate-300 mt-1">{r.description}</p>
                    {r.questions?.length > 0 && (
                      <p className="text-slate-400 mt-1">Questions: {r.questions.join(' | ')}</p>
                    )}
                  </div>
                ))}
              </div>

              {exp.tips && (
                <p className="text-xs text-slate-300 bg-indigo-500/5 border border-indigo-500/20 rounded-xl p-3">
                  <b>Preparation Tips:</b> {exp.tips}
                </p>
              )}
            </SpotlightCard>
          ))}
        </div>
      )}
    </div>
  );

  return user ? (
    <DashboardLayout title="Interview Experiences Library" subtitle="Real round-wise insights moderated for privacy and quality">
      {body}
    </DashboardLayout>
  ) : (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6 max-w-5xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Interview Experiences</h1>
        <Link to="/login" className="px-4 py-2 rounded-xl bg-indigo-600 text-sm">Sign In</Link>
      </div>
      {body}
    </div>
  );
}

