import React, { createContext, useReducer, useContext, useEffect, ReactNode, Dispatch } from 'react';

export interface SettingsState {
  theme: 'light' | 'dark' | 'system';
  dashboardLayout: string;
  preferences: Record<string, any>;
}

const initialState: SettingsState = {
  theme: 'system',
  language: 'en',
  showTooltips: true,
};

export type SettingsAction =
  | { type: 'SET_THEME'; payload: 'light' | 'dark' | 'system' }
  | { type: 'SET_DASHBOARD_LAYOUT'; payload: string }
  | { type: 'SET_PREFERENCE'; payload: { key: string; value: any } }
  | { type: 'LOAD_PREFERENCES'; payload: Partial<SettingsState> };

const loadSettings = (): SettingsState => {
  try {
    const stored = localStorage.getItem('ea_settings');
    if (stored) return JSON.parse(stored);
  } catch {}
  return { theme: 'system', dashboardLayout: 'default', preferences: {} };
};

function settingsReducer(state: SettingsState, action: SettingsAction): SettingsState {
  switch (action.type) {
    case 'SET_THEME':
      localStorage.setItem('ea_settings', JSON.stringify({ ...state, theme: action.payload }));
      return { ...state, theme: action.payload };
    case 'SET_DASHBOARD_LAYOUT':
      localStorage.setItem('ea_settings', JSON.stringify({ ...state, dashboardLayout: action.payload }));
      return { ...state, dashboardLayout: action.payload };
    case 'SET_PREFERENCE':
      const newPrefs = { ...state.preferences, [action.payload.key]: action.payload.value };
      localStorage.setItem('ea_settings', JSON.stringify({ ...state, preferences: newPrefs }));
      return { ...state, preferences: newPrefs };
    case 'LOAD_PREFERENCES':
      return { ...state, ...action.payload };
    default:
      return state;
  }
}

const SettingsContext = createContext<{ state: SettingsState; dispatch: Dispatch<SettingsAction> }>({
  state: { theme: 'system', dashboardLayout: 'default', preferences: {} },
  dispatch: () => {},
});

const SETTINGS_KEY = 'ea_settings';

export const SettingsProvider = ({ children }: { children: ReactNode }) => {
  const [state, dispatch] = useReducer(settingsReducer, loadSettings());
  useEffect(() => {
    localStorage.setItem('ea_settings', JSON.stringify(state));
  }, [state]);
  return (
    <SettingsContext.Provider value={{ state, dispatch }}>{children}</SettingsContext.Provider>
  );
};

export const useSettingsContext = () => useContext(SettingsContext); 