import { AlertCircle, RefreshCw } from 'lucide-react';
import { Button } from './Button';

export function ErrorBanner({ message, onRetry, apiBaseUrl }) {
  return (
    <div
      role="alert"
      className="flex flex-col gap-3 rounded-2xl border border-rose-200 bg-rose-50/90 p-4 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex items-start gap-3">
        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
        <div>
          <h3 className="text-sm font-semibold text-rose-900">
            Unable to load data from backend
          </h3>
          <p className="mt-0.5 text-sm text-rose-700">{message}</p>
          {apiBaseUrl && (
            <p className="mt-1 text-xs text-rose-600/90">
              Configured API URL:{' '}
              <code className="rounded bg-rose-100 px-1.5 py-0.5 font-mono text-[11px]">
                {apiBaseUrl}
              </code>
            </p>
          )}
        </div>
      </div>
      {onRetry && (
        <Button
          variant="secondary"
          size="sm"
          onClick={onRetry}
          className="shrink-0 self-start border-rose-200 text-rose-800 hover:bg-rose-100 sm:self-center"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Retry
        </Button>
      )}
    </div>
  );
}
