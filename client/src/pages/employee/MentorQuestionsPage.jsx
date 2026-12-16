import { useState } from 'react';
import toast from 'react-hot-toast';
import DashboardLayout from '../../components/common/DashboardLayout';
import api from '../../services/api';

export default function MentorQuestionsPage() {
  const [form, setForm] = useState({
    text: '',
    category: 'dsa',
    topic: '',
    difficulty: 'medium',
    optionsText: '',
    correctAnswer: '',
    explanation: '',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/questions', {
        text: form.text,
        type: 'mcq',
        category: form.category,
        topic: form.topic || 'General',
        difficulty: form.difficulty,
        options: form.optionsText.split('\n').map((o) => o.trim()).filter(Boolean),
        correctAnswer: form.correctAnswer,
        explanation: form.explanation,
      });
      toast.success('Question submitted for admin review!');
      setForm({ ...form, text: '', topic: '', optionsText: '', correctAnswer: '', explanation: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Submission failed');
    }
  };

  return (
    <DashboardLayout title="Contribute Question Bank Content" subtitle="Share practice MCQs for student placement preparation">
      <form onSubmit={handleSubmit} className="max-w-2xl rounded-2xl border border-slate-800 bg-slate-900/60 p-6 space-y-4">
        <div className="grid sm:grid-cols-3 gap-3">
          <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm">
            {['programming', 'dsa', 'dbms', 'sql', 'oop', 'os', 'networking', 'aptitude', 'hr'].map((c) => (
              <option key={c} value={c}>{c.toUpperCase()}</option>
            ))}
          </select>
          <input placeholder="Topic (e.g. Trees, Joins)" value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })} className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm" />
          <select value={form.difficulty} onChange={(e) => setForm({ ...form, difficulty: e.target.value })} className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm">
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>
        </div>

        <textarea required rows={3} placeholder="Question text..." value={form.text} onChange={(e) => setForm({ ...form, text: e.target.value })} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm" />
        <textarea required rows={4} placeholder="Options (one per line)" value={form.optionsText} onChange={(e) => setForm({ ...form, optionsText: e.target.value })} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm" />
        <input required placeholder="Exact Correct Option Text" value={form.correctAnswer} onChange={(e) => setForm({ ...form, correctAnswer: e.target.value })} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm" />
        <textarea rows={2} placeholder="Explanation..." value={form.explanation} onChange={(e) => setForm({ ...form, explanation: e.target.value })} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm" />

        <button type="submit" className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-sm font-semibold">
          Submit Question
        </button>
      </form>
    </DashboardLayout>
  );
}

