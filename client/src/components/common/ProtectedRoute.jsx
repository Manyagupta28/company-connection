import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export const getDashboardPath = (role) => {
  if (role === 'admin') return '/admin/dashboard';
  if (role === 'recruiter') return '/recruiter/dashboard';
  if (role === 'employee') return '/employee/dashboard';
  return '/student/dashboard';
};

export default function ProtectedRoute({ children, roles }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="h-10 w-10 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (roles && !roles.includes(user.role)) {
    return <Navigate to={getDashboardPath(user.role)} replace />;
  }

  return children;
}

