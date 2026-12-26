import { beforeEach, describe, expect, it, vi } from 'vitest';
import apiClient from '../services/api';
import taskService, { buildTaskPayload, normalizeTask } from '../services/taskService';

vi.mock('../services/api', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn(),
  },
  API_BASE_URL: 'http://localhost:8080',
  extractErrorMessage: (err) => err?.message || 'Error',
}));

describe('taskService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('normalizes task DTOs with safe defaults', () => {
    const result = normalizeTask({
      id: 7,
      title: 'Deploy frontend',
      status: 'UNKNOWN_STATUS',
      priority: 'INVALID_PRIORITY',
      due_date: '2026-12-30',
    });

    expect(result).toEqual({
      id: 7,
      title: 'Deploy frontend',
      description: '',
      status: 'PENDING',
      priority: 'MEDIUM',
      dueDate: '2026-12-30',
      assignee: '',
      createdAt: null,
      updatedAt: null,
    });
  });

  it('builds clean request payloads by trimming strings and nulling empty fields', () => {
    const payload = buildTaskPayload({
      title: '  Ship UI  ',
      description: '  Final checks  ',
      status: 'IN_PROGRESS',
      priority: 'HIGH',
      dueDate: '',
      assignee: '   ',
    });

    expect(payload).toEqual({
      title: 'Ship UI',
      description: 'Final checks',
      status: 'IN_PROGRESS',
      priority: 'HIGH',
      dueDate: null,
      assignee: null,
    });
  });

  it('unwraps Spring Boot Page responses on getAll', async () => {
    apiClient.get.mockResolvedValue({
      data: {
        content: [
          { id: 1, title: 'Task One', status: 'PENDING', priority: 'LOW' },
          { id: 2, title: 'Task Two', status: 'COMPLETED', priority: 'HIGH' },
        ],
      },
    });

    const tasks = await taskService.getAll({ status: 'ALL', priority: 'HIGH' });

    expect(apiClient.get).toHaveBeenCalledWith('/api/tasks', {
      params: { priority: 'HIGH' },
    });
    expect(tasks).toHaveLength(2);
    expect(tasks[0].title).toBe('Task One');
  });

  it('falls back to PUT when PATCH /status returns 404', async () => {
    const existing = {
      id: 42,
      title: 'Migrate API',
      description: 'Update endpoints',
      status: 'PENDING',
      priority: 'HIGH',
      dueDate: '2026-12-31',
      assignee: 'Sam',
    };

    apiClient.patch.mockRejectedValue({ response: { status: 404 } });
    apiClient.put.mockResolvedValue({
      data: { ...existing, status: 'COMPLETED' },
    });

    const updated = await taskService.updateStatus(42, 'COMPLETED', existing);

    expect(apiClient.patch).toHaveBeenCalledWith('/api/tasks/42/status', {
      status: 'COMPLETED',
    });
    expect(apiClient.put).toHaveBeenCalledWith(
      '/api/tasks/42',
      expect.objectContaining({ status: 'COMPLETED', title: 'Migrate API' })
    );
    expect(updated.status).toBe('COMPLETED');
  });
});
