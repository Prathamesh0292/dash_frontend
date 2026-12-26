import { useOutletContext } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  ListTodo,
  Plus,
  Timer,
} from 'lucide-react';
import { useTasks } from '../hooks/useTasks';
import { StatCard } from '../components/dashboard/StatCard';
import { StatusBreakdown } from '../components/dashboard/StatusBreakdown';
import { PriorityChart } from '../components/dashboard/PriorityChart';
import { RecentTasks } from '../components/dashboard/RecentTasks';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { ErrorBanner } from '../components/common/ErrorBanner';
import { EmptyState } from '../components/common/EmptyState';
import { Button } from '../components/common/Button';

export function DashboardPage() {
  const { tasks, stats, loading, error, fetchTasks, apiBaseUrl } = useTasks();
  const outletContext = useOutletContext();
  const openCreateModal = outletContext?.openCreateModal;

  if (loading && tasks.length === 0) {
    return <LoadingSpinner label="Fetching dashboard overview..." fullHeight />;
  }

  return (
    <div className="space-y-6">
      {error && (
        <ErrorBanner
          message={error}
          apiBaseUrl={apiBaseUrl}
          onRetry={() => fetchTasks()}
        />
      )}

      {/* Stat Cards */}
      <section
        aria-label="Task statistics"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <StatCard
          label="Total Tasks"
          value={stats.total}
          helper={
            stats.overdue > 0
              ? `${stats.overdue} task${stats.overdue === 1 ? '' : 's'} overdue`
              : 'All tasks on schedule'
          }
          icon={ListTodo}
          tone="indigo"
        />
        <StatCard
          label="Pending"
          value={stats.pending}
          helper="Waiting to be started"
          icon={Clock}
          tone="amber"
        />
        <StatCard
          label="In Progress"
          value={stats.inProgress}
          helper="Currently being worked on"
          icon={Timer}
          tone="blue"
        />
        <StatCard
          label="Completed"
          value={stats.completed}
          helper={`${stats.completionRate}% overall completion rate`}
          icon={CheckCircle2}
          tone="emerald"
        />
      </section>

      {!error && tasks.length === 0 ? (
        <EmptyState
          title="Your dashboard is empty"
          description="Create your first task to start tracking progress, priorities, and completion rates."
          action={
            openCreateModal && (
              <Button onClick={openCreateModal}>
                <Plus className="h-4 w-4" />
                Create First Task
              </Button>
            )
          }
        />
      ) : (
        <>
          {/* Breakdown charts */}
          <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <StatusBreakdown stats={stats} />
            <PriorityChart stats={stats} />
          </section>

          {/* Recent tasks */}
          <section>
            <RecentTasks tasks={tasks} />
          </section>
        </>
      )}
    </div>
  );
}
