import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import taskService from '../services/taskService';
import { API_BASE_URL, extractErrorMessage } from '../services/api';
import { TASK_PRIORITY, TASK_STATUS } from '../utils/constants';
import { isOverdue } from '../utils/formatters';

export const TaskContext = createContext(null);

function computeStats(tasks) {
  const total = tasks.length;
  const pending = tasks.filter((t) => t.status === TASK_STATUS.PENDING).length;
  const inProgress = tasks.filter((t) => t.status === TASK_STATUS.IN_PROGRESS).length;
  const completed = tasks.filter((t) => t.status === TASK_STATUS.COMPLETED).length;
  const highPriority = tasks.filter((t) => t.priority === TASK_PRIORITY.HIGH).length;
  const mediumPriority = tasks.filter((t) => t.priority === TASK_PRIORITY.MEDIUM).length;
  const lowPriority = tasks.filter((t) => t.priority === TASK_PRIORITY.LOW).length;
  const overdue = tasks.filter(isOverdue).length;
  const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

  return {
    total,
    pending,
    inProgress,
    completed,
    highPriority,
    mediumPriority,
    lowPriority,
    overdue,
    completionRate,
  };
}

export function TaskProvider({ children }) {
  const [tasks, setTasks] = useState([]);
  const [serverStats, setServerStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [mutating, setMutating] = useState(false);
  const [error, setError] = useState(null);
  const [connectionStatus, setConnectionStatus] = useState('checking'); // checking | connected | offline
  const [lastSyncedAt, setLastSyncedAt] = useState(null);

  const refreshStats = useCallback(async () => {
    try {
      const statsData = await taskService.getStats();
      if (statsData) {
        setServerStats(statsData);
      }
    } catch {
      // Fall back to locally computed stats when stats endpoint is unavailable
      setServerStats(null);
    }
  }, []);

  const fetchTasks = useCallback(async ({ silent = false } = {}) => {
    if (!silent) {
      setLoading(true);
    }
    setError(null);

    try {
      const [tasksData, statsResult] = await Promise.allSettled([
        taskService.getAll(),
        taskService.getStats(),
      ]);

      if (tasksData.status === 'rejected') {
        throw tasksData.reason;
      }

      setTasks(tasksData.value);
      setServerStats(statsResult.status === 'fulfilled' ? statsResult.value : null);
      setConnectionStatus('connected');
      setLastSyncedAt(new Date());
      return tasksData.value;
    } catch (err) {
      const message = err?.userMessage || extractErrorMessage(err);
      setError(message);
      setConnectionStatus('offline');
      return null;
    } finally {
      if (!silent) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    const loadInitialTasks = async () => {
      try {
        const [tasksData, statsResult] = await Promise.allSettled([
          taskService.getAll(),
          taskService.getStats(),
        ]);

        if (tasksData.status === 'rejected') {
          throw tasksData.reason;
        }

        if (!cancelled) {
          setTasks(tasksData.value);
          setServerStats(
            statsResult.status === 'fulfilled' ? statsResult.value : null
          );
          setConnectionStatus('connected');
          setLastSyncedAt(new Date());
        }
      } catch (err) {
        if (!cancelled) {
          const message = err?.userMessage || extractErrorMessage(err);
          setError(message);
          setConnectionStatus('offline');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadInitialTasks();

    return () => {
      cancelled = true;
    };
  }, []);

  const createTask = useCallback(
    async (payload) => {
      setMutating(true);
      try {
        const created = await taskService.create(payload);
        if (created) {
          setTasks((prev) => [created, ...prev]);
          setConnectionStatus('connected');
          setLastSyncedAt(new Date());
          refreshStats();
        }
        return created;
      } finally {
        setMutating(false);
      }
    },
    [refreshStats]
  );

  const updateTask = useCallback(
    async (id, payload) => {
      setMutating(true);
      try {
        const updated = await taskService.update(id, payload);
        if (updated) {
          setTasks((prev) =>
            prev.map((item) => (String(item.id) === String(id) ? updated : item))
          );
          setConnectionStatus('connected');
          setLastSyncedAt(new Date());
          refreshStats();
        }
        return updated;
      } finally {
        setMutating(false);
      }
    },
    [refreshStats]
  );

  const updateTaskStatus = useCallback(
    async (id, status) => {
      const existing = tasks.find((item) => String(item.id) === String(id));
      if (!existing || existing.status === status) return existing;

      // Optimistic update with rollback on failure
      setTasks((prev) =>
        prev.map((item) =>
          String(item.id) === String(id)
            ? { ...item, status, updatedAt: new Date().toISOString() }
            : item
        )
      );
      setServerStats(null);

      try {
        const updated = await taskService.updateStatus(id, status);
        if (updated) {
          setTasks((prev) =>
            prev.map((item) => (String(item.id) === String(id) ? updated : item))
          );
        }
        setConnectionStatus('connected');
        setLastSyncedAt(new Date());
        refreshStats();
        return updated;
      } catch (err) {
        // Rollback optimistic change
        setTasks((prev) =>
          prev.map((item) => (String(item.id) === String(id) ? existing : item))
        );
        refreshStats();
        throw err;
      }
    },
    [tasks, refreshStats]
  );

  const deleteTask = useCallback(
    async (id) => {
      setMutating(true);
      try {
        await taskService.remove(id);
        setTasks((prev) => prev.filter((item) => String(item.id) !== String(id)));
        setConnectionStatus('connected');
        setLastSyncedAt(new Date());
        refreshStats();
        return true;
      } finally {
        setMutating(false);
      }
    },
    [refreshStats]
  );

  const stats = useMemo(() => serverStats || computeStats(tasks), [serverStats, tasks]);

  const value = useMemo(
    () => ({
      tasks,
      stats,
      loading,
      mutating,
      error,
      connectionStatus,
      lastSyncedAt,
      apiBaseUrl: API_BASE_URL,
      fetchTasks,
      createTask,
      updateTask,
      updateTaskStatus,
      deleteTask,
      clearError: () => setError(null),
    }),
    [
      tasks,
      stats,
      loading,
      mutating,
      error,
      connectionStatus,
      lastSyncedAt,
      fetchTasks,
      createTask,
      updateTask,
      updateTaskStatus,
      deleteTask,
    ]
  );

  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>;
}
