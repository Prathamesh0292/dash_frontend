export function LoadingSpinner({ label = 'Loading tasks...', fullHeight = false }) {
  return (
    <div
      className={`flex flex-col items-center justify-center gap-3 ${fullHeight ? 'min-h-[360px]' : 'py-14'}`}
      role="status"
      aria-live="polite"
    >
      <div className="h-9 w-9 animate-spin rounded-full border-3 border-indigo-100 border-t-indigo-600" />
      <p className="text-sm font-medium text-slate-500">{label}</p>
    </div>
  );
}
