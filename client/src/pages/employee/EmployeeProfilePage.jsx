import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import DashboardLayout from '../../components/common/DashboardLayout';
import { LoadingSpinner } from '../../components/common/UI';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const TYPES = ['mentor', 'interviewer', 'session_host', 'contributor', 'coordinator', 'recruiter'];

export default function EmployeeProfilePage() {
  const { user, refreshUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: '',
    phone: '',
    designation: '',
    organization: '',
    experienceYears: 0,
    expertiseText: '',
    skillsText: '',
    employeeType: ['mentor'],
    bio: '',
  });

  useEffect(() => {
    api
      .get('/employees/profile')
      .then((res) => {
        const p = res.data.profile || {};
        setForm({
          name: user?.name || '',
          phone: user?.phone || '',
          designation: p.designation || '',
          organization: p.organization || '',
          experienceYears: p.experienceYears || 0,
          expertiseText: (p.expertise || []).join(', '),
          skillsText: (p.skills || []).join(', '),
          employeeType: p.employeeType || ['mentor'],
          bio: p.bio || '',
        });
      })
      .finally(() => setLoading(false));
  }, [user]);

  const toggleType = (t) => {
    setForm((f) => ({
      ...f,
      employeeType: f.employeeType.includes(t) ? f.employeeType.filter((x) => x !== t) : [...f.employeeType, t],
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put('/employees/profile', {
        name: form.name,
        phone: form.phone,
        designation: form.designation,
        organization: form.organization,
        experienceYears: Number(form.experienceYears) || 0,
        expertise: form.expertiseText.split(',').map((s) => s.trim()).filter(Boolean),
        skills: form.skillsText.split(',').map((s) => s.trim()).filter(Boolean),
        employeeType: form.employeeType,
        bio: form.bio,
      });
      await refreshUser();
      toast.success('Employee profile updated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout title="Employee / Mentor Profile" subtitle="Keep your expertise and mentoring capabilities up to date">
      {loading ? (
        <LoadingSpinner />
      ) : (
        <form onSubmit={handleSave} className="max-w-3xl rounded-2xl border border-slate-800 bg-slate-900/60 p-6 space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <input placeholder="Full Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm" />
            <input placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm" />
            <input placeholder="Designation (e.g. Senior Engineer)" value={form.designation} onChange={(e) => setForm({ ...form, designation: e.target.value })} className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm" />
            <input placeholder="Organization" value={form.organization} onChange={(e) => setForm({ ...form, organization: e.target.value })} className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm" />
            <input type="number" min={0} placeholder="Experience (years)" value={form.experienceYears} onChange={(e) => setForm({ ...form, experienceYears: e.target.value })} className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm" />
            <input placeholder="Expertise (comma-separated)" value={form.expertiseText} onChange={(e) => setForm({ ...form, expertiseText: e.target.value })} className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm" />
          </div>

          <input placeholder="Technical Skills (comma-separated)" value={form.skillsText} onChange={(e) => setForm({ ...form, skillsText: e.target.value })} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm" />

          <div>
            <p className="text-xs text-slate-400 mb-2">Role Capabilities</p>
            <div className="flex flex-wrap gap-2">
              {TYPES.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => toggleType(t)}
                  className={`px-3 py-1.5 rounded-lg text-xs capitalize border ${
                    form.employeeType.includes(t)
                      ? 'border-indigo-500 bg-indigo-500/20 text-indigo-300'
                      : 'border-slate-700 text-slate-400'
                  }`}
                >
                  {t.replace(/_/g, ' ')}
                </button>
              ))}
            </div>
          </div>

          <textarea rows={3} placeholder="Short mentor bio..." value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm" />

          <button type="submit" disabled={saving} className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-sm font-semibold">
            {saving ? 'Saving...' : 'Save Profile'}
          </button>
        </form>
      )}
    </DashboardLayout>
  );
}

