import apiClient from './api';
import { TASK_PRIORITY, TASK_STATUS } from '../utils/constants';

const TASKS_ENDPOINT = '/api/tasks';

/**
 * Normalizes a TaskResponse DTO from the Spring Boot backend.
 * Backend shape: { id, title, description, status, priority, dueDate, createdAt, updatedAt }
 */
export function normalizeTask(raw) {
  if (!raw || typeof raw !== 'object') return null;

  const status = Object.values(TASK_STATUS).includes(raw.status)
    ? raw.status
    : TASK_STATUS.PENDING;

  const priority = Object.values(TASK_PRIORITY).includes(raw.priority)
    ? raw.priority
    : TASK_PRIORITY.MEDIUM;

  return {
    id: raw.id,
    title: raw.title ?? 'Untitled task',
    description: raw.description ?? '',
    status,
    priority,
    dueDate: raw.dueDate ?? '',
    createdAt: raw.createdAt ?? null,
    updatedAt: raw.updatedAt ?? null,
  };
}

/**
 * Normalizes a TaskStatsResponse DTO from GET /api/tasks/stats.
 * Backend shape: { totalTasks, pendingTasks, inProgressTasks, completedTasks,
 *   overdueTasks, highPriorityTasks, mediumPriorityTasks, lowPriorityTasks, completionRate }
 */
export function normalizeStats(raw) {
  if (!raw || typeof raw !== 'object') return null;

  return {
    total: Number(raw.totalTasks ?? 0),
    pending: Number(raw.pendingTasks ?? 0),
    inProgress: Number(raw.inProgressTasks ?? 0),
    completed: Number(raw.completedTasks ?? 0),
    overdue: Number(raw.overdueTasks ?? 0),
    highPriority: Number(raw.highPriorityTasks ?? 0),
    mediumPriority: Number(raw.mediumPriorityTasks ?? 0),
    lowPriority: Number(raw.lowPriorityTasks ?? 0),
    completionRate: Math.round(Number(raw.completionRate ?? 0)),
  };
}

function unwrapTaskList(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.content)) return payload.content;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.tasks)) return payload.tasks;
  return [];
}

function cleanParams(params = {}) {
  const result = {};
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '' && value !== 'ALL') {
      result[key] = value;
    }
  });
  return result;
}

/**
 * Builds a TaskRequest payload matching the Spring Boot backend DTO.
 * Backend shape: { title, description, status, priority, dueDate }
 */
export function buildTaskPayload(input) {
  const description = input.description?.trim() ?? '';
  return {
    title: input.title?.trim() ?? '',
    description: description || null,
    status: input.status || TASK_STATUS.PENDING,
    priority: input.priority || TASK_PRIORITY.MEDIUM,
    dueDate: input.dueDate || null,
  };
}

export const taskService = {
  async getAll(params = {}) {
    const response = await apiClient.get(TASKS_ENDPOINT, {
      params: cleanParams(params),
    });
    return unwrapTaskList(response.data).map(normalizeTask).filter(Boolean);
  },

  async getById(id) {
    const response = await apiClient.get(`${TASKS_ENDPOINT}/${encodeURIComponent(id)}`);
    return normalizeTask(response.data);
  },

  async create(taskData) {
    const response = await apiClient.post(TASKS_ENDPOINT, buildTaskPayload(taskData));
    return normalizeTask(response.data);
  },

  async update(id, taskData) {
    const response = await apiClient.put(
      `${TASKS_ENDPOINT}/${encodeURIComponent(id)}`,
      buildTaskPayload(taskData)
    );
    return normalizeTask(response.data);
  },

  async updateStatus(id, status) {
    const response = await apiClient.patch(
      `${TASKS_ENDPOINT}/${encodeURIComponent(id)}/status`,
      { status }
    );
    return normalizeTask(response.data);
  },

  async remove(id) {
    await apiClient.delete(`${TASKS_ENDPOINT}/${encodeURIComponent(id)}`);
    return true;
  },

  async getStats() {
    const response = await apiClient.get(`${TASKS_ENDPOINT}/stats`);
    return normalizeStats(response.data);
  },
};

export default taskService;
