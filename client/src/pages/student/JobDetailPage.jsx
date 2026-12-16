import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft, CheckCircle2, MapPin, Send } from 'lucide-react';
import DashboardLayout from '../../components/common/DashboardLayout';
import SpotlightCard from '../../components/SpotlightCard';
import { LoadingSpinner } from '../../components/common/UI';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export default function JobDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [job, setJob] = useState(null);
  const [resumes, setResumes] = useState([]);
  const [resumeId, setResumeId] = useState('');
  const [coverNote, setCoverNote] = useState('');
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get(`/jobs/${id}`);
        setJob(res.data.job);
        if (user?.role === 'student') {
          const rRes = await api.get('/students/resumes');
          const list = rRes.data.resumes || [];
          setResumes(list);
          if (list[0]) setResumeId(list[0]._id);
        }
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id, user]);

  const handleApply = async (e) => {
    e.preventDefault();
    setApplying(true);
    try {
      await api.post('/applications', { jobId: id, resumeId: resumeId || undefined, coverNote });
      toast.success('Application submitted!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Application failed');
    } finally {
      setApplying(false);
    }
  };

  const inner = loading ? (
    <LoadingSpinner />
  ) : !job ? (
    <p className="text-slate-400">Job not found.</p>
  ) : (
    <div className="space-y-6">
      <Link to="/jobs" className="inline-flex items-center gap-1.5 text-sm text-indigo-400 hover:underline">
        <ArrowLeft className="h-4 w-4" /> Back to Jobs
      </Link>

      <SpotlightCard className="!p-7 !rounded-2xl border border-slate-800">
        <p className="text-sm text-indigo-400 font-medium">{job.companyId?.name}</p>
        <h1 className="text-2xl font-bold mt-1">{job.title}</h1>
        <div className="flex flex-wrap gap-4 text-xs text-slate-400 mt-3">
          <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {job.location} ({job.workMode})</span>
          <span>Role: {job.role}</span>
          {job.compensation && <span>Compensation: {job.compensation}</span>}
          <span>Deadline: {new Date(job.deadline).toLocaleDateString()}</span>
        </div>

        <div className="mt-6 space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-slate-200">Description</h3>
            <p className="text-sm text-slate-300 mt-1 whitespace-pre-line">{job.description}</p>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-200">Required Skills</h3>
            <div className="flex flex-wrap gap-2 mt-2">
              {(job.skills || []).map((s) => (
                <span key={s} className="px-2.5 py-1 rounded-lg bg-slate-800 text-xs">{s}</span>
              ))}
            </div>
          </div>
          {job.eligibilityCheck && (
            <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800">
              <h4 className="text-xs font-semibold uppercase text-slate-400 mb-2">Your Eligibility Check</h4>
              <ul className="space-y-1 text-xs text-slate-300">
                {job.eligibilityCheck.reasons.map((r, i) => (
                  <li key={i} className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-indigo-400" /> {r}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </SpotlightCard>

      {user?.role === 'student' && (
        <form onSubmit={handleApply} className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 space-y-4">
          <h2 className="text-lg font-semibold">Submit Application</h2>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Select Resume</label>
            <select
              value={resumeId}
              onChange={(e) => setResumeId(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
            >
              <option value="">Default Primary Resume</option>
              {resumes.map((r) => (
                <option key={r._id} value={r._id}>{r.fileName}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Cover Note (optional)</label>
            <textarea
              rows={3}
              value={coverNote}
              onChange={(e) => setCoverNote(e.target.value)}
              placeholder="Briefly highlight why you fit this role..."
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={applying}
            className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-sm font-semibold inline-flex items-center gap-2"
          >
            <Send className="h-4 w-4" /> {applying ? 'Submitting...' : 'Apply Now'}
          </button>
        </form>
      )}
    </div>
  );

  return user ? <DashboardLayout title="Job Details">{inner}</DashboardLayout> : <div className="min-h-screen bg-slate-950 text-slate-100 p-6 max-w-4xl mx-auto">{inner}</div>;
}

