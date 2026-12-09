import { AlertCircle, RefreshCw } from 'lucide-react';

export function ErrorState({
  title = 'Failed to load data',
  message = 'A network or server error occurred.',
  onRetry,
}) {
  return (
    <div
      className="flex flex-col items-center justify-center rounded-2xl px-6 py-10 text-center"
      style={{
        backgroundColor: 'var(--color-surface)',
        border: '1px solid var(--color-border)',
      }}
    >
      <div
        className="mb-3 rounded-full p-3"
        style={{
          backgroundColor: 'var(--color-danger-bg)',
          color: 'var(--color-danger-text)',
        }}
      >
        <AlertCircle className="h-6 w-6" />
      </div>
      <h3 className="text-sm font-semibold" style={{ color: 'var(--color-text-primary)' }}>
        {title}
      </h3>
      <p className="mt-1 max-w-md text-xs" style={{ color: 'var(--color-text-secondary)' }}>
        {message}
      </p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="bg-theme-primary mt-4 inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Retry
        </button>
      )}
    </div>
  );
}
