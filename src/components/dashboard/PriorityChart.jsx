import { PRIORITY_META, TASK_PRIORITY } from '../../utils/constants';

export function PriorityChart({ stats }) {
  const total = stats.total || 0;
  const rows = [
    { key: TASK_PRIORITY.HIGH, count: stats.highPriority },
    { key: TASK_PRIORITY.MEDIUM, count: stats.mediumPriority },
    { key: TASK_PRIORITY.LOW, count: stats.lowPriority },
  ];

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Tasks by Priority
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Focus areas requiring attention
          </p>
        </div>
        {stats.overdue > 0 && (
          <span className="rounded-full bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700">
            {stats.overdue} overdue
          </span>
        )}
      </div>

      <div className="mt-5 space-y-4">
        {rows.map(({ key, count }) => {
          const pct = total > 0 ? Math.round((count / total) * 100) : 0;
          const meta = PRIORITY_META[key];
          return (
            <div key={key}>
              <div className="mb-1.5 flex items-center justify-between text-sm">
                <span className="font-medium text-slate-700">{meta.label}</span>
                <span className="text-xs font-medium text-slate-500">
                  <span className="font-semibold text-slate-900">{count}</span>{' '}
                  tasks ({pct}%)
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full rounded-full ${meta.barClass} transition-all duration-500`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
