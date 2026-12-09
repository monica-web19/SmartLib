export function SkeletonCard({ count = 3 }) {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="animate-pulse rounded-2xl p-5"
          style={{
            backgroundColor: 'var(--color-surface)',
            border: '1px solid var(--color-border)',
          }}
        >
          <div
            className="h-4 w-24 rounded"
            style={{ backgroundColor: 'var(--color-surface-secondary)' }}
          />
          <div
            className="mt-4 h-5 w-3/4 rounded"
            style={{ backgroundColor: 'var(--color-surface-secondary)' }}
          />
          <div
            className="mt-2 h-4 w-1/2 rounded"
            style={{ backgroundColor: 'var(--color-surface-secondary)' }}
          />
        </div>
      ))}
    </div>
  );
}
