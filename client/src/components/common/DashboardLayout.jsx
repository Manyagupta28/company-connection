import { useEffect, useState, useCallback } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  Briefcase,
  Bot,
  FileText,
  GraduationCap,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareText,
  ShieldCheck,
  Sparkles,
  Trophy,
  UserCheck,
  Users,
  Video,
  X,
  BookOpen,
  Building2,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import Dock from '../Dock';

const ROLE_NAV = {
  student: [
    { to: '/student/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/student/profile', label: 'My Profile', icon: GraduationCap },
    { to: '/student/resume', label: 'Resume & AI Review', icon: FileText },
    { to: '/jobs', label: 'Explore Jobs', icon: Briefcase },
    { to: '/student/applications', label: 'My Applications', icon: UserCheck },
    { to: '/student/recommendations', label: 'AI Recommendations', icon: Sparkles },
    { to: '/student/chatbot', label: 'AI Placement Chat', icon: Bot },
    { to: '/practice', label: 'Question Bank', icon: BookOpen },
    { to: '/experiences', label: 'Experiences', icon: MessageSquareText },
    { to: '/mock-interviews', label: 'Mock Interviews', icon: Video },
    { to: '/sessions', label: 'Live Sessions', icon: Users },
    { to: '/student/progress', label: 'Progress & Badges', icon: Trophy },
  ],
  employee: [
    { to: '/employee/dashboard', label: 'Mentor Dashboard', icon: LayoutDashboard },
    { to: '/employee/profile', label: 'Employee Profile', icon: UserCheck },
    { to: '/employee/verification', label: 'Verification', icon: ShieldCheck },
    { to: '/mentor/mock-interviews', label: 'Mock Interviews', icon: Video },
    { to: '/mentor/sessions', label: 'Live Sessions', icon: Users },
    { to: '/mentor/questions', label: 'Contribute Questions', icon: BookOpen },
    { to: '/experiences', label: 'Experiences', icon: MessageSquareText },
    { to: '/recruiter/company', label: 'Company & Jobs', icon: Building2 },
  ],
  recruiter: [
    { to: '/recruiter/dashboard', label: 'Recruiter Hub', icon: LayoutDashboard },
    { to: '/recruiter/company', label: 'Company Profile', icon: Building2 },
    { to: '/recruiter/jobs', label: 'Manage Jobs', icon: Briefcase },
    { to: '/employee/verification', label: 'Verification', icon: ShieldCheck },
    { to: '/mentor/mock-interviews', label: 'Mock Interviews', icon: Video },
    { to: '/mentor/sessions', label: 'Live Sessions', icon: Users },
  ],
  admin: [
    { to: '/admin/dashboard', label: 'Admin Console', icon: LayoutDashboard },
    { to: '/admin/verifications', label: 'Verifications', icon: ShieldCheck },
    { to: '/admin/jobs', label: 'Job Approvals', icon: Briefcase },
    { to: '/admin/moderation', label: 'Moderation Queue', icon: MessageSquareText },
    { to: '/admin/users', label: 'User Management', icon: Users },
    { to: '/sessions', label: 'Live Sessions', icon: Video },
  ],
};

export default function DashboardLayout({ title, subtitle, children }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const loadNotifications = useCallback(async () => {
    try {
      const res = await api.get('/notifications');
      setNotifications(res.data.notifications || []);
      setUnreadCount(res.data.unreadCount || 0);
    } catch {
      // ignore silently
    }
  }, []);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications, location.pathname]);

  const markAllRead = async () => {
    await api.patch('/notifications/read-all');
    loadNotifications();
  };

  const navItems = ROLE_NAV[user?.role] || ROLE_NAV.student;

  const dockItems = navItems.slice(0, 6).map((item) => {
    const Icon = item.icon;
    return {
      icon: <Icon className="h-5 w-5 text-indigo-300" />,
      label: item.label,
      onClick: () => navigate(item.to),
    };
  });

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 bg-black/60 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-slate-900/95 border-r border-slate-800 flex flex-col transition-transform lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-16 px-5 border-b border-slate-800 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 font-bold text-lg tracking-tight">
            <span className="h-8 w-8 rounded-lg bg-gradient-to-br from-indigo-500 to-cyan-500 flex items-center justify-center text-white text-sm">
              CC
            </span>
            <span>CompanyConnect</span>
          </Link>
          <button className="lg:hidden text-slate-400" onClick={() => setSidebarOpen(false)}>
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="px-4 py-3 border-b border-slate-800/70">
          <p className="text-sm font-medium truncate">{user?.name}</p>
          <span className="inline-block mt-1 text-[11px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
            {user?.role}
          </span>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          <Link
            to="/"
            className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-slate-400 hover:text-white hover:bg-slate-800/70"
          >
            <Home className="h-4 w-4" /> Home
          </Link>
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = location.pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition ${
                  active
                    ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30 font-medium'
                    : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-slate-800">
          <button
            onClick={async () => {
              await logout();
              navigate('/login');
            }}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-rose-300 hover:bg-rose-500/10"
          >
            <LogOut className="h-4 w-4" /> Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 pb-20">
        <header className="h-16 px-4 sm:px-6 border-b border-slate-800 bg-slate-950/80 backdrop-blur flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              className="lg:hidden p-2 rounded-lg border border-slate-800 text-slate-300"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-semibold truncate">{title}</h1>
              {subtitle && <p className="text-xs text-slate-400 truncate">{subtitle}</p>}
            </div>
          </div>

          <div className="relative">
            <button
              onClick={() => setNotifOpen((v) => !v)}
              className="relative p-2 rounded-xl border border-slate-800 bg-slate-900 hover:bg-slate-800 text-slate-200"
              aria-label="Notifications"
            >
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 h-5 min-w-5 px-1 rounded-full bg-indigo-500 text-[11px] font-bold flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 mt-2 w-80 rounded-xl border border-slate-800 bg-slate-900 shadow-2xl p-3 z-50">
                <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                  <span className="text-sm font-semibold">Notifications</span>
                  <button onClick={markAllRead} className="text-xs text-indigo-400 hover:underline">
                    Mark all read
                  </button>
                </div>
                <div className="max-h-72 overflow-y-auto divide-y divide-slate-800/70">
                  {notifications.length === 0 ? (
                    <p className="text-xs text-slate-400 py-4 text-center">No notifications yet</p>
                  ) : (
                    notifications.map((n) => (
                      <div
                        key={n._id}
                        onClick={() => {
                          setNotifOpen(false);
                          if (n.link) navigate(n.link);
                        }}
                        className={`py-2.5 px-2 cursor-pointer rounded hover:bg-slate-800/50 ${
                          !n.isRead ? 'bg-indigo-500/5' : ''
                        }`}
                      >
                        <p className="text-xs font-medium text-slate-100">{n.title}</p>
                        <p className="text-xs text-slate-400 mt-0.5">{n.message}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">{children}</main>
      </div>

      {/* Floating React Bits Dock */}
      <div className="fixed bottom-3 left-1/2 -translate-x-1/2 z-30 hidden md:block">
        <Dock items={dockItems} panelHeight={58} baseItemSize={42} magnification={56} />
      </div>
    </div>
  );
}
