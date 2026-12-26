import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { DashboardPage } from '../pages/DashboardPage';
import { TaskContext } from '../context/TaskContext';

function renderDashboard(contextValue) {
  return render(
    <TaskContext.Provider value={contextValue}>
      <MemoryRouter initialEntries={['/']}>
        <Routes>
          <Route path="/" element={<DashboardPage />} />
        </Routes>
      </MemoryRouter>
    </TaskContext.Provider>
  );
}

const baseContext = {
  tasks: [],
  stats: {
    total: 0,
    pending: 0,
    inProgress: 0,
    completed: 0,
    highPriority: 0,
    mediumPriority: 0,
    lowPriority: 0,
    overdue: 0,
    completionRate: 0,
  },
  loading: false,
  error: null,
  apiBaseUrl: 'http://localhost:8080',
  fetchTasks: vi.fn(),
};

describe('DashboardPage', () => {
  it('renders loading spinner while fetching initial tasks', () => {
    renderDashboard({ ...baseContext, loading: true });
    expect(screen.getByRole('status')).toBeInTheDocument();
  });

  it('renders error banner when backend API fails', () => {
    renderDashboard({
      ...baseContext,
      error: 'Unable to reach the backend API at http://localhost:8080.',
    });

    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /retry/i })).toBeInTheDocument();
  });

  it('renders empty state when there are no tasks', () => {
    renderDashboard(baseContext);
    expect(screen.getByText(/your dashboard is empty/i)).toBeInTheDocument();
  });

  it('renders statistics and recent tasks when data is loaded', () => {
    renderDashboard({
      ...baseContext,
      tasks: [
        {
          id: 1,
          title: 'Setup Vite Tailwind app',
          status: 'COMPLETED',
          priority: 'HIGH',
          dueDate: '2026-12-29',
          assignee: 'Alex',
          updatedAt: '2026-12-26T10:00:00Z',
        },
        {
          id: 2,
          title: 'Connect Spring Boot REST API',
          status: 'IN_PROGRESS',
          priority: 'MEDIUM',
          dueDate: '2026-12-30',
          assignee: 'Sam',
          updatedAt: '2026-12-26T11:00:00Z',
        },
      ],
      stats: {
        total: 2,
        pending: 0,
        inProgress: 1,
        completed: 1,
        highPriority: 1,
        mediumPriority: 1,
        lowPriority: 0,
        overdue: 0,
        completionRate: 50,
      },
    });

    expect(screen.getByText('Setup Vite Tailwind app')).toBeInTheDocument();
    expect(screen.getByText('Connect Spring Boot REST API')).toBeInTheDocument();
    expect(screen.getByText(/50% done/i)).toBeInTheDocument();
  });
});
