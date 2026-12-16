import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import DashboardLayout from '../../components/common/DashboardLayout';
import { LoadingSpinner, StatusBadge } from '../../components/common/UI';
import api from '../../services/api';

export default function RecruiterJobsPage() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    title: '',
    role: '',
    jobType: 'full_time',
    description: '',
    skillsText: '',
    minCgpa: 0,
    degreesText: 'B.Tech, BE, MCA',
    graduationYearsText: '2026, 2027',
    location: 'Remote',
    workMode: 'hybrid',
    compensation: '',
    deadline: '',
  });

  const load = () => {
    api
      .get('/jobs/recruiter/my')
      .then((res) => setJobs(res.data.jobs || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const createJob = async (e) => {
    e.preventDefault();
    try {
      await api.post('/jobs', {
        title: form.title,
        role: form.role,
        jobType: form.jobType,
        description: form.description,
        skills: form.skillsText.split(',').map((s) => s.trim()).filter(Boolean),
        eligibility: {
          minCgpa: Number(form.minCgpa) || 0,
          degrees: form.degreesText.split(',').map((s) => s.trim()).filter(Boolean),
          graduationYears: form.graduationYearsText
            .split(',')
            .map((y) => Number(y.trim()))
            .filter(Boolean),
        },
        location: form.location,
        workMode: form.workMode,
        compensation: form.compensation,
        deadline: form.deadline,
      });
      toast.success('Job submitted for approval!');
      setForm({ ...form, title: '', role: '', description: '', skillsText: '', compensation: '' });
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create job');
    }
  };

  const changeStatus = async (id, status) => {
    await api.put(`/jobs/${id}`, { status });
    toast.success(`Job status updated to ${status}`);
    load();
  };

  return (
    <DashboardLayout title="Manage Jobs & Recruitment" subtitle="Create opportunities, set eligibility criteria, and review applicants">
      <div className="grid lg:grid-cols-3 gap-6">
        <form onSubmit={createJob} className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 space-y-3 h-fit">
          <h2 className="font-semibold">Post New Opening</h2>
          <input required placeholder="Job Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm" />
          <input required placeholder="Role (e.g. Backend Engineer)" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm" />
          <div className="grid grid-cols-2 gap-2">
            <select value={form.jobType} onChange={(e) => setForm({ ...form, jobType: e.target.value })} className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm">
              <option value="full_time">Full Time</option>
              <option value="internship">Internship</option>
              <option value="contract">Contract</option>
            </select>
            <select value={form.workMode} onChange={(e) => setForm({ ...form, workMode: e.target.value })} className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm">
              <option value="onsite">Onsite</option>
              <option value="remote">Remote</option>
              <option value="hybrid">Hybrid</option>
            </select>
          </div>
          <input placeholder="Location" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm" />
          <input placeholder="Compensation / Stipend" value={form.compensation} onChange={(e) => setForm({ ...form, compensation: e.target.value })} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm" />
          <input placeholder="Skills (comma-separated)" value={form.skillsText} onChange={(e) => setForm({ ...form, skillsText: e.target.value })} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm" />
          <div className="grid grid-cols-2 gap-2">
            <input type="number" step="0.1" placeholder="Min CGPA" value={form.minCgpa} onChange={(e) => setForm({ ...form, minCgpa: e.target.value })} className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm" />
            <input type="date" required value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm" />
          </div>
          <input placeholder="Graduation Years (e.g. 2026, 2027)" value={form.graduationYearsText} onChange={(e) => setForm({ ...form, graduationYearsText: e.target.value })} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm" />
          <textarea required rows={3} placeholder="Job Description..." value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm" />
          <button type="submit" className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-sm font-semibold">Create Job</button>
        </form>

        <div className="lg:col-span-2 space-y-4">
          {loading ? (
            <LoadingSpinner />
          ) : (
            jobs.map((j) => (
              <div key={j._id} className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 space-y-3">
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <h3 className="font-semibold">{j.title}</h3>
                    <p className="text-xs text-slate-400">{j.companyId?.name} • Deadline: {new Date(j.deadline).toLocaleDateString()}</p>
                  </div>
                  <StatusBadge status={j.status} />
                </div>

                <div className="flex flex-wrap gap-2">
                  <Link to={`/recruiter/jobs/${j._id}/applicants`} className="px-3.5 py-1.5 rounded-lg bg-indigo-600 text-xs font-medium">
                    View Applicants
                  </Link>
                  {j.status === 'published' && (
                    <button onClick={() => changeStatus(j._id, 'paused')} className="px-3 py-1.5 rounded-lg border border-slate-700 text-xs">Pause</button>
                  )}
                  {j.status === 'paused' && (
                    <button onClick={() => changeStatus(j._id, 'closed')} className="px-3 py-1.5 rounded-lg border border-slate-700 text-xs">Close</button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}

