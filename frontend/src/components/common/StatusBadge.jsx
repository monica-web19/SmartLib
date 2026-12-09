const STATUS_VARS = {
  available: { bg: 'var(--color-success-bg)', text: 'var(--color-success-text)' },
  active: { bg: 'var(--color-success-bg)', text: 'var(--color-success-text)' },
  verified: { bg: 'var(--color-success-bg)', text: 'var(--color-success-text)' },
  returned: { bg: 'var(--color-success-bg)', text: 'var(--color-success-text)' },
  fulfilled: { bg: 'var(--color-success-bg)', text: 'var(--color-success-text)' },
  issued: { bg: 'var(--color-warning-bg)', text: 'var(--color-warning-text)' },
  pending: { bg: 'var(--color-warning-bg)', text: 'var(--color-warning-text)' },
  'due soon': { bg: 'var(--color-warning-bg)', text: 'var(--color-warning-text)' },
  overdue: { bg: 'var(--color-danger-bg)', text: 'var(--color-danger-text)' },
  rejected: { bg: 'var(--color-danger-bg)', text: 'var(--color-danger-text)' },
  suspended: { bg: 'var(--color-danger-bg)', text: 'var(--color-danger-text)' },
  lost: { bg: 'var(--color-danger-bg)', text: 'var(--color-danger-text)' },
  cancelled: { bg: 'var(--color-surface-secondary)', text: 'var(--color-text-secondary)' },
  maintenance: { bg: 'var(--color-surface-secondary)', text: 'var(--color-text-secondary)' },
};

export function StatusBadge({ status, label }) {
  const key = String(status || '').toLowerCase();
  const palette = STATUS_VARS[key] || {
    bg: 'var(--color-surface-secondary)',
    text: 'var(--color-text-secondary)',
  };

  return (
    <span
      className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize"
      style={{
        backgroundColor: palette.bg,
        color: palette.text,
        border: '1px solid var(--color-border)',
      }}
    >
      {label || status}
    </span>
  );
}
