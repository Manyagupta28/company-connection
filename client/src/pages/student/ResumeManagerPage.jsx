import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { FileUp, Sparkles, Trash2, CheckCircle2, AlertCircle } from 'lucide-react';
import DashboardLayout from '../../components/common/DashboardLayout';
import SpotlightCard from '../../components/SpotlightCard';
import CountUp from '../../components/CountUp';
import { LoadingSpinner } from '../../components/common/UI';
import api from '../../services/api';

export default function ResumeManagerPage() {
  const [resumes, setResumes] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [selectedResume, setSelectedResume] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [targetJobId, setTargetJobId] = useState('');
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [reviewing, setReviewing] = useState(false);

  const loadData = async () => {
    try {
      const [resRes, jobRes] = await Promise.all([api.get('/students/resumes'), api.get('/jobs')]);
      const list = resRes.data.resumes || [];
      setResumes(list);
      setJobs(jobRes.data.jobs || []);
      if (list.length > 0 && !selectedResume) {
        setSelectedResume(list[0]);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (!selectedResume) {
      setReviews([]);
      return;
    }
    api.get(`/resumes/${selectedResume._id}/reviews`).then((res) => setReviews(res.data.reviews || [])).catch(() => {});
  }, [selectedResume]);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('resume', file);
    setUploading(true);
    try {
      const res = await api.post('/students/resume', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('Resume uploaded & text extracted!');
      setSelectedResume(res.data.resume);
      await loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/students/resumes/${id}`);
      toast.success('Resume removed');
      if (selectedResume?._id === id) setSelectedResume(null);
      await loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  const runAiReview = async () => {
    if (!selectedResume) return;
    setReviewing(true);
    try {
      const res = await api.post(`/resumes/${selectedResume._id}/review`, {
        jobId: targetJobId || undefined,
      });
      toast.success('Gemini AI review generated!');
      setReviews((prev) => [res.data.review, ...prev]);
    } catch (err) {
      toast.error(err.response?.data?.message || 'AI review unavailable');
    } finally {
      setReviewing(false);
    }
  };

  const latestReview = reviews[0];

  return (
    <DashboardLayout title="Resume Manager & Gemini AI Reviewer" subtitle="Upload PDF/DOCX resumes, inspect extracted text, and get advisory AI feedback">
      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Left Column: Upload & Resume List */}
          <div className="space-y-4">
            <SpotlightCard className="!p-5 !rounded-2xl border border-slate-800">
              <h2 className="font-semibold mb-2">Upload Resume (PDF/DOCX)</h2>
              <p className="text-xs text-slate-400 mb-4">Max 5MB. Your latest upload becomes your primary resume.</p>
              <label className="flex items-center justify-center gap-2 w-full py-3 px-4 rounded-xl border border-dashed border-indigo-500/50 bg-indigo-500/10 hover:bg-indigo-500/20 cursor-pointer text-sm font-medium text-indigo-300">
                <FileUp className="h-4 w-4" />
                {uploading ? 'Extracting text...' : 'Choose PDF or DOCX'}
                <input type="file" accept=".pdf,.docx" onChange={handleUpload} disabled={uploading} className="hidden" />
              </label>
            </SpotlightCard>

            <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-4 space-y-2">
              <h3 className="text-sm font-semibold mb-2">Your Resumes ({resumes.length})</h3>
              {resumes.map((r) => (
                <div
                  key={r._id}
                  onClick={() => setSelectedResume(r)}
                  className={`p-3 rounded-xl border cursor-pointer flex items-center justify-between gap-2 ${
                    selectedResume?._id === r._id
                      ? 'border-indigo-500/60 bg-indigo-500/10'
                      : 'border-slate-800 bg-slate-950/60 hover:border-slate-700'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">{r.fileName}</p>
                    <p className="text-[11px] text-slate-400">
                      {r.isPrimary ? 'Primary • ' : ''}
                      {new Date(r.uploadedAt).toLocaleDateString()}
                    </p>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(r._id);
                    }}
                    className="text-slate-400 hover:text-rose-400 p-1"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Right 2 Columns: Extracted Text & AI Review */}
          <div className="lg:col-span-2 space-y-6">
            {selectedResume ? (
              <>
                <SpotlightCard className="!p-6 !rounded-2xl border border-slate-800">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h2 className="text-lg font-semibold flex items-center gap-2">
                        <Sparkles className="h-5 w-5 text-indigo-400" /> Gemini AI Resume Review
                      </h2>
                      <p className="text-xs text-slate-400 mt-0.5">
                        Advisory review only — never fabricate skills or experience.
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <select
                        value={targetJobId}
                        onChange={(e) => setTargetJobId(e.target.value)}
                        className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs"
                      >
                        <option value="">General Placement Readiness</option>
                        {jobs.map((j) => (
                          <option key={j._id} value={j._id}>
                            Target: {j.title}
                          </option>
                        ))}
                      </select>
                      <button
                        onClick={runAiReview}
                        disabled={reviewing}
                        className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-xs font-semibold"
                      >
                        {reviewing ? 'Analyzing...' : 'Analyze with Gemini'}
                      </button>
                    </div>
                  </div>

                  {latestReview && (
                    <div className="mt-6 space-y-4">
                      <div className="flex items-center gap-5 p-4 rounded-xl bg-slate-950/70 border border-slate-800">
                        <div className="text-3xl font-bold text-indigo-400">
                          <CountUp to={latestReview.score} suffix="/100" duration={1} />
                        </div>
                        <p className="text-sm text-slate-300">{latestReview.summary}</p>
                      </div>

                      <div className="grid sm:grid-cols-2 gap-4">
                        <div className="p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/20">
                          <h4 className="text-xs font-semibold uppercase text-emerald-300 mb-2 flex items-center gap-1">
                            <CheckCircle2 className="h-3.5 w-3.5" /> Strengths
                          </h4>
                          <ul className="space-y-1 text-xs text-slate-300 list-disc pl-4">
                            {latestReview.strengths?.map((s, i) => <li key={i}>{s}</li>)}
                          </ul>
                        </div>
                        <div className="p-4 rounded-xl bg-amber-500/5 border border-amber-500/20">
                          <h4 className="text-xs font-semibold uppercase text-amber-300 mb-2 flex items-center gap-1">
                            <AlertCircle className="h-3.5 w-3.5" /> Areas to Improve
                          </h4>
                          <ul className="space-y-1 text-xs text-slate-300 list-disc pl-4">
                            {latestReview.issues?.map((s, i) => <li key={i}>{s}</li>)}
                          </ul>
                        </div>
                      </div>

                      {latestReview.suggestions?.length > 0 && (
                        <div className="space-y-2">
                          <h4 className="text-xs font-semibold uppercase text-slate-400">Section-wise Suggestions</h4>
                          {latestReview.suggestions.map((sug, i) => (
                            <div key={i} className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 text-xs">
                              <p className="font-semibold text-indigo-300">{sug.section}</p>
                              <p className="text-slate-300 mt-1">{sug.advice}</p>
                              {sug.missingKeywords?.length > 0 && (
                                <p className="text-amber-300 mt-1">Keywords to consider (if truthful): {sug.missingKeywords.join(', ')}</p>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {reviews.length > 1 && (
                    <div className="mt-6 pt-4 border-t border-slate-800">
                      <h4 className="text-xs font-semibold text-slate-400 mb-2">Past Review History</h4>
                      <div className="flex flex-wrap gap-2">
                        {reviews.slice(1).map((rev) => (
                          <span key={rev._id} className="px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs">
                            Score: <b>{rev.score}</b> • {rev.jobId?.title || 'General'} ({new Date(rev.createdAt).toLocaleDateString()})
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </SpotlightCard>

                <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-5">
                  <h3 className="text-sm font-semibold mb-2">Extracted Resume Text</h3>
                  <p className="text-xs text-slate-400 mb-2">
                    Detected skills: {(selectedResume.extractedSections?.skills || []).join(', ') || 'None detected'}
                  </p>
                  <pre className="text-xs text-slate-300 whitespace-pre-wrap max-h-56 overflow-y-auto rounded-xl bg-slate-950 p-4 border border-slate-800">
                    {selectedResume.parsedText || 'No text extracted.'}
                  </pre>
                </div>
              </>
            ) : (
              <div className="rounded-2xl border border-dashed border-slate-800 p-12 text-center text-slate-400">
                Upload a resume on the left to inspect extracted text and run Gemini AI reviews.
              </div>
            )}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

