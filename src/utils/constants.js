export const TASK_STATUS = {
  PENDING: 'PENDING',
  IN_PROGRESS: 'IN_PROGRESS',
  COMPLETED: 'COMPLETED',
};

export const TASK_PRIORITY = {
  LOW: 'LOW',
  MEDIUM: 'MEDIUM',
  HIGH: 'HIGH',
};

export const STATUS_OPTIONS = [
  { value: TASK_STATUS.PENDING, label: 'Pending' },
  { value: TASK_STATUS.IN_PROGRESS, label: 'In Progress' },
  { value: TASK_STATUS.COMPLETED, label: 'Completed' },
];

export const PRIORITY_OPTIONS = [
  { value: TASK_PRIORITY.LOW, label: 'Low' },
  { value: TASK_PRIORITY.MEDIUM, label: 'Medium' },
  { value: TASK_PRIORITY.HIGH, label: 'High' },
];

export const STATUS_META = {
  [TASK_STATUS.PENDING]: {
    label: 'Pending',
    badgeClass: 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-600/20',
    dotClass: 'bg-amber-500',
    barClass: 'bg-amber-500',
    columnAccent: 'border-t-amber-500',
  },
  [TASK_STATUS.IN_PROGRESS]: {
    label: 'In Progress',
    badgeClass: 'bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-600/20',
    dotClass: 'bg-blue-500',
    barClass: 'bg-blue-500',
    columnAccent: 'border-t-blue-500',
  },
  [TASK_STATUS.COMPLETED]: {
    label: 'Completed',
    badgeClass: 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20',
    dotClass: 'bg-emerald-500',
    barClass: 'bg-emerald-500',
    columnAccent: 'border-t-emerald-500',
  },
};

export const PRIORITY_META = {
  [TASK_PRIORITY.LOW]: {
    label: 'Low',
    badgeClass: 'bg-slate-100 text-slate-700 ring-1 ring-inset ring-slate-500/20',
    dotClass: 'bg-slate-400',
    barClass: 'bg-slate-400',
    weight: 1,
  },
  [TASK_PRIORITY.MEDIUM]: {
    label: 'Medium',
    badgeClass: 'bg-indigo-50 text-indigo-700 ring-1 ring-inset ring-indigo-600/20',
    dotClass: 'bg-indigo-500',
    barClass: 'bg-indigo-500',
    weight: 2,
  },
  [TASK_PRIORITY.HIGH]: {
    label: 'High',
    badgeClass: 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-600/20',
    dotClass: 'bg-rose-500',
    barClass: 'bg-rose-500',
    weight: 3,
  },
};

export const SORT_OPTIONS = [
  { value: 'updatedAt_desc', label: 'Recently Updated' },
  { value: 'createdAt_desc', label: 'Newest First' },
  { value: 'dueDate_asc', label: 'Due Date (Soonest)' },
  { value: 'priority_desc', label: 'Priority (High → Low)' },
  { value: 'title_asc', label: 'Title (A → Z)' },
];

export const DEFAULT_API_BASE_URL = 'http://localhost:8080';
