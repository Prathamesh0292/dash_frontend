import { useMemo, useState } from 'react';
import { PRIORITY_META } from '../utils/constants';
import { useDebounce } from './useDebounce';

const INITIAL_FILTERS = {
  search: '',
  status: 'ALL',
  priority: 'ALL',
  sortBy: 'updatedAt_desc',
};

function getTimestamp(value) {
  if (!value) return 0;
  const ts = new Date(value).getTime();
  return Number.isNaN(ts) ? 0 : ts;
}

export function useTaskFilters(tasks = [], initialOverrides = {}) {
  const [filters, setFilters] = useState({
    ...INITIAL_FILTERS,
    ...initialOverrides,
  });

  const debouncedSearch = useDebounce(filters.search, 180);

  const updateFilter = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const resetFilters = () => {
    setFilters(INITIAL_FILTERS);
  };

  const hasActiveFilters =
    Boolean(filters.search.trim()) ||
    filters.status !== 'ALL' ||
    filters.priority !== 'ALL';

  const filteredTasks = useMemo(() => {
    const query = debouncedSearch.trim().toLowerCase();

    const matched = tasks.filter((task) => {
      if (filters.status !== 'ALL' && task.status !== filters.status) {
        return false;
      }
      if (filters.priority !== 'ALL' && task.priority !== filters.priority) {
        return false;
      }
      if (query) {
        const haystack = [
          task.title,
          task.description,
          task.assignee,
          task.status,
          task.priority,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(query)) {
          return false;
        }
      }
      return true;
    });

    const sorted = [...matched];
    switch (filters.sortBy) {
      case 'createdAt_desc':
        sorted.sort((a, b) => getTimestamp(b.createdAt) - getTimestamp(a.createdAt));
        break;
      case 'dueDate_asc':
        sorted.sort((a, b) => {
          const da = a.dueDate ? getTimestamp(a.dueDate) : Number.MAX_SAFE_INTEGER;
          const db = b.dueDate ? getTimestamp(b.dueDate) : Number.MAX_SAFE_INTEGER;
          return da - db;
        });
        break;
      case 'priority_desc':
        sorted.sort(
          (a, b) =>
            (PRIORITY_META[b.priority]?.weight ?? 0) -
            (PRIORITY_META[a.priority]?.weight ?? 0)
        );
        break;
      case 'title_asc':
        sorted.sort((a, b) => (a.title || '').localeCompare(b.title || ''));
        break;
      case 'updatedAt_desc':
      default:
        sorted.sort(
          (a, b) =>
            getTimestamp(b.updatedAt || b.createdAt) -
            getTimestamp(a.updatedAt || a.createdAt)
        );
        break;
    }

    return sorted;
  }, [tasks, debouncedSearch, filters.status, filters.priority, filters.sortBy]);

  return {
    filters,
    filteredTasks,
    hasActiveFilters,
    updateFilter,
    resetFilters,
    setFilters,
  };
}
