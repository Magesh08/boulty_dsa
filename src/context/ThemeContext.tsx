import React, { createContext, useContext, useEffect, useState } from 'react';

export type ThemeId = 'daylight' | 'nordic' | 'emerald' | 'sandstone';

export interface ThemeMeta {
  id: ThemeId;
  name: string;
  swatch: string;
  monacoTheme: 'vs' | 'vs-dark';
  isDark: boolean;
}

export const THEMES: ThemeMeta[] = [
  { id: 'daylight', name: 'Daylight', swatch: '#2563eb', monacoTheme: 'vs', isDark: false },
  { id: 'nordic', name: 'Nordic', swatch: '#38bdf8', monacoTheme: 'vs-dark', isDark: true },
  { id: 'emerald', name: 'Emerald', swatch: '#10b981', monacoTheme: 'vs-dark', isDark: true },
  { id: 'sandstone', name: 'Sandstone', swatch: '#f59e0b', monacoTheme: 'vs-dark', isDark: true },
];

const THEME_STORAGE_KEY = 'dsa_macha_theme_v1';
const LEGACY_THEME_STORAGE_KEY = 'pydsa_theme_v1';

interface ThemeContextValue {
  theme: ThemeMeta;
  setThemeId: (id: ThemeId) => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: THEMES[0],
  setThemeId: () => {},
});

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [themeId, setThemeId] = useState<ThemeId>(() => {
    try {
      const saved = (localStorage.getItem(THEME_STORAGE_KEY) ??
        localStorage.getItem(LEGACY_THEME_STORAGE_KEY)) as ThemeId | null;
      if (saved && THEMES.some((t) => t.id === saved)) return saved;
    } catch {
      // ignore
    }
    return 'daylight';
  });

  const theme = THEMES.find((t) => t.id === themeId) ?? THEMES[0];

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme.id);
    if (theme.isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme.id);
    } catch {
      // ignore
    }
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, setThemeId }}>
      {children}
    </ThemeContext.Provider>
  );
};

export function useTheme() {
  return useContext(ThemeContext);
}
