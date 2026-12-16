import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import SpotlightCard from '../../components/SpotlightCard';
import api from '../../services/api';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [devToken, setDevToken] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post('/auth/forgot-password', { email });
      toast.success(res.data.message);
      if (res.data.devResetToken) setDevToken(res.data.devResetToken);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Request failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <SpotlightCard className="!p-7 !rounded-2xl border border-slate-800">
          <h1 className="text-2xl font-bold">Reset Password</h1>
          <p className="text-sm text-slate-400 mt-1">We will send a time-limited reset link to your email.</p>

          <form onSubmit={handleSubmit} className="space-y-4 mt-5">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your registered email"
              className="w-full rounded-xl border border-slate-700 bg-slate-950/70 px-3.5 py-2.5 text-sm"
            />
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-sm font-semibold"
            >
              {loading ? 'Sending...' : 'Send Reset Link'}
            </button>
          </form>

          {devToken && (
            <div className="mt-4 p-3 rounded-xl bg-indigo-500/10 border border-indigo-500/30 text-xs">
              Dev Reset Link:{' '}
              <Link to={`/reset-password/${devToken}`} className="text-indigo-300 underline break-all">
                /reset-password/{devToken}
              </Link>
            </div>
          )}

          <p className="text-xs text-slate-400 mt-5 text-center">
            <Link to="/login" className="text-indigo-400 hover:underline">
              Back to Sign In
            </Link>
          </p>
        </SpotlightCard>
      </div>
    </div>
  );
}

