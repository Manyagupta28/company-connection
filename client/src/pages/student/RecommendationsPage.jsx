import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { RefreshCw, Sparkles, ThumbsDown, ThumbsUp } from 'lucide-react';
import DashboardLayout from '../../components/common/DashboardLayout';
import SpotlightCard from '../../components/SpotlightCard';
import { EmptyState, LoadingSpinner } from '../../components/common/UI';
import api from '../../services/api';

export default function RecommendationsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    try {
      const res = await api.get('/recommendations');
      setItems(res.data.recommendations || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      const res = await api.post('/recommendations/refresh');
      setItems(res.data.recommendations || []);
      toast.success('Recommendations refreshed using your latest profile & resume!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Refresh failed');
    } finally {
      setRefreshing(false);
    }
  };

  const sendFeedback = async (id, feedback) => {
    try {
      await api.patch(`/recommendations/${id}/feedback`, { feedback });
      setItems((prev) => prev.map((r) => (r._id === id ? { ...r, feedback } : r)));
      toast.success('Feedback saved');
    } catch {
      toast.error('Could not save feedback');
    }
  };

  return (
    <DashboardLayout title="AI Job Recommendations & Skill-Gap Analyzer" subtitle="Guidance scores based on eligibility, skills, and Gemini preparation tips">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <p className="text-xs text-slate-400">
          Note: Match scores are advisory guidance based on your profile & resume, not a placement guarantee.
        </p>
        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-xs font-semibold inline-flex items-center gap-2 self-start"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
          {refreshing ? 'Analyzing...' : 'Refresh Recommendations'}
        </button>
      </div>

      {loading ? (
        <LoadingSpinner label="Analyzing matching roles..." />
      ) : items.length === 0 ? (
        <EmptyState
          icon={Sparkles}
          title="No published jobs to recommend yet"
          description="Once companies publish active openings, matching recommendations and skill gaps will appear here."
        />
      ) : (
        <div className="grid md:grid-cols-2 gap-5">
          {items.map((rec) => (
            <SpotlightCard key={rec._id} className="!p-6 !rounded-2xl border border-slate-800 space-y-4">
              <div className="flex justify-between items-start gap-3">
                <div>
                  <p className="text-xs text-indigo-400">{rec.jobId?.companyId?.name || 'Company'}</p>
                  <Link to={`/jobs/${rec.jobId?._id}`} className="text-lg font-semibold hover:underline">
                    {rec.jobId?.title}
                  </Link>
                </div>
                <div className="text-right">
                  <span className="px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-500/40 text-indigo-300 text-xs font-bold">
                    {rec.matchScore}% Match
                  </span>
                  <p className={`text-[11px] mt-1 ${rec.isEligible ? 'text-emerald-400' : 'text-amber-400'}`}>
                    {rec.isEligible ? 'Eligible' : 'Check Criteria'}
                  </p>
                </div>
              </div>

              <div className="space-y-2 text-xs">
                <div>
                  <span className="text-slate-400">Matched Skills: </span>
                  {rec.matchedSkills?.length ? (
                    <span className="text-emerald-300">{rec.matchedSkills.join(', ')}</span>
                  ) : (
                    <span className="text-slate-500">None matched yet</span>
                  )}
                </div>
                <div>
                  <span className="text-slate-400">Skill Gaps: </span>
                  {rec.missingSkills?.length ? (
                    <span className="text-amber-300">{rec.missingSkills.join(', ')}</span>
                  ) : (
                    <span className="text-emerald-300">All listed skills covered!</span>
                  )}
                </div>
              </div>

              {rec.reasons?.length > 0 && (
                <ul className="text-xs text-slate-300 list-disc pl-4 space-y-1">
                  {rec.reasons.map((r, i) => <li key={i}>{r}</li>)}
                </ul>
              )}

              {rec.suggestedActions?.length > 0 && (
                <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 space-y-1.5">
                  <p className="text-[11px] uppercase font-semibold text-cyan-300">Suggested Prep Plan</p>
                  {rec.suggestedActions.map((a, i) => (
                    <p key={i} className="text-xs text-slate-300">• {a}</p>
                  ))}
                  {rec.recommendedTopics?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {rec.recommendedTopics.map((topic) => (
                        <Link
                          key={topic}
                          to={`/practice?category=${topic}`}
                          className="px-2 py-0.5 rounded bg-indigo-500/15 text-indigo-300 text-[11px] hover:bg-indigo-500/25 uppercase"
                        >
                          Practice {topic}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <div className="flex items-center justify-between pt-2 border-t border-slate-800 text-xs">
                <div className="flex items-center gap-2">
                  <span className="text-slate-400">Helpful?</span>
                  <button
                    onClick={() => sendFeedback(rec._id, 'useful')}
                    className={`p-1.5 rounded-lg border ${rec.feedback === 'useful' ? 'border-emerald-500 text-emerald-400 bg-emerald-500/10' : 'border-slate-800 text-slate-400'}`}
                  >
                    <ThumbsUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => sendFeedback(rec._id, 'not_useful')}
                    className={`p-1.5 rounded-lg border ${rec.feedback === 'not_useful' ? 'border-rose-500 text-rose-400 bg-rose-500/10' : 'border-slate-800 text-slate-400'}`}
                  >
                    <ThumbsDown className="h-3.5 w-3.5" />
                  </button>
                </div>
                <Link to={`/jobs/${rec.jobId?._id}`} className="text-indigo-400 hover:underline">
                  View Job →
                </Link>
              </div>
            </SpotlightCard>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}

