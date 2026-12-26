import { NavLink } from 'react-router-dom';
import {
  CheckSquare,
  Columns3,
  LayoutDashboard,
  X,
} from 'lucide-react';
import logo from '../../assets/logo.svg';
import { useTasks } from '../../hooks/useTasks';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/tasks', label: 'All Tasks', icon: CheckSquare, badgeKey: 'total' },
  { to: '/board', label: 'Board View', icon: Columns3 },
];

export function Sidebar({ isOpen, onClose }) {
  const { stats, connectionStatus, apiBaseUrl } = useTasks();

  const statusIndicator =
    connectionStatus === 'connected'
      ? { dot: 'bg-emerald-500', label: 'API Connected' }
      : connectionStatus === 'offline'
        ? { dot: 'bg-rose-500', label: 'API Unreachable' }
        : { dot: 'bg-amber-400 animate-pulse', label: 'Checking API...' };

  const navContent = (
    <div className="flex h-full flex-col bg-slate-900 text-slate-300">
      {/* Brand header */}
      <div className="flex h-16 items-center justify-between border-b border-slate-800 px-5">
        <NavLink
          to="/"
          onClick={onClose}
          className="flex items-center gap-3 text-white"
        >
          <img src={logo} alt="TaskFlow logo" className="h-8 w-8 rounded-lg" />
          <div className="leading-tight">
            <span className="block text-base font-semibold tracking-tight text-white">
              TaskFlow
            </span>
            <span className="block text-[11px] font-medium text-slate-400">
              Workspace Console
            </span>
          </div>
        </NavLink>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close navigation menu"
          className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 px-3 py-5" aria-label="Main navigation">
        <p className="mb-2 px-3 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
          Workspace
        </p>
        {NAV_ITEMS.map(({ to, label, icon: Icon, end, badgeKey }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={onClose}
            className={({ isActive }) =>
              `group flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <span className="flex items-center gap-3">
                  <Icon
                    className={`h-4.5 w-4.5 shrink-0 ${
                      isActive
                        ? 'text-white'
                        : 'text-slate-400 group-hover:text-slate-200'
                    }`}
                  />
                  {label}
                </span>
                {badgeKey && stats[badgeKey] > 0 && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                      isActive
                        ? 'bg-indigo-500/80 text-white'
                        : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    {stats[badgeKey]}
                  </span>
                )}
              </>
            )}
          </NavLink>
        ))}

        {/* Quick stats summary */}
        <div className="mt-8 rounded-xl border border-slate-800 bg-slate-800/40 p-3.5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-300">
            <span>Completion Rate</span>
            <span className="text-white">{stats.completionRate}%</span>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-700">
            <div
              className="h-full rounded-full bg-indigo-500 transition-all duration-500"
              style={{ width: `${stats.completionRate}%` }}
            />
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2 text-center">
            <div className="rounded-lg bg-slate-900/60 py-1.5">
              <span className="block text-xs font-semibold text-amber-400">
                {stats.pending}
              </span>
              <span className="block text-[10px] text-slate-400">Pending</span>
            </div>
            <div className="rounded-lg bg-slate-900/60 py-1.5">
              <span className="block text-xs font-semibold text-blue-400">
                {stats.inProgress}
              </span>
              <span className="block text-[10px] text-slate-400">Active</span>
            </div>
            <div className="rounded-lg bg-slate-900/60 py-1.5">
              <span className="block text-xs font-semibold text-emerald-400">
                {stats.completed}
              </span>
              <span className="block text-[10px] text-slate-400">Done</span>
            </div>
          </div>
        </div>
      </nav>

      {/* Footer API Status */}
      <div className="border-t border-slate-800 p-4">
        <div className="rounded-xl bg-slate-800/50 px-3 py-2.5">
          <div className="flex items-center gap-2">
            <span className={`h-2 w-2 rounded-full ${statusIndicator.dot}`} />
            <span className="text-xs font-medium text-slate-200">
              {statusIndicator.label}
            </span>
          </div>
          <p
            className="mt-1 truncate font-mono text-[11px] text-slate-400"
            title={apiBaseUrl}
          >
            {apiBaseUrl}
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop fixed sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-64">
        {navContent}
      </aside>

      {/* Mobile drawer overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs"
            onClick={onClose}
          />
          <aside className="relative flex w-64 max-w-[82vw] flex-col shadow-2xl">
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
}
