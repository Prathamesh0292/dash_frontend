import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TaskFilters } from '../components/tasks/TaskFilters';

describe('TaskFilters', () => {
  it('invokes callbacks when searching, filtering, and resetting', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const onReset = vi.fn();

    render(
      <TaskFilters
        filters={{
          search: '',
          status: 'PENDING',
          priority: 'ALL',
          sortBy: 'updatedAt_desc',
        }}
        onChange={onChange}
        onReset={onReset}
        hasActiveFilters
        resultCount={4}
      />
    );

    expect(screen.getByText(/4/)).toBeInTheDocument();

    await user.type(screen.getByLabelText(/search tasks/i), 'docker');
    expect(onChange).toHaveBeenCalledWith('search', 'd');

    await user.selectOptions(screen.getByLabelText(/filter by priority/i), 'HIGH');
    expect(onChange).toHaveBeenCalledWith('priority', 'HIGH');

    await user.click(screen.getByRole('button', { name: /clear filters/i }));
    expect(onReset).toHaveBeenCalledTimes(1);
  });
});
