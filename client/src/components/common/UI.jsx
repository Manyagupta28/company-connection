import { Component } from 'react';
import { AlertTriangle } from 'lucide-react';

const BADGE_STYLES = {
  published: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  approved: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  offered: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  completed: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  active: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  shortlisted: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30',
  interviewing: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
  scheduled: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
  accepted: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
  live: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
  pending: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  pending_approval: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  requested: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  needs_more_info: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  rejected: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
  suspended: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
  cancelled: 'bg-slate-500/15 text-slate-300 border-slate-500/30',
  withdrawn: 'bg-slate-500/15 text-slate-300 border-slate-500/30',
  draft: 'bg-slate-500/15 text-slate-300 border-slate-500/30',
  unverified: 'bg-slate-500/15 text-slate-300 border-slate-500/30',
};

export function StatusBadge({ status = 'pending' }) {
  const cls = BADGE_STYLES[status] || 'bg-slate-700/40 text-slate-300 border-slate-600/40';
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border capitalize ${cls}`}>
      {String(status).replace(/_/g, ' ')}
    </span>
  );
}

export function LoadingSpinner({ label = 'Loading...' }) {
  return (
    <div className="py-16 flex flex-col items-center justify-center gap-3 text-slate-400">
      <div className="h-8 w-8 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin" />
      <p className="text-sm">{label}</p>
    </div>
  );
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/30 p-10 text-center flex flex-col items-center">
      {Icon && <Icon className="h-10 w-10 text-slate-500 mb-3" />}
      <h3 className="text-base font-semibold text-slate-200">{title}</h3>
      {description && <p className="text-sm text-slate-400 mt-1 max-w-md">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-2xl border border-slate-800 bg-slate-900 p-8 text-center">
            <AlertTriangle className="h-10 w-10 text-amber-400 mx-auto mb-3" />
            <h2 className="text-lg font-semibold">Something went wrong</h2>
            <p className="text-sm text-slate-400 mt-1">Please refresh the page to continue.</p>
            <button
              onClick={() => window.location.reload()}
              className="mt-4 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-sm font-medium"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

