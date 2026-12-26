import { CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { useToast } from '../../hooks/useToast';

const TOAST_STYLES = {
  success: {
    container: 'border-emerald-200 bg-white text-slate-900',
    iconWrap: 'text-emerald-600',
    Icon: CheckCircle2,
  },
  error: {
    container: 'border-rose-200 bg-white text-slate-900',
    iconWrap: 'text-rose-600',
    Icon: XCircle,
  },
  info: {
    container: 'border-indigo-200 bg-white text-slate-900',
    iconWrap: 'text-indigo-600',
    Icon: Info,
  },
};

export function ToastContainer() {
  const { toasts, dismissToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div
      className="pointer-events-none fixed right-4 bottom-4 z-50 flex w-full max-w-sm flex-col gap-2.5 px-4 sm:px-0"
      aria-live="polite"
      aria-label="Notifications"
    >
      {toasts.map((toast) => {
        const style = TOAST_STYLES[toast.type] || TOAST_STYLES.info;
        const { Icon } = style;
        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start gap-3 rounded-xl border p-3.5 shadow-lg ring-1 ring-slate-900/5 ${style.container}`}
          >
            <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${style.iconWrap}`} />
            <div className="min-w-0 flex-1">
              {toast.title && (
                <p className="text-sm font-semibold text-slate-900">{toast.title}</p>
              )}
              {toast.message && (
                <p className="mt-0.5 text-sm text-slate-600">{toast.message}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="cursor-pointer rounded-md p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
