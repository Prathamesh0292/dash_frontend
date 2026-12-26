import { Link } from 'react-router-dom';
import { ArrowRight, Calendar } from 'lucide-react';
import { PriorityBadge, StatusBadge } from '../tasks/TaskBadges';
import { formatDate, isOverdue } from '../../utils/formatters';

export function RecentTasks({ tasks }) {
  const recent = [...tasks]
    .sort((a, b) => {
      const ta = new Date(a.updatedAt || a.createdAt || 0).getTime();
      const tb = new Date(b.updatedAt || b.createdAt || 0).getTime();
      return tb - ta;
    })
    .slice(0, 5);

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white shadow-xs">
      <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900">Recent Tasks</h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Latest updates across your workspace
          </p>
        </div>
        <Link
          to="/tasks"
          className="inline-flex items-center gap-1 text-sm font-medium text-indigo-600 hover:text-indigo-700"
        >
          View all
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {recent.length === 0 ? (
        <div className="px-5 py-10 text-center text-sm text-slate-500">
          No tasks yet. Click <span className="font-medium text-slate-700">New Task</span> to add your first item.
        </div>
      ) : (
        <ul className="divide-y divide-slate-100">
          {recent.map((task) => {
            const overdue = isOverdue(task);
            return (
              <li key={task.id}>
                <Link
                  to={`/tasks/${task.id}`}
                  className="flex flex-col gap-3 px-5 py-3.5 transition-colors hover:bg-slate-50 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-slate-900">
                      {task.title}
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                      <span
                        className={`inline-flex items-center gap-1 ${
                          overdue ? 'font-medium text-rose-600' : ''
                        }`}
                      >
                        <Calendar className="h-3.5 w-3.5" />
                        {formatDate(task.dueDate)}
                        {overdue && ' (Overdue)'}
                      </span>
                      {task.assignee && <span>Assigned to {task.assignee}</span>}
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <PriorityBadge priority={task.priority} />
                    <StatusBadge status={task.status} />
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
