import React, { createContext, useReducer, useContext, ReactNode, Dispatch } from 'react';
import { LayerType } from '@/types';

export interface UIState {
  loading: boolean;
  modal: string | null;
  notification: {
    message: string;
    type: 'success' | 'error' | 'info' | 'warning';
    visible: boolean;
  } | null;
  error: string | null;
  currentView: string; // Added
}

const initialState: UIState = {
  loading: false,
  modal: null,
  notification: null,
  error: null,
  currentView: 'dashboard', // Added
};

export type UIAction =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SHOW_NOTIFICATION'; payload: { message: string; type: 'success' | 'error' | 'info' | 'warning' } }
  | { type: 'HIDE_NOTIFICATION' }
  | { type: 'SET_ERROR'; payload: string }
  | { type: 'CLEAR_ERROR' }
  | { type: 'SHOW_MODAL'; payload: string }
  | { type: 'HIDE_MODAL' }
  | { type: 'TOGGLE_SIDEBAR' }
  | { type: 'TOGGLE_MINIMAP' }
  | { type: 'TOGGLE_BACKGROUND' }
  | { type: 'TOGGLE_LAYER'; payload: LayerType }
  | { type: 'TOGGLE_ALL_LAYERS' }
  | { type: 'SET_CURRENT_VIEW'; payload: string }; // Added

export function uiReducer(state: UIState, action: UIAction): UIState {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    case 'SHOW_NOTIFICATION':
      return { ...state, notification: { ...action.payload, visible: true } };
    case 'HIDE_NOTIFICATION':
      return { ...state, notification: null };
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    case 'CLEAR_ERROR':
      return { ...state, error: null };
    case 'SHOW_MODAL':
      return { ...state, modal: action.payload };
    case 'HIDE_MODAL':
      return { ...state, modal: null };
    case 'TOGGLE_SIDEBAR':
      return { ...state }; // TODO: Add sidebar state
    case 'TOGGLE_MINIMAP':
      return { ...state }; // TODO: Add minimap state
    case 'TOGGLE_BACKGROUND':
      return { ...state }; // TODO: Add background state
    case 'TOGGLE_LAYER':
      return { ...state }; // TODO: Add layer state
    case 'TOGGLE_ALL_LAYERS':
      return { ...state }; // TODO: Add all layers state
    case 'SET_CURRENT_VIEW':
      return { ...state, currentView: action.payload };
    default:
      return state;
  }
}

const UIContext = createContext<{ state: UIState; dispatch: Dispatch<UIAction> }>({
  state: initialState,
  dispatch: () => {},
});

export const UIProvider = ({ children }: { children: ReactNode }) => {
  const [state, dispatch] = useReducer(uiReducer, initialState);
  return (
    <UIContext.Provider value={{ state, dispatch }}>{children}</UIContext.Provider>
  );
};

export const useUIContext = () => useContext(UIContext);

// Helper hooks for notifications and errors
export const useNotification = () => {
  const { dispatch } = useUIContext();
  return {
    showNotification: (message: string, type: 'success' | 'error' | 'info' | 'warning' = 'info') =>
      dispatch({ type: 'SHOW_NOTIFICATION', payload: { message, type } }),
    hideNotification: () => dispatch({ type: 'HIDE_NOTIFICATION' }),
  };
};

export const useError = () => {
  const { dispatch } = useUIContext();
  return {
    setError: (message: string) => dispatch({ type: 'SET_ERROR', payload: message }),
    clearError: () => dispatch({ type: 'CLEAR_ERROR' }),
  };
}; 