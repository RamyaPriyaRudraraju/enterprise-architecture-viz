import { useEffect, useCallback } from 'react';
import { useUIContext } from '@/context/UIContext';
import { useSettingsContext } from '@/context/SettingsContext';
import { LayerType } from '@/types';

export interface KeyboardShortcut {
  key: string;
  description: string;
  action: () => void;
  category: 'navigation' | 'view' | 'theme' | 'search' | 'layer' | 'help';
}

export const useKeyboardShortcuts = () => {
  const { dispatch } = useUIContext();
  const { state: settings, dispatch: settingsDispatch } = useSettingsContext();

  const shortcuts: KeyboardShortcut[] = [
    // Navigation shortcuts
    {
      key: 'g h',
      description: 'Go to Home/Dashboard',
      action: () => dispatch({ type: 'SET_CURRENT_VIEW', payload: 'dashboard' }),
      category: 'navigation',
    },
    {
      key: 'g v',
      description: 'Go to Visualization',
      action: () => dispatch({ type: 'SET_CURRENT_VIEW', payload: 'visualization' }),
      category: 'navigation',
    },
    {
      key: 'g a',
      description: 'Go to Analytics',
      action: () => dispatch({ type: 'SET_CURRENT_VIEW', payload: 'analytics' }),
      category: 'navigation',
    },
    {
      key: 'g l',
      description: 'Go to Layers',
      action: () => dispatch({ type: 'SET_CURRENT_VIEW', payload: 'layers' }),
      category: 'navigation',
    },
    {
      key: 'g d',
      description: 'Go to Domains',
      action: () => dispatch({ type: 'SET_CURRENT_VIEW', payload: 'domains' }),
      category: 'navigation',
    },
    {
      key: 'g r',
      description: 'Go to Relationships',
      action: () => dispatch({ type: 'SET_CURRENT_VIEW', payload: 'relationships' }),
      category: 'navigation',
    },

    // View shortcuts
    {
      key: 'f',
      description: 'Focus search',
      action: () => {
        const searchInput = document.querySelector('input[placeholder*="search"], input[placeholder*="Search"]') as HTMLInputElement;
        searchInput?.focus();
      },
      category: 'search',
    },
    {
      key: 'u',
      description: 'Open upload dialog',
      action: () => dispatch({ type: 'SHOW_MODAL', payload: 'upload' }),
      category: 'view',
    },
    {
      key: 'm',
      description: 'Toggle minimap',
      action: () => dispatch({ type: 'TOGGLE_MINIMAP' }),
      category: 'view',
    },
    {
      key: 'b',
      description: 'Toggle background',
      action: () => dispatch({ type: 'TOGGLE_BACKGROUND' }),
      category: 'view',
    },

    // Layer shortcuts
    {
      key: '1',
      description: 'Toggle Strategic layer',
      action: () => dispatch({ type: 'TOGGLE_LAYER', payload: LayerType.STRATEGIC }),
      category: 'layer',
    },
    {
      key: '2',
      description: 'Toggle Tactical layer',
      action: () => dispatch({ type: 'TOGGLE_LAYER', payload: LayerType.TACTICAL }),
      category: 'layer',
    },
    {
      key: '3',
      description: 'Toggle Operational layer',
      action: () => dispatch({ type: 'TOGGLE_LAYER', payload: LayerType.OPERATIONAL }),
      category: 'layer',
    },
    {
      key: '4',
              description: 'Toggle Cross-cutting layer',
        action: () => dispatch({ type: 'TOGGLE_LAYER', payload: LayerType.CROSS_CUTTING }),
      category: 'layer',
    },
    {
      key: '0',
      description: 'Toggle all layers',
      action: () => dispatch({ type: 'TOGGLE_ALL_LAYERS' }),
      category: 'layer',
    },

    // Theme shortcuts
    {
      key: 't l',
      description: 'Switch to light theme',
      action: () => settingsDispatch({ type: 'SET_THEME', payload: 'light' }),
      category: 'theme',
    },
    {
      key: 't d',
      description: 'Switch to dark theme',
      action: () => settingsDispatch({ type: 'SET_THEME', payload: 'dark' }),
      category: 'theme',
    },
    {
      key: 't s',
      description: 'Switch to system theme',
      action: () => settingsDispatch({ type: 'SET_THEME', payload: 'system' }),
      category: 'theme',
    },

    // Help shortcuts
    {
      key: '?',
      description: 'Show keyboard shortcuts',
      action: () => dispatch({ type: 'SHOW_MODAL', payload: 'shortcuts' }),
      category: 'help',
    },
    {
      key: 'h',
      description: 'Show help',
      action: () => dispatch({ type: 'SHOW_MODAL', payload: 'help' }),
      category: 'help',
    },
  ];

  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    // Ignore if user is typing in an input
    if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) {
      return;
    }

    const pressedKeys = [];
    if (event.ctrlKey || event.metaKey) pressedKeys.push('ctrl');
    if (event.altKey) pressedKeys.push('alt');
    if (event.shiftKey) pressedKeys.push('shift');
    if (event.key !== 'Control' && event.key !== 'Alt' && event.key !== 'Shift' && event.key !== 'Meta') {
      pressedKeys.push(event.key.toLowerCase());
    }

    const keyCombo = pressedKeys.join(' ');
    
    const shortcut = shortcuts.find(s => s.key === keyCombo);
    if (shortcut) {
      event.preventDefault();
      shortcut.action();
    }
  }, [shortcuts, dispatch, settingsDispatch]);

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  return { shortcuts };
};

export default useKeyboardShortcuts; 