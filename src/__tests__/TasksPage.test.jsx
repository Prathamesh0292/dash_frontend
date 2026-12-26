import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { TasksPage } from '../pages/TasksPage';
import { TaskContext } from '../context/TaskContext';
import { ToastProvider } from '../context/ToastContext';

const sampleTasks = [
  {
    id: 1,
    title: 'Design API contract',
    description: 'Document Spring Boot endpoints',
    status: 'PENDING',
    priority: 'HIGH',
    dueDate: '2026-12-28',
    assignee: 'Maya',
    updatedAt: '2026-12-26T09:00:00Z',
  },
  {
    id: 2,
    title: 'Write Dockerfile',
    description: 'Use Nginx to serve dist',
    status: 'COMPLETED',
    priority: 'LOW',
    dueDate: '2026-12-30',
    assignee: 'Leo',
    updatedAt: '2026-12-26T10:00:00Z',
  },
];

function renderTasksPage(overrides = {}) {
  const value = {
    tasks: sampleTasks,
    stats: {
      total: 2,
      pending: 1,
      inProgress: 0,
      completed: 1,
      highPriority: 1,
      mediumPriority: 0,
      lowPriority: 1,
      overdue: 0,
      completionRate: 50,
    },
    loading: false,
    mutating: false,
    error: null,
    apiBaseUrl: 'http://localhost:8080',
    fetchTasks: vi.fn(),
    updateTask: vi.fn().mockResolvedValue(sampleTasks[0]),
    updateTaskStatus: vi.fn().mockResolvedValue(sampleTasks[0]),
    deleteTask: vi.fn().mockResolvedValue(true),
    ...overrides,
  };

  return {
    value,
    ...render(
      <ToastProvider>
        <TaskContext.Provider value={value}>
          <MemoryRouter>
            <TasksPage />
          </MemoryRouter>
        </TaskContext.Provider>
      </ToastProvider>
    ),
  };
}

describe('TasksPage', () => {
  it('filters tasks by status and supports inline status updates', async () => {
    const user = userEvent.setup();
    const { value } = renderTasksPage();

    expect(screen.getByText('Design API contract')).toBeInTheDocument();
    expect(screen.getByText('Write Dockerfile')).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText(/filter by status/i), 'PENDING');

    expect(screen.getByText('Design API contract')).toBeInTheDocument();
    expect(screen.queryByText('Write Dockerfile')).not.toBeInTheDocument();

    await user.selectOptions(
      screen.getByLabelText(/change status for design api contract/i),
      'IN_PROGRESS'
    );

    expect(value.updateTaskStatus).toHaveBeenCalledWith(1, 'IN_PROGRESS');
  });

  it('opens confirm dialog and deletes a task when confirmed', async () => {
    const user = userEvent.setup();
    const { value } = renderTasksPage();

    await user.click(screen.getByLabelText(/delete design api contract/i));
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /delete task/i }));
    expect(value.deleteTask).toHaveBeenCalledWith(1);
  });
});
