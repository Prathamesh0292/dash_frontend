import { Link } from 'react-router-dom';
import { Calendar, Pencil, Trash2 } from 'lucide-react';
import { STATUS_OPTIONS } from '../../utils/constants';
import { formatDate, getInitials, isOverdue } from '../../utils/formatters';
import { PriorityBadge } from './TaskBadges';

export function TaskCard({ task, onEdit, onDelete, onStatusChange }) {
  const overdue = isOverdue(task);

  return (
    <article className="flex flex-col rounded-xl border border-slate-200 bg-white p-4 shadow-2xs transition-shadow hover:shadow-sm">
      <div className="flex items-start justify-between gap-2">
        <PriorityBadge priority={task.priority} />
        <div className="flex items-center gap-0.5">
          <button
            type="button"
            onClick={() => onEdit(task)}
            aria-label={`Edit ${task.title}`}
            className="cursor-pointer rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(task)}
            aria-label={`Delete ${task.title}`}
            className="cursor-pointer rounded-md p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <Link
        to={`/tasks/${task.id}`}
        className="mt-2.5 text-sm font-semibold text-slate-900 hover:text-indigo-600"
      >
        {task.title}
      </Link>

      {task.description && (
        <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-500">
          {task.description}
        </p>
      )}

      <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
        <span
          className={`inline-flex items-center gap-1 text-[11px] ${
            overdue ? 'font-semibold text-rose-600' : 'text-slate-500'
          }`}
        >
          <Calendar className="h-3 w-3" />
          {formatDate(task.dueDate)}
        </span>

        {task.assignee && (
          <span
            className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-100 text-[10px] font-semibold text-indigo-700"
            title={task.assignee}
          >
            {getInitials(task.assignee)}
          </span>
        )}
      </div>

      <div className="mt-3">
        <select
          aria-label={`Change status for ${task.title}`}
          value={task.status}
          onChange={(e) => onStatusChange(task.id, e.target.value)}
          className="w-full cursor-pointer rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
        >
          {STATUS_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              Move to: {option.label}
            </option>
          ))}
        </select>
      </div>
    </article>
  );
}
