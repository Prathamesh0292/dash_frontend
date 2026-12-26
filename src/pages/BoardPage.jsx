import { useState } from 'react';
import { useTasks } from '../hooks/useTasks';
import { useToast } from '../hooks/useToast';
import { useTaskFilters } from '../hooks/useTaskFilters';
import { STATUS_META, STATUS_OPTIONS } from '../utils/constants';
import { TaskCard } from '../components/tasks/TaskCard';
import { TaskFilters } from '../components/tasks/TaskFilters';
import { TaskModal } from '../components/tasks/TaskModal';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { ErrorBanner } from '../components/common/ErrorBanner';

export function BoardPage() {
  const {
    tasks,
    loading,
    mutating,
    error,
    apiBaseUrl,
    fetchTasks,
    updateTask,
    updateTaskStatus,
    deleteTask,
  } = useTasks();
  const toast = useToast();

  const {
    filters,
    filteredTasks,
    hasActiveFilters,
    updateFilter,
    resetFilters,
  } = useTaskFilters(tasks);

  const [editingTask, setEditingTask] = useState(null);
  const [deletingTask, setDeletingTask] = useState(null);

  const handleEditSubmit = async (formData) => {
    await updateTask(editingTask.id, formData);
    setEditingTask(null);
    toast.success(`"${formData.title}" has been updated.`, 'Task updated');
  };

  const handleStatusChange = async (id, nextStatus) => {
    try {
      await updateTaskStatus(id, nextStatus);
      toast.success('Moved task to new stage.', 'Status updated');
    } catch (err) {
      toast.error(err?.userMessage || 'Could not update task status.');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingTask) return;
    try {
      await deleteTask(deletingTask.id);
      toast.success(`"${deletingTask.title}" has been deleted.`, 'Task deleted');
      setDeletingTask(null);
    } catch (err) {
      toast.error(err?.userMessage || 'Could not delete task.');
    }
  };

  return (
    <div className="space-y-5">
      {error && (
        <ErrorBanner
          message={error}
          apiBaseUrl={apiBaseUrl}
          onRetry={() => fetchTasks()}
        />
      )}

      <TaskFilters
        filters={filters}
        onChange={updateFilter}
        onReset={resetFilters}
        hasActiveFilters={hasActiveFilters}
        resultCount={filteredTasks.length}
      />

      {loading && tasks.length === 0 ? (
        <LoadingSpinner label="Loading board..." fullHeight />
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {STATUS_OPTIONS.map((column) => {
            const meta = STATUS_META[column.value];
            const columnTasks = filteredTasks.filter(
              (task) => task.status === column.value
            );

            return (
              <section
                key={column.value}
                aria-label={`${column.label} column`}
                className={`flex flex-col rounded-2xl border border-slate-200/80 border-t-4 ${meta.columnAccent} bg-slate-100/70 p-3.5`}
              >
                <div className="mb-3 flex items-center justify-between px-1">
                  <div className="flex items-center gap-2">
                    <span className={`h-2.5 w-2.5 rounded-full ${meta.dotClass}`} />
                    <h2 className="text-sm font-semibold text-slate-900">
                      {column.label}
                    </h2>
                  </div>
                  <span className="rounded-full bg-white px-2 py-0.5 text-xs font-semibold text-slate-600 ring-1 ring-slate-200">
                    {columnTasks.length}
                  </span>
                </div>

                {columnTasks.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-slate-300 bg-white/50 px-3 py-8 text-center text-xs text-slate-500">
                    No {column.label.toLowerCase()} tasks
                  </div>
                ) : (
                  <div className="space-y-3">
                    {columnTasks.map((task) => (
                      <TaskCard
                        key={task.id}
                        task={task}
                        onEdit={setEditingTask}
                        onDelete={setDeletingTask}
                        onStatusChange={handleStatusChange}
                      />
                    ))}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}

      <TaskModal
        isOpen={Boolean(editingTask)}
        task={editingTask}
        onClose={() => setEditingTask(null)}
        onSubmit={handleEditSubmit}
        submitting={mutating}
      />

      <ConfirmDialog
        isOpen={Boolean(deletingTask)}
        title="Delete task"
        message={
          deletingTask
            ? `Are you sure you want to permanently delete "${deletingTask.title}"? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete task"
        loading={mutating}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingTask(null)}
      />
    </div>
  );
}
