import { Menu, Plus, RefreshCw } from 'lucide-react';
import { Button } from '../common/Button';
import { useTasks } from '../../hooks/useTasks';

export function Topbar({ title, subtitle, onMenuClick, onCreateTask }) {
  const { loading, fetchTasks, lastSyncedAt } = useTasks();

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white/90 px-4 backdrop-blur-sm sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
          className="cursor-pointer rounded-lg p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900 lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="min-w-0">
          <h1 className="truncate text-lg font-semibold text-slate-900 sm:text-xl">
            {title}
          </h1>
          {subtitle && (
            <p className="hidden truncate text-xs text-slate-500 sm:block">
              {subtitle}
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        {lastSyncedAt && (
          <span className="hidden text-xs text-slate-400 xl:inline">
            Synced {lastSyncedAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        )}
        <Button
          variant="secondary"
          size="sm"
          onClick={() => fetchTasks()}
          disabled={loading}
          aria-label="Refresh tasks"
          title="Refresh tasks from API"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span className="hidden sm:inline">Refresh</span>
        </Button>
        <Button variant="primary" size="sm" onClick={onCreateTask}>
          <Plus className="h-4 w-4" />
          <span>New Task</span>
        </Button>
      </div>
    </header>
  );
}
