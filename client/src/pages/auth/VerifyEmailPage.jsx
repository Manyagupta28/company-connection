import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import SpotlightCard from '../../components/SpotlightCard';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { getDashboardPath } from '../../components/common/ProtectedRoute';

export default function VerifyEmailPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { refreshUser, user } = useAuth();
  const [email, setEmail] = useState(params.get('email') || user?.email || '');
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);

  const handleVerify = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post('/auth/verify-email', { email, code });
      toast.success('Email verified!');
      await refreshUser();
      navigate(getDashboardPath(res.data.user?.role || 'student'));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Verification failed');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    try {
      const res = await api.post('/auth/resend-verification', { email });
      toast.success(
        res.data.devVerificationCode
          ? `New code (dev): ${res.data.devVerificationCode}`
          : 'Verification code resent'
      );
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not resend code');
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <SpotlightCard className="!p-7 !rounded-2xl border border-slate-800">
          <h1 className="text-2xl font-bold">Verify Your Email</h1>
          <p className="text-sm text-slate-400 mt-1">Enter the 6-digit code sent to your email address.</p>

          <form onSubmit={handleVerify} className="space-y-4 mt-5">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email address"
              className="w-full rounded-xl border border-slate-700 bg-slate-950/70 px-3.5 py-2.5 text-sm"
            />
            <input
              type="text"
              required
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="6-digit verification code"
              className="w-full rounded-xl border border-slate-700 bg-slate-950/70 px-3.5 py-2.5 text-sm tracking-widest"
            />
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-sm font-semibold"
            >
              {loading ? 'Verifying...' : 'Verify Email'}
            </button>
          </form>

          <div className="flex justify-between items-center mt-4 text-xs">
            <button onClick={handleResend} className="text-indigo-400 hover:underline">
              Resend verification code
            </button>
            <button onClick={() => navigate(getDashboardPath(user?.role))} className="text-slate-400 hover:text-white">
              Skip for now
            </button>
          </div>
        </SpotlightCard>
      </div>
    </div>
  );
}

