import { RotateCcw, Search } from 'lucide-react';
import {
  PRIORITY_OPTIONS,
  SORT_OPTIONS,
  STATUS_OPTIONS,
} from '../../utils/constants';
import { Button } from '../common/Button';

export function TaskFilters({
  filters,
  onChange,
  onReset,
  hasActiveFilters,
  resultCount,
}) {
  const selectClass =
    'rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 shadow-2xs focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20';

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
      <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
        {/* Search */}
        <div className="relative md:col-span-5">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={filters.search}
            onChange={(e) => onChange('search', e.target.value)}
            placeholder="Search by title, description, or assignee..."
            aria-label="Search tasks"
            className="block w-full rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-9 text-sm text-slate-900 shadow-2xs placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>

        {/* Status filter */}
        <div className="md:col-span-2">
          <select
            aria-label="Filter by status"
            value={filters.status}
            onChange={(e) => onChange('status', e.target.value)}
            className={`w-full ${selectClass}`}
          >
            <option value="ALL">All Statuses</option>
            {STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {/* Priority filter */}
        <div className="md:col-span-2">
          <select
            aria-label="Filter by priority"
            value={filters.priority}
            onChange={(e) => onChange('priority', e.target.value)}
            className={`w-full ${selectClass}`}
          >
            <option value="ALL">All Priorities</option>
            {PRIORITY_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {/* Sort */}
        <div className="md:col-span-3">
          <select
            aria-label="Sort tasks"
            value={filters.sortBy}
            onChange={(e) => onChange('sortBy', e.target.value)}
            className={`w-full ${selectClass}`}
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
        <p className="text-xs text-slate-500">
          Showing <span className="font-semibold text-slate-800">{resultCount}</span>{' '}
          {resultCount === 1 ? 'task' : 'tasks'}
        </p>
        {hasActiveFilters && (
          <Button variant="ghost" size="sm" onClick={onReset}>
            <RotateCcw className="h-3.5 w-3.5" />
            Clear filters
          </Button>
        )}
      </div>
    </div>
  );
}
