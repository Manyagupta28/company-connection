import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import DashboardLayout from '../../components/common/DashboardLayout';
import { LoadingSpinner, StatusBadge } from '../../components/common/UI';
import api from '../../services/api';

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    api
      .get(`/admin/users${q ? `?q=${encodeURIComponent(q)}` : ''}`)
      .then((res) => setUsers(res.data.users || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const toggleStatus = async (u) => {
    const next = u.status === 'active' ? 'suspended' : 'active';
    await api.patch(`/admin/users/${u._id}`, { status: next });
    toast.success(`${u.name} marked ${next}`);
    load();
  };

  return (
    <DashboardLayout title="User Management" subtitle="Search users and manage account status">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          load();
        }}
        className="flex gap-2 mb-5 max-w-md"
      >
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search name or email..."
          className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
        />
        <button type="submit" className="px-4 py-2 rounded-xl bg-indigo-600 text-xs font-semibold">Search</button>
      </form>

      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="space-y-3">
          {users.map((u) => (
            <div key={u._id} className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4 flex flex-wrap justify-between items-center gap-3">
              <div>
                <p className="font-semibold text-sm">{u.name}</p>
                <p className="text-xs text-slate-400">{u.email} • Role: <span className="uppercase">{u.role}</span></p>
              </div>
              <div className="flex items-center gap-3">
                <StatusBadge status={u.status} />
                {u.role !== 'admin' && (
                  <button
                    onClick={() => toggleStatus(u)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium ${
                      u.status === 'active' ? 'bg-rose-600/80' : 'bg-emerald-600/80'
                    }`}
                  >
                    {u.status === 'active' ? 'Suspend' : 'Activate'}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}

