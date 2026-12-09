import { Check } from 'lucide-react';

export function ThemePreviewCard({ theme, mode, isSelected, onSelect }) {
  const palette = theme[mode] || theme.light;

  return (
    <button
      type="button"
      onClick={() => onSelect(theme.id)}
      aria-pressed={isSelected}
      className="group relative flex flex-col rounded-2xl p-4 text-left transition-all duration-200 hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2"
      style={{
        backgroundColor: 'var(--color-surface)',
        border: isSelected
          ? '2px solid var(--color-primary)'
          : '1px solid var(--color-border)',
        boxShadow: isSelected ? '0 8px 24px -8px rgba(0,0,0,0.16)' : undefined,
      }}
    >
      {/* Mini Dashboard Visual Preview */}
      <div
        className="flex h-28 w-full overflow-hidden rounded-xl border"
        style={{
          backgroundColor: palette.background,
          borderColor: palette.border,
        }}
      >
        {/* Mini Sidebar */}
        <div
          className="flex w-11 flex-col gap-1.5 p-2"
          style={{ backgroundColor: palette.sidebar }}
        >
          <div
            className="h-2.5 w-2.5 rounded-md"
            style={{ backgroundColor: palette.sidebarAccent }}
          />
          <div
            className="mt-1 h-1.5 w-full rounded-full opacity-75"
            style={{ backgroundColor: palette.sidebarText }}
          />
          <div
            className="h-1.5 w-4/5 rounded-full opacity-45"
            style={{ backgroundColor: palette.sidebarText }}
          />
          <div
            className="h-1.5 w-3/5 rounded-full opacity-45"
            style={{ backgroundColor: palette.sidebarText }}
          />
        </div>

        {/* Mini Content Area */}
        <div className="flex flex-1 flex-col justify-between p-2.5">
          <div className="flex items-center justify-between">
            <div
              className="h-2 w-14 rounded-full"
              style={{ backgroundColor: palette.textPrimary, opacity: 0.75 }}
            />
            <div
              className="h-3.5 w-10 rounded-md"
              style={{ backgroundColor: palette.primary }}
            />
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            <div
              className="h-9 rounded-lg border p-1.5"
              style={{
                backgroundColor: palette.surface,
                borderColor: palette.border,
              }}
            >
              <div
                className="h-1.5 w-6 rounded-full"
                style={{ backgroundColor: palette.textSecondary, opacity: 0.6 }}
              />
              <div
                className="mt-1.5 h-2 w-8 rounded-full"
                style={{ backgroundColor: palette.primary }}
              />
            </div>
            <div
              className="h-9 rounded-lg border p-1.5"
              style={{
                backgroundColor: palette.surface,
                borderColor: palette.border,
              }}
            >
              <div
                className="h-1.5 w-6 rounded-full"
                style={{ backgroundColor: palette.textSecondary, opacity: 0.6 }}
              />
              <div
                className="mt-1.5 h-2 w-8 rounded-full"
                style={{ backgroundColor: palette.accentText }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Theme Name & Swatches */}
      <div className="mt-3.5 flex items-start justify-between gap-2">
        <div>
          <h3
            className="text-sm font-bold"
            style={{ color: 'var(--color-text-primary)' }}
          >
            {theme.name}
          </h3>
          <p
            className="mt-0.5 text-xs leading-snug"
            style={{ color: 'var(--color-text-secondary)' }}
          >
            {theme.personality}
          </p>
        </div>

        {isSelected && (
          <span
            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full"
            style={{
              backgroundColor: 'var(--color-primary)',
              color: 'var(--color-primary-foreground)',
            }}
          >
            <Check className="h-3.5 w-3.5" />
          </span>
        )}
      </div>

      <div className="mt-3 flex items-center gap-1.5">
        {[palette.primary, palette.sidebar, palette.surface, palette.accent].map(
          (hex, idx) => (
            <span
              key={idx}
              className="h-4 w-4 rounded-full border"
              style={{
                backgroundColor: hex,
                borderColor: 'var(--color-border)',
              }}
              title={hex}
            />
          )
        )}
      </div>
    </button>
  );
}
