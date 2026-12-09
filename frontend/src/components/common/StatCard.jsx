export function StatCard({ title, value, subtitle, icon: Icon, accent = 'primary' }) {
  const accentStyles = {
    primary: { backgroundColor: 'var(--color-accent)', color: 'var(--color-accent-text)' },
    emerald: { backgroundColor: 'var(--color-accent)', color: 'var(--color-accent-text)' },
    forest: { backgroundColor: 'var(--color-sidebar)', color: 'var(--color-sidebar-accent)' },
    amber: { backgroundColor: 'var(--color-warning-bg)', color: 'var(--color-warning-text)' },
    rose: { backgroundColor: 'var(--color-danger-bg)', color: 'var(--color-danger-text)' },
    slate: {
      backgroundColor: 'var(--color-surface-secondary)',
      color: 'var(--color-text-secondary)',
    },
  };

  return (
    <div className="theme-card rounded-2xl p-5 shadow-xs hover:-translate-y-0.5 hover:shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p
            className="text-xs font-medium uppercase tracking-wider"
            style={{ color: 'var(--color-text-secondary)' }}
          >
            {title}
          </p>
          <p
            className="mt-2 text-2xl font-bold tracking-tight"
            style={{ color: 'var(--color-text-primary)' }}
          >
            {value}
          </p>
          {subtitle && (
            <p className="mt-1 text-xs" style={{ color: 'var(--color-text-secondary)' }}>
              {subtitle}
            </p>
          )}
        </div>
        {Icon && (
          <div className="rounded-xl p-2.5" style={accentStyles[accent] || accentStyles.primary}>
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
    </div>
  );
}
