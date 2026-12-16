import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { CheckCircle2, Timer, XCircle } from 'lucide-react';
import DashboardLayout from '../../components/common/DashboardLayout';
import SpotlightCard from '../../components/SpotlightCard';
import { LoadingSpinner } from '../../components/common/UI';
import api from '../../services/api';

export default function QuizRunnerPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const category = params.get('category') || 'mixed';
  const timed = params.get('timed') === 'true';

  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [secondsLeft, setSecondsLeft] = useState(300);
  const [elapsed, setElapsed] = useState(0);
  const [loading, setLoading] = useState(true);
  const [result, setResult] = useState(null);

  useEffect(() => {
    api
      .post('/questions/quiz/start', { category, count: 10 })
      .then((res) => setQuestions(res.data.questions || []))
      .catch(() => toast.error('Could not load quiz'))
      .finally(() => setLoading(false));
  }, [category]);

  useEffect(() => {
    if (loading || result || questions.length === 0) return undefined;
    const id = setInterval(() => {
      setElapsed((e) => e + 1);
      if (timed) {
        setSecondsLeft((s) => (s <= 1 ? 0 : s - 1));
      }
    }, 1000);
    return () => clearInterval(id);
  }, [loading, result, timed, questions.length]);

  const submitQuiz = async () => {
    if (questions.length === 0) return;
    try {
      const res = await api.post('/questions/quiz/submit', {
        questionIds: questions.map((q) => q._id),
        answers,
        durationSeconds: elapsed,
        category,
      });
      setResult(res.data);
      toast.success(`Quiz scored: ${res.data.attempt.score}/${res.data.attempt.totalQuestions}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Submission failed');
    }
  };

  useEffect(() => {
    if (timed && secondsLeft === 0 && !result && questions.length > 0) {
      submitQuiz();
    }
  }, [secondsLeft, timed, result, questions.length]);

  return (
    <DashboardLayout title={`Practice Quiz (${category.toUpperCase()})`} subtitle={timed ? 'Timed Mode Active' : 'Untimed Practice Mode'}>
      {loading ? (
        <LoadingSpinner label="Preparing questions..." />
      ) : questions.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 p-8 text-center">
          <p className="text-slate-400">No MCQ questions available for this category yet.</p>
          <button onClick={() => navigate('/practice')} className="mt-4 px-4 py-2 rounded-xl bg-indigo-600 text-sm">
            Back to Hub
          </button>
        </div>
      ) : result ? (
        <div className="space-y-5">
          <SpotlightCard className="!p-6 !rounded-2xl border border-slate-800 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold">
                Score: {result.attempt.score} / {result.attempt.totalQuestions}
              </h2>
              <p className="text-xs text-slate-400 mt-1">Time taken: {result.attempt.durationSeconds}s</p>
            </div>
            <button onClick={() => navigate('/practice')} className="px-4 py-2 rounded-xl bg-indigo-600 text-sm font-medium">
              Back to Question Bank
            </button>
          </SpotlightCard>

          {result.breakdown.map((b, idx) => (
            <div key={b.questionId} className="rounded-2xl border border-slate-800 bg-slate-900/50 p-5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400">Q{idx + 1} • {b.category}</span>
                {b.isCorrect ? (
                  <span className="text-xs text-emerald-400 flex items-center gap-1"><CheckCircle2 className="h-4 w-4" /> Correct</span>
                ) : (
                  <span className="text-xs text-rose-400 flex items-center gap-1"><XCircle className="h-4 w-4" /> Incorrect</span>
                )}
              </div>
              <p className="text-sm font-medium">{b.text}</p>
              <p className="text-xs text-slate-300">Your answer: <b>{b.selectedAnswer || 'Skipped'}</b> • Correct: <b className="text-emerald-300">{b.correctAnswer}</b></p>
              {b.explanation && <p className="text-xs text-slate-400">Explanation: {b.explanation}</p>}
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-5">
          {timed && (
            <div className="sticky top-20 z-20 rounded-xl border border-cyan-500/30 bg-slate-900/90 px-4 py-2.5 flex items-center justify-between text-sm">
              <span className="flex items-center gap-2 text-cyan-300"><Timer className="h-4 w-4" /> Time Remaining</span>
              <span className="font-mono font-bold">{Math.floor(secondsLeft / 60)}:{String(secondsLeft % 60).padStart(2, '0')}</span>
            </div>
          )}

          {questions.map((q, idx) => (
            <div key={q._id} className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 space-y-3">
              <p className="text-xs text-indigo-400 uppercase">Q{idx + 1} • {q.category} ({q.difficulty})</p>
              <p className="text-sm font-medium">{q.text}</p>
              <div className="grid sm:grid-cols-2 gap-2">
                {(q.options || []).map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setAnswers((a) => ({ ...a, [q._id]: opt }))}
                    className={`p-3 rounded-xl border text-left text-xs transition ${
                      answers[q._id] === opt
                        ? 'border-indigo-500 bg-indigo-600/20 text-white'
                        : 'border-slate-800 bg-slate-950/70 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          ))}

          <button onClick={submitQuiz} className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-sm font-semibold">
            Submit Quiz for Grading
          </button>
        </div>
      )}
    </DashboardLayout>
  );
}

