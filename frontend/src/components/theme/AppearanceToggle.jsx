import { Moon, Sun } from 'lucide-react';

export function AppearanceToggle({ mode, onChange }) {
  const options = [
    { id: 'light', label: 'Light Mode', icon: Sun },
    { id: 'dark', label: 'Dark Mode', icon: Moon },
  ];

  return (
    <div
      role="group"
      aria-label="Appearance mode"
      className="inline-flex rounded-xl p-1"
      style={{
        backgroundColor: 'var(--color-surface-secondary)',
        border: '1px solid var(--color-border)',
      }}
    >
      {options.map((opt) => {
        const Icon = opt.icon;
        const active = mode === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => onChange(opt.id)}
            aria-pressed={active}
            className="inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-all duration-150"
            style={
              active
                ? {
                    backgroundColor: 'var(--color-primary)',
                    color: 'var(--color-primary-foreground)',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.12)',
                  }
                : {
                    color: 'var(--color-text-secondary)',
                  }
            }
          >
            <Icon className="h-3.5 w-3.5" />
            <span>{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}
