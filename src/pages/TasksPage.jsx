import { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Plus, SearchX } from 'lucide-react';
import { useTasks } from '../hooks/useTasks';
import { useToast } from '../hooks/useToast';
import { useTaskFilters } from '../hooks/useTaskFilters';
import { TaskFilters } from '../components/tasks/TaskFilters';
import { TaskTable } from '../components/tasks/TaskTable';
import { TaskModal } from '../components/tasks/TaskModal';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { ErrorBanner } from '../components/common/ErrorBanner';
import { EmptyState } from '../components/common/EmptyState';
import { Pagination } from '../components/common/Pagination';
import { Button } from '../components/common/Button';

const PAGE_SIZE = 8;

export function TasksPage() {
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
  const outletContext = useOutletContext();
  const openCreateModal = outletContext?.openCreateModal;

  const {
    filters,
    filteredTasks,
    hasActiveFilters,
    updateFilter,
    resetFilters,
  } = useTaskFilters(tasks);

  const [editingTask, setEditingTask] = useState(null);
  const [deletingTask, setDeletingTask] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);

  const handleFilterChange = (key, value) => {
    updateFilter(key, value);
    setCurrentPage(1);
  };

  const handleResetFilters = () => {
    resetFilters();
    setCurrentPage(1);
  };

  const totalPages = Math.max(1, Math.ceil(filteredTasks.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedTasks = filteredTasks.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const handleEditSubmit = async (formData) => {
    await updateTask(editingTask.id, formData);
    setEditingTask(null);
    toast.success(`"${formData.title}" has been updated.`, 'Task updated');
  };

  const handleStatusChange = async (id, nextStatus) => {
    try {
      await updateTaskStatus(id, nextStatus);
      toast.success('Task status updated.', 'Status saved');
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
        onChange={handleFilterChange}
        onReset={handleResetFilters}
        hasActiveFilters={hasActiveFilters}
        resultCount={filteredTasks.length}
      />

      {loading && tasks.length === 0 ? (
        <LoadingSpinner label="Loading tasks..." fullHeight />
      ) : filteredTasks.length === 0 ? (
        hasActiveFilters ? (
          <EmptyState
            icon={SearchX}
            title="No matching tasks"
            description="Try adjusting your search query or clearing the status and priority filters."
            action={
              <Button variant="secondary" onClick={handleResetFilters}>
                Clear filters
              </Button>
            }
          />
        ) : (
          <EmptyState
            title="No tasks available"
            description="Create a new task to populate your task list."
            action={
              openCreateModal && (
                <Button onClick={openCreateModal}>
                  <Plus className="h-4 w-4" />
                  New Task
                </Button>
              )
            }
          />
        )
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
          <TaskTable
            tasks={paginatedTasks}
            onEdit={setEditingTask}
            onDelete={setDeletingTask}
            onStatusChange={handleStatusChange}
          />
          <Pagination
            currentPage={safePage}
            totalPages={totalPages}
            totalItems={filteredTasks.length}
            pageSize={PAGE_SIZE}
            onPageChange={setCurrentPage}
          />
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
