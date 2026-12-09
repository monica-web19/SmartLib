import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import {
  DEFAULT_APPEARANCE_MODE,
  DEFAULT_THEME_ID,
  MODE_STORAGE_KEY,
  THEMES,
  THEME_STORAGE_KEY,
} from '../config/themes.js';

export const ThemeContext = createContext(null);

const getStoredTheme = () => {
  try {
    const val = localStorage.getItem(THEME_STORAGE_KEY);
    return val && THEMES[val] ? val : DEFAULT_THEME_ID;
  } catch {
    return DEFAULT_THEME_ID;
  }
};

const getStoredMode = () => {
  try {
    const val = localStorage.getItem(MODE_STORAGE_KEY);
    return val === 'dark' || val === 'light' ? val : DEFAULT_APPEARANCE_MODE;
  } catch {
    return DEFAULT_APPEARANCE_MODE;
  }
};

export function ThemeProvider({ children }) {
  const [themeId, setThemeId] = useState(getStoredTheme);
  const [mode, setMode] = useState(getStoredMode);

  const activeTheme = THEMES[themeId] || THEMES[DEFAULT_THEME_ID];
  const tokens = activeTheme[mode] || activeTheme.light;

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', themeId);
    root.setAttribute('data-mode', mode);
    root.classList.toggle('dark', mode === 'dark');

    try {
      localStorage.setItem(THEME_STORAGE_KEY, themeId);
      localStorage.setItem(MODE_STORAGE_KEY, mode);
    } catch {
      // Ignore storage errors
    }
  }, [themeId, mode]);

  const selectTheme = useCallback((nextThemeId) => {
    if (THEMES[nextThemeId]) {
      setThemeId(nextThemeId);
    }
  }, []);

  const selectMode = useCallback((nextMode) => {
    if (nextMode === 'light' || nextMode === 'dark') {
      setMode(nextMode);
    }
  }, []);

  const toggleMode = useCallback(() => {
    setMode((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const resetTheme = useCallback(() => {
    setThemeId(DEFAULT_THEME_ID);
    setMode(DEFAULT_APPEARANCE_MODE);
  }, []);

  const value = useMemo(
    () => ({
      themeId,
      mode,
      isDark: mode === 'dark',
      theme: activeTheme,
      tokens,
      selectTheme,
      selectMode,
      toggleMode,
      resetTheme,
    }),
    [themeId, mode, activeTheme, tokens, selectTheme, selectMode, toggleMode, resetTheme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
