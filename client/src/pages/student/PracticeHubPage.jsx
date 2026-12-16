import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { BookOpen, Play, Timer, AlertCircle } from 'lucide-react';
import DashboardLayout from '../../components/common/DashboardLayout';
import SpotlightCard from '../../components/SpotlightCard';
import { LoadingSpinner } from '../../components/common/UI';
import api from '../../services/api';

const CATEGORIES = [
  { id: 'mixed', label: 'All / Mixed' },
  { id: 'programming', label: 'Programming' },
  { id: 'dsa', label: 'DSA' },
  { id: 'dbms', label: 'DBMS' },
  { id: 'sql', label: 'SQL' },
  { id: 'oop', label: 'OOP' },
  { id: 'os', label: 'Operating Systems' },
  { id: 'networking', label: 'Networking' },
  { id: 'aptitude', label: 'Aptitude' },
  { id: 'hr', label: 'HR' },
];

export default function PracticeHubPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [category, setCategory] = useState(params.get('category') || 'mixed');
  const [questions, setQuestions] = useState([]);
  const [history, setHistory] = useState({ attempts: [], weakTopics: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const catParam = category !== 'mixed' ? `?category=${category}` : '';
    Promise.all([api.get(`/questions${catParam}`), api.get('/questions/quiz/history').catch(() => ({ data: {} }))])
      .then(([qRes, hRes]) => {
        setQuestions(qRes.data.questions || []);
        setHistory({
          attempts: hRes.data?.attempts || [],
          weakTopics: hRes.data?.weakTopics || [],
        });
      })
      .finally(() => setLoading(false));
  }, [category]);

  return (
    <DashboardLayout title="Question Bank & Practice Hub" subtitle="Practice topic-wise questions or launch a timed quiz">
      <div className="space-y-6">
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              onClick={() => setCategory(c.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-medium border transition ${
                category === c.id
                  ? 'bg-indigo-600 border-indigo-500 text-white'
                  : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <SpotlightCard className="!p-6 !rounded-2xl border border-slate-800 flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-lg">Start Practice Quiz</h3>
              <p className="text-xs text-slate-400 mt-1">Category: <b className="uppercase">{category}</b> • Graded on server</p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => navigate(`/practice/quiz?category=${category}&timed=false`)}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <Play className="h-3.5 w-3.5" /> Practice
              </button>
              <button
                onClick={() => navigate(`/practice/quiz?category=${category}&timed=true`)}
                className="px-4 py-2 rounded-xl border border-cyan-500/40 bg-cyan-500/10 text-cyan-300 text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <Timer className="h-3.5 w-3.5" /> Timed
              </button>
            </div>
          </SpotlightCard>

          <SpotlightCard className="!p-6 !rounded-2xl border border-slate-800">
            <h3 className="font-semibold text-sm flex items-center gap-1.5 mb-2">
              <AlertCircle className="h-4 w-4 text-amber-400" /> Weak Topics to Focus On
            </h3>
            {history.weakTopics.length === 0 ? (
              <p className="text-xs text-slate-400">Complete quizzes to identify weak topics automatically.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {history.weakTopics.map((wt) => (
                  <span key={wt.category} className="px-2.5 py-1 rounded-lg bg-amber-500/15 text-amber-300 text-xs uppercase">
                    {wt.category}: {wt.accuracy}%
                  </span>
                ))}
              </div>
            )}
          </SpotlightCard>
        </div>

        {loading ? (
          <LoadingSpinner />
        ) : (
          <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-5">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-indigo-400" /> Available Questions ({questions.length})
            </h3>
            <div className="space-y-3">
              {questions.map((q) => (
                <div key={q._id} className="p-4 rounded-xl bg-slate-950/70 border border-slate-800">
                  <div className="flex items-center justify-between text-[11px] uppercase text-slate-400 mb-1">
                    <span>{q.category} • {q.topic}</span>
                    <span>{q.difficulty}</span>
                  </div>
                  <p className="text-sm text-slate-200">{q.text}</p>
                </div>
              ))}
              {questions.length === 0 && <p className="text-sm text-slate-400">No approved questions in this category yet.</p>}
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

