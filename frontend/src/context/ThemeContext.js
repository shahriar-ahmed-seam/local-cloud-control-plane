import React, { createContext, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext({ theme: 'dark', toggle: () => {} });

const ACCENTS = {
  indigo: { accent: '#6366f1', accent2: '#06b6d4', glow: 'rgba(99,102,241,0.45)', gradient: 'linear-gradient(120deg,#6366f1 0%,#06b6d4 55%,#22d3ee 100%)' },
  violet: { accent: '#a855f7', accent2: '#ec4899', glow: 'rgba(168,85,247,0.45)', gradient: 'linear-gradient(120deg,#a855f7 0%,#ec4899 60%,#f472b6 100%)' },
  emerald: { accent: '#10b981', accent2: '#22d3ee', glow: 'rgba(16,185,129,0.45)', gradient: 'linear-gradient(120deg,#10b981 0%,#22d3ee 60%,#34d399 100%)' },
  amber: { accent: '#f59e0b', accent2: '#f43f5e', glow: 'rgba(245,158,11,0.45)', gradient: 'linear-gradient(120deg,#f59e0b 0%,#f43f5e 65%,#fb7185 100%)' },
};

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => localStorage.getItem('lccp-theme') || 'dark');
  const [accent, setAccent] = useState(() => localStorage.getItem('lccp-accent') || 'indigo');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('lccp-theme', theme);
  }, [theme]);

  useEffect(() => {
    const a = ACCENTS[accent] || ACCENTS.indigo;
    const root = document.documentElement.style;
    root.setProperty('--accent', a.accent);
    root.setProperty('--accent-2', a.accent2);
    root.setProperty('--accent-glow', a.glow);
    root.setProperty('--gradient', a.gradient);
    localStorage.setItem('lccp-accent', accent);
  }, [accent]);

  const toggle = () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'));

  return (
    <ThemeContext.Provider value={{ theme, toggle, accent, setAccent, accents: Object.keys(ACCENTS) }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);
export default ThemeContext;
