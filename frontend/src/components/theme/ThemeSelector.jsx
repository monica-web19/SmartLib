import { THEME_LIST } from '../../config/themes.js';
import { ThemePreviewCard } from './ThemePreviewCard.jsx';

export function ThemeSelector({ selectedThemeId, mode, onSelectTheme }) {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
      {THEME_LIST.map((theme) => (
        <ThemePreviewCard
          key={theme.id}
          theme={theme}
          mode={mode}
          isSelected={selectedThemeId === theme.id}
          onSelect={onSelectTheme}
        />
      ))}
    </div>
  );
}
