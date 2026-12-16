import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { ShieldCheck, Upload } from 'lucide-react';
import DashboardLayout from '../../components/common/DashboardLayout';
import { LoadingSpinner, StatusBadge } from '../../components/common/UI';
import api from '../../services/api';

export default function VerificationPage() {
  const [verifications, setVerifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [files, setFiles] = useState([]);
  const [form, setForm] = useState({
    verificationType: 'employee',
    workEmail: '',
    organization: '',
    designation: '',
    website: '',
    notes: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const load = () => {
    api
      .get('/verifications/my')
      .then((res) => setVerifications(res.data.verifications || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      Array.from(files).forEach((f) => fd.append('documents', f));
      await api.post('/verifications/submit', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('Verification request submitted for admin review!');
      setFiles([]);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Submission failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout title="Account & Organization Verification" subtitle="Documents are stored privately and visible only to authorized reviewers">
      <div className="grid lg:grid-cols-2 gap-6">
        <form onSubmit={handleSubmit} className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 space-y-4">
          <h2 className="font-semibold flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-indigo-400" /> Submit Verification</h2>

          <select
            value={form.verificationType}
            onChange={(e) => setForm({ ...form, verificationType: e.target.value })}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
          >
            <option value="employee">Employee / Mentor Verification</option>
            <option value="company">Company Verification</option>
          </select>

          <input required type="email" placeholder="Work / Organization Email" value={form.workEmail} onChange={(e) => setForm({ ...form, workEmail: e.target.value })} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm" />
          <input required placeholder="Organization / Company Name" value={form.organization} onChange={(e) => setForm({ ...form, organization: e.target.value })} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm" />
          <input placeholder="Designation" value={form.designation} onChange={(e) => setForm({ ...form, designation: e.target.value })} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm" />
          <input placeholder="Company Website" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm" />
          <textarea rows={2} placeholder="Additional notes for admin reviewer..." value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm" />

          <label className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-dashed border-slate-700 cursor-pointer text-xs text-slate-300">
            <Upload className="h-4 w-4 text-indigo-400" />
            {files.length > 0 ? `${files.length} document(s) selected` : 'Upload supporting ID / offer letter (PDF/PNG/JPG)'}
            <input type="file" multiple accept=".pdf,.docx,.png,.jpg,.jpeg" onChange={(e) => setFiles(e.target.files)} className="hidden" />
          </label>

          <button type="submit" disabled={submitting} className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-sm font-semibold">
            {submitting ? 'Submitting...' : 'Submit for Review'}
          </button>
        </form>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6 space-y-3">
          <h2 className="font-semibold">Verification History</h2>
          {loading ? (
            <LoadingSpinner />
          ) : verifications.length === 0 ? (
            <p className="text-sm text-slate-400">No verification requests submitted yet.</p>
          ) : (
            verifications.map((v) => (
              <div key={v._id} className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-1.5">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium capitalize">{v.verificationType} Verification</span>
                  <StatusBadge status={v.status} />
                </div>
                <p className="text-xs text-slate-400">{v.submittedData?.organization} • {v.submittedData?.workEmail}</p>
                {v.reviewNotes && <p className="text-xs text-slate-300">Reviewer Note: {v.reviewNotes}</p>}
              </div>
            ))
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}

