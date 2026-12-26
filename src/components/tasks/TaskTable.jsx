import { Link } from 'react-router-dom';
import { Calendar, Eye, Pencil, Trash2 } from 'lucide-react';
import { STATUS_OPTIONS } from '../../utils/constants';
import { formatDate, getInitials, isOverdue } from '../../utils/formatters';
import { PriorityBadge } from './TaskBadges';

export function TaskTable({ tasks, onEdit, onDelete, onStatusChange }) {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-slate-200 text-left">
        <thead className="bg-slate-50/80">
          <tr>
            <th className="px-5 py-3 text-xs font-semibold tracking-wider text-slate-500 uppercase">
              Task
            </th>
            <th className="px-4 py-3 text-xs font-semibold tracking-wider text-slate-500 uppercase">
              Status
            </th>
            <th className="px-4 py-3 text-xs font-semibold tracking-wider text-slate-500 uppercase">
              Priority
            </th>
            <th className="px-4 py-3 text-xs font-semibold tracking-wider text-slate-500 uppercase">
              Assignee
            </th>
            <th className="px-4 py-3 text-xs font-semibold tracking-wider text-slate-500 uppercase">
              Due Date
            </th>
            <th className="px-5 py-3 text-right text-xs font-semibold tracking-wider text-slate-500 uppercase">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 bg-white">
          {tasks.map((task) => {
            const overdue = isOverdue(task);
            return (
              <tr
                key={task.id}
                className="transition-colors hover:bg-slate-50/80"
              >
                <td className="max-w-xs px-5 py-4">
                  <Link
                    to={`/tasks/${task.id}`}
                    className="block truncate text-sm font-semibold text-slate-900 hover:text-indigo-600"
                  >
                    {task.title}
                  </Link>
                  {task.description && (
                    <p className="mt-0.5 truncate text-xs text-slate-500">
                      {task.description}
                    </p>
                  )}
                </td>
                <td className="px-4 py-4">
                  <select
                    aria-label={`Change status for ${task.title}`}
                    value={task.status}
                    onChange={(e) => onStatusChange(task.id, e.target.value)}
                    className="cursor-pointer rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  >
                    {STATUS_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="px-4 py-4">
                  <PriorityBadge priority={task.priority} />
                </td>
                <td className="px-4 py-4">
                  {task.assignee ? (
                    <div className="flex items-center gap-2">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-[10px] font-semibold text-indigo-700">
                        {getInitials(task.assignee)}
                      </span>
                      <span className="truncate text-sm text-slate-700">
                        {task.assignee}
                      </span>
                    </div>
                  ) : (
                    <span className="text-xs text-slate-400">Unassigned</span>
                  )}
                </td>
                <td className="px-4 py-4 whitespace-nowrap">
                  <span
                    className={`inline-flex items-center gap-1.5 text-xs ${
                      overdue
                        ? 'font-semibold text-rose-600'
                        : 'text-slate-600'
                    }`}
                  >
                    <Calendar className="h-3.5 w-3.5" />
                    {formatDate(task.dueDate)}
                  </span>
                </td>
                <td className="px-5 py-4 text-right whitespace-nowrap">
                  <div className="inline-flex items-center gap-1">
                    <Link
                      to={`/tasks/${task.id}`}
                      title="View task"
                      aria-label={`View ${task.title}`}
                      className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-indigo-600"
                    >
                      <Eye className="h-4 w-4" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => onEdit(task)}
                      title="Edit task"
                      aria-label={`Edit ${task.title}`}
                      className="cursor-pointer rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(task)}
                      title="Delete task"
                      aria-label={`Delete ${task.title}`}
                      className="cursor-pointer rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
