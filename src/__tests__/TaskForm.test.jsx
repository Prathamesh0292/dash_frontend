import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TaskForm } from '../components/tasks/TaskForm';

describe('TaskForm', () => {
  it('validates required title before submitting', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    render(<TaskForm onSubmit={onSubmit} onCancel={vi.fn()} />);

    await user.click(screen.getByRole('button', { name: /create task/i }));

    expect(screen.getByText(/task title is required/i)).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('submits valid task data with selected status and priority', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue(undefined);

    render(<TaskForm onSubmit={onSubmit} onCancel={vi.fn()} />);

    await user.type(screen.getByLabelText(/title/i), 'Build Nginx Dockerfile');
    await user.type(screen.getByLabelText(/description/i), 'Multi-stage production build');
    await user.selectOptions(screen.getByLabelText(/status/i), 'IN_PROGRESS');
    await user.selectOptions(screen.getByLabelText(/priority/i), 'HIGH');
    await user.type(screen.getByLabelText(/assignee/i), 'Prathamesh');

    await user.click(screen.getByRole('button', { name: /create task/i }));

    expect(onSubmit).toHaveBeenCalledWith({
      title: 'Build Nginx Dockerfile',
      description: 'Multi-stage production build',
      status: 'IN_PROGRESS',
      priority: 'HIGH',
      dueDate: null,
      assignee: 'Prathamesh',
    });
  });

  it('pre-populates fields when editing an existing task', () => {
    const existingTask = {
      id: 9,
      title: 'Refactor Axios client',
      description: 'Add response interceptors',
      status: 'COMPLETED',
      priority: 'LOW',
      dueDate: '2026-12-28',
      assignee: 'Alex',
    };

    render(
      <TaskForm initialTask={existingTask} onSubmit={vi.fn()} onCancel={vi.fn()} />
    );

    expect(screen.getByLabelText(/title/i)).toHaveValue('Refactor Axios client');
    expect(screen.getByLabelText(/status/i)).toHaveValue('COMPLETED');
    expect(screen.getByLabelText(/priority/i)).toHaveValue('LOW');
    expect(screen.getByRole('button', { name: /save changes/i })).toBeInTheDocument();
  });
});
