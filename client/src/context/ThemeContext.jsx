import { createContext, useCallback, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext({ theme: 'light', toggle: () => {}, applyDefault: () => {} });

const read = () => {
  try { return localStorage.getItem('theme'); } catch { return null; }
};

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => (document.documentElement.classList.contains('dark') ? 'dark' : 'light'));

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  const toggle = useCallback(() => {
    setTheme((t) => {
      const next = t === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem('theme', next); } catch { /* ignore */ }
      return next;
    });
  }, []);

  /** Apply the admin-configured default unless the visitor already picked a theme. */
  const applyDefault = useCallback((def) => {
    try { localStorage.setItem('theme-default', def || 'light'); } catch { /* ignore */ }
    if (read()) return;
    if (def === 'dark') setTheme('dark');
    else if (def === 'system') setTheme(window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    else setTheme('light');
  }, []);

  return <ThemeContext.Provider value={{ theme, toggle, applyDefault }}>{children}</ThemeContext.Provider>;
}

export const useTheme = () => useContext(ThemeContext);
