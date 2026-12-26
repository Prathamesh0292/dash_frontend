import { useState } from 'react';
import {
  PRIORITY_OPTIONS,
  STATUS_OPTIONS,
  TASK_PRIORITY,
  TASK_STATUS,
} from '../../utils/constants';
import { toDateInputValue } from '../../utils/formatters';
import { Button } from '../common/Button';

function buildInitialState(task) {
  return {
    title: task?.title ?? '',
    description: task?.description ?? '',
    status: task?.status ?? TASK_STATUS.PENDING,
    priority: task?.priority ?? TASK_PRIORITY.MEDIUM,
    dueDate: toDateInputValue(task?.dueDate),
    assignee: task?.assignee ?? '',
  };
}

export function TaskForm({ initialTask = null, onSubmit, onCancel, submitting = false }) {
  const [form, setForm] = useState(() => buildInitialState(initialTask));
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState(null);

  const isEditing = Boolean(initialTask?.id);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: null }));
    }
    if (submitError) {
      setSubmitError(null);
    }
  };

  const validate = () => {
    const nextErrors = {};
    if (!form.title.trim()) {
      nextErrors.title = 'Task title is required.';
    } else if (form.title.trim().length < 3) {
      nextErrors.title = 'Title must be at least 3 characters long.';
    } else if (form.title.trim().length > 120) {
      nextErrors.title = 'Title cannot exceed 120 characters.';
    }

    if (form.description.length > 1000) {
      nextErrors.description = 'Description cannot exceed 1000 characters.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;

    try {
      await onSubmit({
        title: form.title.trim(),
        description: form.description.trim(),
        status: form.status,
        priority: form.priority,
        dueDate: form.dueDate || null,
        assignee: form.assignee.trim() || null,
      });
    } catch (err) {
      setSubmitError(err?.userMessage || err?.message || 'Failed to save task.');
    }
  };

  const inputBase =
    'mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-2xs placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 disabled:bg-slate-50';

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {submitError && (
        <div
          role="alert"
          className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700"
        >
          {submitError}
        </div>
      )}

      <div>
        <label htmlFor="task-title" className="block text-sm font-medium text-slate-700">
          Title <span className="text-rose-500">*</span>
        </label>
        <input
          id="task-title"
          name="title"
          type="text"
          value={form.title}
          onChange={(e) => handleChange('title', e.target.value)}
          placeholder="e.g., Implement Spring Boot JWT filter"
          disabled={submitting}
          aria-invalid={Boolean(errors.title)}
          className={`${inputBase} ${errors.title ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20' : ''}`}
        />
        {errors.title && (
          <p className="mt-1 text-xs font-medium text-rose-600">{errors.title}</p>
        )}
      </div>

      <div>
        <label htmlFor="task-description" className="block text-sm font-medium text-slate-700">
          Description
        </label>
        <textarea
          id="task-description"
          name="description"
          rows={3}
          value={form.description}
          onChange={(e) => handleChange('description', e.target.value)}
          placeholder="Add context, acceptance criteria, or links..."
          disabled={submitting}
          className={inputBase}
        />
        <div className="mt-1 flex items-center justify-between text-xs text-slate-400">
          <span>{errors.description && <span className="text-rose-600">{errors.description}</span>}</span>
          <span>{form.description.length}/1000</span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="task-status" className="block text-sm font-medium text-slate-700">
            Status
          </label>
          <select
            id="task-status"
            name="status"
            value={form.status}
            onChange={(e) => handleChange('status', e.target.value)}
            disabled={submitting}
            className={inputBase}
          >
            {STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="task-priority" className="block text-sm font-medium text-slate-700">
            Priority
          </label>
          <select
            id="task-priority"
            name="priority"
            value={form.priority}
            onChange={(e) => handleChange('priority', e.target.value)}
            disabled={submitting}
            className={inputBase}
          >
            {PRIORITY_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="task-dueDate" className="block text-sm font-medium text-slate-700">
            Due Date
          </label>
          <input
            id="task-dueDate"
            name="dueDate"
            type="date"
            value={form.dueDate}
            onChange={(e) => handleChange('dueDate', e.target.value)}
            disabled={submitting}
            className={inputBase}
          />
        </div>

        <div>
          <label htmlFor="task-assignee" className="block text-sm font-medium text-slate-700">
            Assignee
          </label>
          <input
            id="task-assignee"
            name="assignee"
            type="text"
            value={form.assignee}
            onChange={(e) => handleChange('assignee', e.target.value)}
            placeholder="e.g., Alex Morgan"
            disabled={submitting}
            className={inputBase}
          />
        </div>
      </div>

      <div className="flex justify-end gap-2.5 border-t border-slate-100 pt-4">
        <Button variant="secondary" onClick={onCancel} disabled={submitting}>
          Cancel
        </Button>
        <Button type="submit" variant="primary" loading={submitting}>
          {isEditing ? 'Save Changes' : 'Create Task'}
        </Button>
      </div>
    </form>
  );
}
