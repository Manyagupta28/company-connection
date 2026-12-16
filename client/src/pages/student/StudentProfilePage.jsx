import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Plus, Trash2 } from 'lucide-react';
import DashboardLayout from '../../components/common/DashboardLayout';
import Stepper, { Step } from '../../components/Stepper';
import { LoadingSpinner } from '../../components/common/UI';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export default function StudentProfilePage() {
  const { user, refreshUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [completion, setCompletion] = useState(0);
  const [form, setForm] = useState({
    name: '',
    phone: '',
    college: '',
    course: '',
    branch: '',
    semester: '',
    graduationYear: 2027,
    cgpa: '',
    percentage: '',
    location: '',
    skillsText: '',
    preferredRolesText: '',
    preferredLocationsText: '',
    workMode: 'any',
    projects: [],
  });

  useEffect(() => {
    api
      .get('/students/profile')
      .then((res) => {
        const p = res.data.profile || {};
        setCompletion(p.profileCompletion || 0);
        setForm({
          name: user?.name || '',
          phone: user?.phone || '',
          college: p.college || '',
          course: p.course || '',
          branch: p.branch || '',
          semester: p.semester || '',
          graduationYear: p.graduationYear || 2027,
          cgpa: p.marks?.cgpa || '',
          percentage: p.marks?.percentage || '',
          location: p.location || '',
          skillsText: (p.skills || []).join(', '),
          preferredRolesText: (p.preferences?.roles || []).join(', '),
          preferredLocationsText: (p.preferences?.locations || []).join(', '),
          workMode: p.preferences?.workMode || 'any',
          projects: p.projects || [],
        });
      })
      .finally(() => setLoading(false));
  }, [user]);

  const splitCsv = (val) => val.split(',').map((s) => s.trim()).filter(Boolean);

  const saveProfile = async () => {
    setSaving(true);
    try {
      const payload = {
        name: form.name,
        phone: form.phone,
        college: form.college,
        course: form.course,
        branch: form.branch,
        semester: form.semester ? Number(form.semester) : undefined,
        graduationYear: form.graduationYear ? Number(form.graduationYear) : undefined,
        marks: { cgpa: Number(form.cgpa) || 0, percentage: Number(form.percentage) || 0 },
        location: form.location,
        skills: splitCsv(form.skillsText),
        projects: form.projects,
        preferences: {
          roles: splitCsv(form.preferredRolesText),
          locations: splitCsv(form.preferredLocationsText),
          workMode: form.workMode,
        },
      };
      const res = await api.put('/students/profile', payload);
      setCompletion(res.data.profile?.profileCompletion || 0);
      await refreshUser();
      toast.success('Student profile saved!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save profile');
    } finally {
      setSaving(false);
    }
  };

  const addProject = () => {
    setForm((f) => ({
      ...f,
      projects: [...f.projects, { title: '', description: '', techStack: [], link: '' }],
    }));
  };

  return (
    <DashboardLayout title="Student Profile" subtitle="Complete all sections to unlock accurate job eligibility and AI recommendations">
      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
            <div className="flex justify-between text-sm mb-2">
              <span className="font-medium">Profile Completion</span>
              <span className="text-indigo-400 font-semibold">{completion}%</span>
            </div>
            <div className="h-2.5 rounded-full bg-slate-800 overflow-hidden">
              <div className="h-full bg-gradient-to-r from-indigo-500 to-cyan-400 transition-all" style={{ width: `${completion}%` }} />
            </div>
          </div>

          <div className="flex justify-center">
            <Stepper
              width="100%"
              completeButtonText={saving ? 'Saving...' : 'Save Profile'}
              onFinalStepCompleted={saveProfile}
            >
              <Step title="Personal & Academic">
                <div className="grid sm:grid-cols-2 gap-4 py-2">
                  <div>
                    <label className="text-xs text-slate-400">Full Name</label>
                    <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm" />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400">Phone</label>
                    <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm" />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400">College / University</label>
                    <input value={form.college} onChange={(e) => setForm({ ...form, college: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm" />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400">Degree / Course (e.g. B.Tech)</label>
                    <input value={form.course} onChange={(e) => setForm({ ...form, course: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm" />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400">Branch</label>
                    <input value={form.branch} onChange={(e) => setForm({ ...form, branch: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm" />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400">Semester</label>
                    <input type="number" min={1} max={12} value={form.semester} onChange={(e) => setForm({ ...form, semester: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm" />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400">Graduation Year</label>
                    <input type="number" value={form.graduationYear} onChange={(e) => setForm({ ...form, graduationYear: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm" />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400">CGPA (out of 10)</label>
                    <input type="number" step="0.01" min={0} max={10} value={form.cgpa} onChange={(e) => setForm({ ...form, cgpa: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm" />
                  </div>
                </div>
              </Step>

              <Step title="Skills & Projects">
                <div className="space-y-4 py-2">
                  <div>
                    <label className="text-xs text-slate-400">Skills (comma-separated)</label>
                    <input
                      value={form.skillsText}
                      onChange={(e) => setForm({ ...form, skillsText: e.target.value })}
                      placeholder="React, Node.js, MongoDB, DSA, SQL"
                      className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-300">Projects</span>
                    <button type="button" onClick={addProject} className="text-xs text-indigo-400 flex items-center gap-1 hover:underline">
                      <Plus className="h-3.5 w-3.5" /> Add Project
                    </button>
                  </div>

                  {form.projects.map((proj, idx) => (
                    <div key={idx} className="p-3 rounded-xl border border-slate-800 bg-slate-950/60 space-y-2">
                      <div className="flex justify-between items-center gap-2">
                        <input
                          placeholder="Project Title"
                          value={proj.title}
                          onChange={(e) => {
                            const next = [...form.projects];
                            next[idx] = { ...next[idx], title: e.target.value };
                            setForm({ ...form, projects: next });
                          }}
                          className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-sm"
                        />
                        <button
                          type="button"
                          onClick={() => setForm({ ...form, projects: form.projects.filter((_, i) => i !== idx) })}
                          className="text-rose-400 p-1"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <textarea
                        rows={2}
                        placeholder="Brief impact & architecture description"
                        value={proj.description}
                        onChange={(e) => {
                          const next = [...form.projects];
                          next[idx] = { ...next[idx], description: e.target.value };
                          setForm({ ...form, projects: next });
                        }}
                        className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-sm"
                      />
                    </div>
                  ))}
                </div>
              </Step>

              <Step title="Location & Preferences">
                <div className="grid sm:grid-cols-2 gap-4 py-2">
                  <div>
                    <label className="text-xs text-slate-400">Current City</label>
                    <input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm" />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400">Preferred Work Mode</label>
                    <select value={form.workMode} onChange={(e) => setForm({ ...form, workMode: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm">
                      <option value="any">Any</option>
                      <option value="onsite">Onsite</option>
                      <option value="remote">Remote</option>
                      <option value="hybrid">Hybrid</option>
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-xs text-slate-400">Target Roles (comma-separated)</label>
                    <input value={form.preferredRolesText} onChange={(e) => setForm({ ...form, preferredRolesText: e.target.value })} placeholder="Full Stack Developer, Backend Intern" className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-xs text-slate-400">Preferred Locations (comma-separated)</label>
                    <input value={form.preferredLocationsText} onChange={(e) => setForm({ ...form, preferredLocationsText: e.target.value })} placeholder="Bengaluru, Hyderabad, Remote" className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm" />
                  </div>
                </div>
              </Step>
            </Stepper>
          </div>

          <div className="flex justify-end">
            <button
              onClick={saveProfile}
              disabled={saving}
              className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-sm font-semibold"
            >
              {saving ? 'Saving...' : 'Save Changes Anytime'}
            </button>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

