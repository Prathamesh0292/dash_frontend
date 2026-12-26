import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { TaskModal } from '../tasks/TaskModal';
import { ToastContainer } from '../common/ToastContainer';
import { useTasks } from '../../hooks/useTasks';
import { useToast } from '../../hooks/useToast';

function getPageMeta(pathname) {
  if (pathname === '/') {
    return {
      title: 'Dashboard',
      subtitle: 'Overview of task progress, priorities, and team workload',
    };
  }
  if (pathname === '/tasks') {
    return {
      title: 'Tasks',
      subtitle: 'Search, filter, update, and manage all project tasks',
    };
  }
  if (pathname === '/board') {
    return {
      title: 'Task Board',
      subtitle: 'Track work across Pending, In Progress, and Completed stages',
    };
  }
  if (pathname.startsWith('/tasks/')) {
    return {
      title: 'Task Details',
      subtitle: 'Inspect metadata, status, and edit task information',
    };
  }
  return {
    title: 'TaskFlow',
    subtitle: 'Task Management Dashboard',
  };
}

export function AppLayout() {
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const { createTask, mutating } = useTasks();
  const toast = useToast();

  const { title, subtitle } = getPageMeta(location.pathname);

  const handleCreateSubmit = async (formData) => {
    await createTask(formData);
    setCreateModalOpen(false);
    toast.success(`"${formData.title}" has been created.`, 'Task created');
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex min-h-screen flex-col lg:pl-64">
        <Topbar
          title={title}
          subtitle={subtitle}
          onMenuClick={() => setSidebarOpen(true)}
          onCreateTask={() => setCreateModalOpen(true)}
        />

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <Outlet context={{ openCreateModal: () => setCreateModalOpen(true) }} />
        </main>
      </div>

      <TaskModal
        isOpen={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        onSubmit={handleCreateSubmit}
        submitting={mutating}
      />

      <ToastContainer />
    </div>
  );
}
