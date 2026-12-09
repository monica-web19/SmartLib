import { Palette, RotateCcw } from 'lucide-react';
import toast from 'react-hot-toast';
import { useTheme } from '../../hooks/useTheme.js';
import { AppearanceToggle } from './AppearanceToggle.jsx';
import { ThemeSelector } from './ThemeSelector.jsx';

export function ThemeSettings() {
  const { themeId, mode, theme, selectTheme, selectMode, resetTheme } = useTheme();

  const handleSelectTheme = (id) => {
    selectTheme(id);
    toast.success('Theme updated.');
  };

  const handleSelectMode = (nextMode) => {
    selectMode(nextMode);
    toast.success(`Switched to ${nextMode === 'dark' ? 'Dark' : 'Light'} Mode.`);
  };

  const handleReset = () => {
    resetTheme();
    toast.success('Appearance reset to Emerald & Ivory (Light Mode).');
  };

  return (
    <section
      className="space-y-6 rounded-2xl p-6 shadow-xs"
      style={{
        backgroundColor: 'var(--color-surface)',
        border: '1px solid var(--color-border)',
      }}
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <div
            className="rounded-xl p-2.5"
            style={{
              backgroundColor: 'var(--color-accent)',
              color: 'var(--color-accent-text)',
            }}
          >
            <Palette className="h-5 w-5" />
          </div>
          <div>
            <h2
              className="text-base font-semibold"
              style={{ color: 'var(--color-text-primary)' }}
            >
              Appearance & Theme Customization
            </h2>
            <p className="mt-0.5 text-xs" style={{ color: 'var(--color-text-secondary)' }}>
              Active: <strong>{theme.name}</strong> ({mode === 'dark' ? 'Dark' : 'Light'} Mode) —
              applied live across the entire application
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition hover:opacity-90"
          style={{
            backgroundColor: 'var(--color-surface-secondary)',
            color: 'var(--color-text-primary)',
            border: '1px solid var(--color-border)',
          }}
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset to Default
        </button>
      </div>

      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label
            className="text-sm font-medium"
            style={{ color: 'var(--color-text-primary)' }}
          >
            Appearance Mode
          </label>
          <AppearanceToggle mode={mode} onChange={handleSelectMode} />
        </div>
      </div>

      <div className="space-y-3">
        <label
          className="block text-sm font-medium"
          style={{ color: 'var(--color-text-primary)' }}
        >
          Select Theme Palette
        </label>
        <ThemeSelector
          selectedThemeId={themeId}
          mode={mode}
          onSelectTheme={handleSelectTheme}
        />
      </div>
    </section>
  );
}
