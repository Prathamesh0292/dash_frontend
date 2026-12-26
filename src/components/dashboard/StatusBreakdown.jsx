import { STATUS_META, TASK_STATUS } from '../../utils/constants';

export function StatusBreakdown({ stats }) {
  const total = stats.total || 0;
  const rows = [
    { key: TASK_STATUS.PENDING, count: stats.pending },
    { key: TASK_STATUS.IN_PROGRESS, count: stats.inProgress },
    { key: TASK_STATUS.COMPLETED, count: stats.completed },
  ];

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Status Breakdown
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Distribution across workflow stages
          </p>
        </div>
        <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
          {stats.completionRate}% done
        </span>
      </div>

      {/* Stacked bar */}
      <div className="mt-5 flex h-3 w-full overflow-hidden rounded-full bg-slate-100">
        {total > 0 &&
          rows.map(({ key, count }) => {
            const pct = (count / total) * 100;
            if (pct === 0) return null;
            return (
              <div
                key={key}
                style={{ width: `${pct}%` }}
                className={`${STATUS_META[key].barClass} transition-all duration-500`}
                title={`${STATUS_META[key].label}: ${count}`}
              />
            );
          })}
      </div>

      <div className="mt-5 space-y-3">
        {rows.map(({ key, count }) => {
          const pct = total > 0 ? Math.round((count / total) * 100) : 0;
          const meta = STATUS_META[key];
          return (
            <div key={key} className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2.5">
                <span className={`h-2.5 w-2.5 rounded-full ${meta.dotClass}`} />
                <span className="font-medium text-slate-700">{meta.label}</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs text-slate-400">{pct}%</span>
                <span className="w-8 text-right font-semibold text-slate-900">
                  {count}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
