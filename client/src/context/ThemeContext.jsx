import { createContext, useContext, useMemo, useState } from 'react';

const ThemeContext = createContext(null);

const readTheme = () => {
  try {
    const stored = localStorage.getItem('shehar_theme');
    if (stored === 'light' || stored === 'dark') return stored;
  } catch {
    /* ignore */
  }
  return 'dark';
};

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(readTheme);

  const value = useMemo(() => {
    const apply = (next) => {
      setTheme(next);
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem('shehar_theme', next);
    };

    return {
      theme,
      toggleTheme: () => apply(theme === 'dark' ? 'light' : 'dark'),
      setTheme: apply,
    };
  }, [theme]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
};
