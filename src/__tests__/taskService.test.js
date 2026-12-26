import { beforeEach, describe, expect, it, vi } from 'vitest';
import axios from 'axios';
import apiClient, { extractErrorMessage } from '../services/api';
import taskService, {
  buildTaskPayload,
  normalizeStats,
  normalizeTask,
} from '../services/taskService';

vi.mock('../services/api', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    default: {
      get: vi.fn(),
      post: vi.fn(),
      put: vi.fn(),
      patch: vi.fn(),
      delete: vi.fn(),
    },
  };
});

describe('taskService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('normalizes task DTOs from Spring Boot TaskResponse shape', () => {
    const result = normalizeTask({
      id: 7,
      title: 'Deploy frontend',
      status: 'UNKNOWN_STATUS',
      priority: 'INVALID_PRIORITY',
      dueDate: '2026-12-30',
      createdAt: '2026-12-26T18:55:00',
      updatedAt: '2026-12-26T19:00:00',
    });

    expect(result).toEqual({
      id: 7,
      title: 'Deploy frontend',
      description: '',
      status: 'PENDING',
      priority: 'MEDIUM',
      dueDate: '2026-12-30',
      createdAt: '2026-12-26T18:55:00',
      updatedAt: '2026-12-26T19:00:00',
    });
  });

  it('normalizes stats DTO from Spring Boot TaskStatsResponse shape', () => {
    expect(
      normalizeStats({
        totalTasks: 10,
        pendingTasks: 3,
        inProgressTasks: 2,
        completedTasks: 5,
        overdueTasks: 1,
        highPriorityTasks: 4,
        mediumPriorityTasks: 4,
        lowPriorityTasks: 2,
        completionRate: 50.0,
      })
    ).toEqual({
      total: 10,
      pending: 3,
      inProgress: 2,
      completed: 5,
      overdue: 1,
      highPriority: 4,
      mediumPriority: 4,
      lowPriority: 2,
      completionRate: 50,
    });
  });

  it('builds TaskRequest payload matching backend DTO fields', () => {
    const payload = buildTaskPayload({
      title: '  Ship UI  ',
      description: '   ',
      status: 'IN_PROGRESS',
      priority: 'HIGH',
      dueDate: '',
    });

    expect(payload).toEqual({
      title: 'Ship UI',
      description: null,
      status: 'IN_PROGRESS',
      priority: 'HIGH',
      dueDate: null,
    });
  });

  it('passes non-ALL query filters on GET /api/tasks', async () => {
    apiClient.get.mockResolvedValue({
      data: [
        { id: 1, title: 'Task One', status: 'PENDING', priority: 'HIGH' },
      ],
    });

    const tasks = await taskService.getAll({ status: 'ALL', priority: 'HIGH', search: 'one' });

    expect(apiClient.get).toHaveBeenCalledWith('/api/tasks', {
      params: { priority: 'HIGH', search: 'one' },
    });
    expect(tasks).toHaveLength(1);
    expect(tasks[0].title).toBe('Task One');
  });

  it('calls PATCH /api/tasks/{id}/status with { status }', async () => {
    apiClient.patch.mockResolvedValue({
      data: { id: 42, title: 'Migrate API', status: 'COMPLETED', priority: 'HIGH' },
    });

    const updated = await taskService.updateStatus(42, 'COMPLETED');

    expect(apiClient.patch).toHaveBeenCalledWith('/api/tasks/42/status', {
      status: 'COMPLETED',
    });
    expect(updated.status).toBe('COMPLETED');
  });

  it('fetches and normalizes GET /api/tasks/stats', async () => {
    apiClient.get.mockResolvedValue({
      data: {
        totalTasks: 4,
        pendingTasks: 1,
        inProgressTasks: 1,
        completedTasks: 2,
        overdueTasks: 0,
        highPriorityTasks: 2,
        mediumPriorityTasks: 1,
        lowPriorityTasks: 1,
        completionRate: 50.0,
      },
    });

    const stats = await taskService.getStats();

    expect(apiClient.get).toHaveBeenCalledWith('/api/tasks/stats');
    expect(stats.total).toBe(4);
    expect(stats.completionRate).toBe(50);
  });

  it('extracts backend validationErrors map cleanly', () => {
    const axiosErr = new axios.AxiosError('Bad Request');
    axiosErr.response = {
      status: 400,
      data: {
        status: 400,
        error: 'Bad Request',
        message: 'Validation failed for one or more fields',
        validationErrors: {
          title: 'Title is required',
        },
      },
    };

    expect(extractErrorMessage(axiosErr)).toBe('title: Title is required');
  });
});
