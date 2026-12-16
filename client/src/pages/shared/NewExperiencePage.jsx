import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Plus, Trash2 } from 'lucide-react';
import DashboardLayout from '../../components/common/DashboardLayout';
import api from '../../services/api';

export default function NewExperiencePage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    companyName: '',
    role: '',
    interviewYear: new Date().getFullYear(),
    difficulty: 'medium',
    outcome: 'prefer_not_to_say',
    tips: '',
    rounds: [{ roundType: 'technical', description: '', questionsText: '' }],
  });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/experiences', {
        ...form,
        rounds: form.rounds.map((r) => ({
          roundType: r.roundType,
          description: r.description,
          questions: r.questionsText.split('\n').map((q) => q.trim()).filter(Boolean),
        })),
      });
      toast.success('Submitted for admin moderation!');
      navigate('/experiences');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Submission failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout title="Share Interview Experience" subtitle="Help peers prepare while respecting confidentiality">
      <form onSubmit={handleSubmit} className="max-w-3xl space-y-5 rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
        <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200">
          Privacy & Ethics Reminder: Please do not share confidential proprietary questions or personal information about interviewers.
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <input required placeholder="Company Name" value={form.companyName} onChange={(e) => setForm({ ...form, companyName: e.target.value })} className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm" />
          <input required placeholder="Job Role (e.g. SDE Intern)" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm" />
          <input type="number" value={form.interviewYear} onChange={(e) => setForm({ ...form, interviewYear: e.target.value })} className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm" />
          <select value={form.difficulty} onChange={(e) => setForm({ ...form, difficulty: e.target.value })} className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm">
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>
        </div>

        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-semibold">Interview Rounds</h3>
            <button
              type="button"
              onClick={() => setForm({ ...form, rounds: [...form.rounds, { roundType: 'technical', description: '', questionsText: '' }] })}
              className="text-xs text-indigo-400 flex items-center gap-1"
            >
              <Plus className="h-3.5 w-3.5" /> Add Round
            </button>
          </div>
          {form.rounds.map((r, i) => (
            <div key={i} className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-2">
              <div className="flex justify-between gap-2">
                <select
                  value={r.roundType}
                  onChange={(e) => {
                    const next = [...form.rounds];
                    next[i].roundType = e.target.value;
                    setForm({ ...form, rounds: next });
                  }}
                  className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs"
                >
                  <option value="aptitude">Aptitude</option>
                  <option value="coding">Coding</option>
                  <option value="technical">Technical</option>
                  <option value="managerial">Managerial</option>
                  <option value="hr">HR</option>
                </select>
                {form.rounds.length > 1 && (
                  <button type="button" onClick={() => setForm({ ...form, rounds: form.rounds.filter((_, idx) => idx !== i) })} className="text-rose-400">
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
              <textarea
                required
                rows={2}
                placeholder="Describe this round format..."
                value={r.description}
                onChange={(e) => {
                  const next = [...form.rounds];
                  next[i].description = e.target.value;
                  setForm({ ...form, rounds: next });
                }}
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs"
              />
              <textarea
                rows={2}
                placeholder="Questions asked (one per line)"
                value={r.questionsText}
                onChange={(e) => {
                  const next = [...form.rounds];
                  next[i].questionsText = e.target.value;
                  setForm({ ...form, rounds: next });
                }}
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs"
              />
            </div>
          ))}
        </div>

        <textarea
          rows={3}
          placeholder="Preparation tips and lessons learned..."
          value={form.tips}
          onChange={(e) => setForm({ ...form, tips: e.target.value })}
          className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
        />

        <button type="submit" disabled={submitting} className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-sm font-semibold">
          {submitting ? 'Submitting...' : 'Submit for Moderation'}
        </button>
      </form>
    </DashboardLayout>
  );
}

