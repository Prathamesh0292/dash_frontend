import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Clock,
  Pencil,
  Trash2,
  User,
} from 'lucide-react';
import taskService from '../services/taskService';
import { useTasks } from '../hooks/useTasks';
import { useToast } from '../hooks/useToast';
import { STATUS_OPTIONS } from '../utils/constants';
import { formatDate, formatDateTime, isOverdue } from '../utils/formatters';
import { PriorityBadge, StatusBadge } from '../components/tasks/TaskBadges';
import { TaskModal } from '../components/tasks/TaskModal';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { ErrorBanner } from '../components/common/ErrorBanner';
import { Button } from '../components/common/Button';

export function TaskDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { tasks, mutating, apiBaseUrl, updateTask, updateTaskStatus, deleteTask } =
    useTasks();

  const cachedTask = tasks.find((item) => String(item.id) === String(id)) || null;
  const [task, setTask] = useState(cachedTask);
  const [loading, setLoading] = useState(!cachedTask);
  const [error, setError] = useState(null);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadTask() {
      if (cachedTask) {
        setTask(cachedTask);
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);
      try {
        const fetched = await taskService.getById(id);
        if (active) setTask(fetched);
      } catch (err) {
        if (active) setError(err?.userMessage || 'Unable to load task details.');
      } finally {
        if (active) setLoading(false);
      }
    }

    loadTask();
    return () => {
      active = false;
    };
  }, [id, cachedTask]);

  const handleEditSubmit = async (formData) => {
    const updated = await updateTask(task.id, formData);
    setTask(updated);
    setEditOpen(false);
    toast.success('Task changes saved.', 'Task updated');
  };

  const handleStatusChange = async (nextStatus) => {
    try {
      const updated = await updateTaskStatus(task.id, nextStatus);
      setTask(updated || { ...task, status: nextStatus });
      toast.success('Task status updated.', 'Status saved');
    } catch (err) {
      toast.error(err?.userMessage || 'Could not update status.');
    }
  };

  const handleDelete = async () => {
    try {
      await deleteTask(task.id);
      toast.success(`"${task.title}" has been deleted.`, 'Task deleted');
      navigate('/tasks', { replace: true });
    } catch (err) {
      toast.error(err?.userMessage || 'Could not delete task.');
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading task details..." fullHeight />;
  }

  return (
    <div className="space-y-5">
      <Link
        to="/tasks"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to tasks
      </Link>

      {error || !task ? (
        <ErrorBanner
          message={error || 'The requested task could not be found.'}
          apiBaseUrl={apiBaseUrl}
          onRetry={() => window.location.reload()}
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Main content */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs lg:col-span-2">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={task.status} />
                <PriorityBadge priority={task.priority} />
                {isOverdue(task) && (
                  <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-700 ring-1 ring-inset ring-rose-600/20">
                    Overdue
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <Button variant="secondary" size="sm" onClick={() => setEditOpen(true)}>
                  <Pencil className="h-3.5 w-3.5" />
                  Edit
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => setDeleteOpen(true)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </Button>
              </div>
            </div>

            <h2 className="mt-5 text-2xl font-bold tracking-tight text-slate-900">
              {task.title}
            </h2>

            <div className="mt-6 border-t border-slate-100 pt-5">
              <h3 className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                Description
              </h3>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-700">
                {task.description || 'No description provided for this task.'}
              </p>
            </div>
          </div>

          {/* Metadata sidebar */}
          <aside className="space-y-4">
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
              <h3 className="text-sm font-semibold text-slate-900">Task Details</h3>

              <div className="mt-4">
                <label
                  htmlFor="detail-status"
                  className="block text-xs font-medium text-slate-500"
                >
                  Quick Status Update
                </label>
                <select
                  id="detail-status"
                  value={task.status}
                  onChange={(e) => handleStatusChange(e.target.value)}
                  className="mt-1.5 w-full cursor-pointer rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                >
                  {STATUS_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              <dl className="mt-5 space-y-3 border-t border-slate-100 pt-4 text-sm">
                <div className="flex items-center justify-between gap-2">
                  <dt className="flex items-center gap-2 text-slate-500">
                    <User className="h-4 w-4" />
                    Assignee
                  </dt>
                  <dd className="font-medium text-slate-900">
                    {task.assignee || 'Unassigned'}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="flex items-center gap-2 text-slate-500">
                    <Calendar className="h-4 w-4" />
                    Due Date
                  </dt>
                  <dd
                    className={`font-medium ${
                      isOverdue(task) ? 'text-rose-600' : 'text-slate-900'
                    }`}
                  >
                    {formatDate(task.dueDate)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="flex items-center gap-2 text-slate-500">
                    <Clock className="h-4 w-4" />
                    Created
                  </dt>
                  <dd className="text-right text-xs text-slate-600">
                    {formatDateTime(task.createdAt)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="flex items-center gap-2 text-slate-500">
                    <Clock className="h-4 w-4" />
                    Updated
                  </dt>
                  <dd className="text-right text-xs text-slate-600">
                    {formatDateTime(task.updatedAt)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                  <dt className="text-slate-500">Task ID</dt>
                  <dd className="font-mono text-xs text-slate-600">#{task.id}</dd>
                </div>
              </dl>
            </div>
          </aside>
        </div>
      )}

      <TaskModal
        isOpen={editOpen}
        task={task}
        onClose={() => setEditOpen(false)}
        onSubmit={handleEditSubmit}
        submitting={mutating}
      />

      <ConfirmDialog
        isOpen={deleteOpen}
        title="Delete task"
        message={
          task
            ? `Are you sure you want to permanently delete "${task.title}"? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete task"
        loading={mutating}
        onConfirm={handleDelete}
        onCancel={() => setDeleteOpen(false)}
      />
    </div>
  );
}
