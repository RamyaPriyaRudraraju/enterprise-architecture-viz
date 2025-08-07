import React from 'react';
import { Moon, Sun, Monitor } from 'lucide-react';
import { useSettingsContext } from '@/context/SettingsContext';

const THEME_LABELS = {
  light: 'Light',
  dark: 'Dark',
  system: 'System',
};

export const ThemeToggle: React.FC = () => {
  const { state, dispatch } = useSettingsContext();
  const setTheme = (theme: 'light' | 'dark' | 'system') => {
    dispatch({ type: 'SET_THEME', payload: theme });
    document.documentElement.classList.toggle('dark', theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches));
  };

  return (
    <div className="flex items-center gap-2" role="group" aria-label="Theme toggle">
      <button
        className={`btn btn-sm ${state.theme === 'light' ? 'btn-primary' : 'btn-outline'}`}
        aria-label="Switch to light theme"
        onClick={() => setTheme('light')}
      >
        <Sun className="w-4 h-4" />
      </button>
      <button
        className={`btn btn-sm ${state.theme === 'dark' ? 'btn-primary' : 'btn-outline'}`}
        aria-label="Switch to dark theme"
        onClick={() => setTheme('dark')}
      >
        <Moon className="w-4 h-4" />
      </button>
      <button
        className={`btn btn-sm ${state.theme === 'system' ? 'btn-primary' : 'btn-outline'}`}
        aria-label="Use system theme"
        onClick={() => setTheme('system')}
      >
        <Monitor className="w-4 h-4" />
      </button>
    </div>
  );
};

export default ThemeToggle; 