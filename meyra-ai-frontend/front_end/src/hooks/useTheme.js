import { useCallback, useState } from 'react';

// Same storage key as the Stitch export.
const KEY = 'meyra-theme';

export function useTheme() {
  const [isDark, setIsDark] = useState(() => document.documentElement.classList.contains('dark'));

  const toggleTheme = useCallback(() => {
    const next = document.documentElement.classList.toggle('dark');
    setIsDark(next);
    try {
      localStorage.setItem(KEY, next ? 'dark' : 'light');
    } catch {
      /* ignore */
    }
  }, []);

  return { isDark, toggleTheme };
}
