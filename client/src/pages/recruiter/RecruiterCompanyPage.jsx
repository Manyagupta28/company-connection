import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import DashboardLayout from '../../components/common/DashboardLayout';
import { LoadingSpinner, StatusBadge } from '../../components/common/UI';
import api from '../../services/api';

export default function RecruiterCompanyPage() {
  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    name: '',
    website: '',
    industry: '',
    description: '',
    address: '',
    contactEmail: '',
    domain: '',
  });
  const [logo, setLogo] = useState(null);

  const load = () => {
    api
      .get('/companies/my')
      .then((res) => {
        const c = res.data.company;
        setCompany(c);
        if (c) {
          setForm({
            name: c.name || '',
            website: c.website || '',
            industry: c.industry || '',
            description: c.description || '',
            address: c.address || '',
            contactEmail: c.contactEmail || '',
            domain: c.domain || '',
          });
        }
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (logo) fd.append('logo', logo);

      if (company) {
        await api.put(`/companies/${company._id}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
        toast.success('Company profile updated!');
      } else {
        await api.post('/companies', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
        toast.success('Company profile created and submitted for verification!');
      }
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not save company');
    }
  };

  return (
    <DashboardLayout title="Company Profile" subtitle="Manage organization details before publishing opportunities">
      {loading ? (
        <LoadingSpinner />
      ) : (
        <form onSubmit={handleSubmit} className="max-w-3xl rounded-2xl border border-slate-800 bg-slate-900/60 p-6 space-y-4">
          {company && (
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <span className="text-sm font-medium">Company Verification Status</span>
              <StatusBadge status={company.verificationStatus} />
            </div>
          )}

          <div className="grid sm:grid-cols-2 gap-4">
            <input required placeholder="Company Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm" />
            <input placeholder="Industry" value={form.industry} onChange={(e) => setForm({ ...form, industry: e.target.value })} className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm" />
            <input placeholder="Website (https://...)" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm" />
            <input placeholder="Domain (e.g. company.com)" value={form.domain} onChange={(e) => setForm({ ...form, domain: e.target.value })} className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm" />
            <input type="email" placeholder="Contact Email" value={form.contactEmail} onChange={(e) => setForm({ ...form, contactEmail: e.target.value })} className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm" />
            <input placeholder="Headquarters / Address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm" />
          </div>

          <textarea rows={3} placeholder="About the company..." value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm" />

          <div>
            <label className="text-xs text-slate-400 block mb-1">Company Logo (PNG/JPG/WEBP, max 2MB)</label>
            <input type="file" accept="image/*" onChange={(e) => setLogo(e.target.files?.[0] || null)} className="text-xs text-slate-300" />
          </div>

          <button type="submit" className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-sm font-semibold">
            {company ? 'Update Company Profile' : 'Create Company Profile'}
          </button>
        </form>
      )}
    </DashboardLayout>
  );
}

