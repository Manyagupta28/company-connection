import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Award, Flame, Trophy } from 'lucide-react';
import DashboardLayout from '../../components/common/DashboardLayout';
import SpotlightCard from '../../components/SpotlightCard';
import CountUp from '../../components/CountUp';
import { LoadingSpinner } from '../../components/common/UI';
import api from '../../services/api';

export default function ProgressPage() {
  const [progress, setProgress] = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const [pRes, lRes] = await Promise.all([api.get('/gamification/progress'), api.get('/gamification/leaderboard')]);
      setProgress(pRes.data.progress);
      setLeaderboard(lRes.data.leaderboard || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const togglePrivacy = async () => {
    const next = !progress?.showOnLeaderboard;
    await api.patch('/gamification/privacy', { showOnLeaderboard: next });
    toast.success(next ? 'Shown on leaderboard' : 'Hidden from leaderboard');
    load();
  };

  return (
    <DashboardLayout title="Progress, Badges & Streaks" subtitle="Points and badges celebrate consistent learning—not placement guarantees">
      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <SpotlightCard className="!p-5 !rounded-2xl border border-slate-800">
              <p className="text-xs text-slate-400">Total Points</p>
              <div className="text-2xl font-bold mt-1 text-indigo-400">
                <CountUp to={progress?.totalPoints || 0} duration={1} />
              </div>
            </SpotlightCard>
            <SpotlightCard className="!p-5 !rounded-2xl border border-slate-800">
              <p className="text-xs text-slate-400 flex items-center gap-1"><Flame className="h-3.5 w-3.5 text-amber-400" /> Current Streak</p>
              <div className="text-2xl font-bold mt-1">
                <CountUp to={progress?.currentStreak || 0} suffix="d" duration={1} />
              </div>
            </SpotlightCard>
            <SpotlightCard className="!p-5 !rounded-2xl border border-slate-800">
              <p className="text-xs text-slate-400">Quizzes Completed</p>
              <div className="text-2xl font-bold mt-1">
                <CountUp to={progress?.stats?.quizzesCompleted || 0} duration={1} />
              </div>
            </SpotlightCard>
            <SpotlightCard className="!p-5 !rounded-2xl border border-slate-800">
              <p className="text-xs text-slate-400">Mocks & Sessions</p>
              <div className="text-2xl font-bold mt-1">
                <CountUp to={(progress?.stats?.mockInterviewsCompleted || 0) + (progress?.stats?.sessionsAttended || 0)} duration={1} />
              </div>
            </SpotlightCard>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-5">
            <h2 className="font-semibold mb-4 flex items-center gap-2"><Award className="h-4 w-4 text-amber-400" /> Milestone Badges</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {progress?.badges?.map((b) => (
                <div
                  key={b._id}
                  className={`p-4 rounded-xl border ${
                    b.earned ? 'border-amber-500/40 bg-amber-500/10' : 'border-slate-800 bg-slate-950/60 opacity-60'
                  }`}
                >
                  <p className="text-sm font-semibold">{b.name}</p>
                  <p className="text-xs text-slate-400 mt-1">{b.description}</p>
                  <p className="text-[11px] mt-2 text-indigo-300">{b.earned ? 'Unlocked!' : `Criteria: ${b.criteria}`}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold flex items-center gap-2"><Trophy className="h-4 w-4 text-indigo-400" /> Community Leaderboard</h2>
                <button onClick={togglePrivacy} className="text-xs text-indigo-400 hover:underline">
                  {progress?.showOnLeaderboard ? 'Hide me from leaderboard' : 'Show me on leaderboard'}
                </button>
              </div>
              <div className="space-y-2">
                {leaderboard.map((row, idx) => (
                  <div key={row.userId} className="flex items-center justify-between p-3 rounded-xl bg-slate-950/70 border border-slate-800 text-sm">
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-xs text-slate-400">#{idx + 1}</span>
                      <div>
                        <p className="font-medium">{row.name}</p>
                        <p className="text-xs text-slate-400">{row.college}</p>
                      </div>
                    </div>
                    <span className="font-semibold text-indigo-300">{row.totalPoints} pts</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-5">
              <h2 className="font-semibold mb-4">Recent Learning Activity</h2>
              <div className="space-y-2">
                {progress?.activities?.length ? (
                  progress.activities.map((act) => (
                    <div key={act._id} className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 text-xs flex justify-between">
                      <span>{act.details}</span>
                      <span className="text-slate-400">{new Date(act.createdAt).toLocaleDateString()}</span>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-slate-400">No logged activities yet.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

