import React from 'react';
import { X, Keyboard } from 'lucide-react';
import { KeyboardShortcut } from '@/hooks/useKeyboardShortcuts';

interface ShortcutsModalProps {
  shortcuts: KeyboardShortcut[];
  onClose: () => void;
}

const CATEGORY_LABELS = {
  navigation: 'Navigation',
  view: 'View Controls',
  theme: 'Theme',
  search: 'Search',
  layer: 'Layer Toggles',
  help: 'Help',
};

const CATEGORY_ICONS = {
  navigation: '🧭',
  view: '👁️',
  theme: '🎨',
  search: '🔍',
  layer: '📊',
  help: '❓',
};

export const ShortcutsModal: React.FC<ShortcutsModalProps> = ({ shortcuts, onClose }) => {
  const groupedShortcuts = shortcuts.reduce((acc, shortcut) => {
    if (!acc[shortcut.category]) acc[shortcut.category] = [];
    acc[shortcut.category].push(shortcut);
    return acc;
  }, {} as Record<string, KeyboardShortcut[]>);

  const formatKey = (key: string) => {
    return key.split(' ').map(k => 
      k === 'ctrl' ? 'Ctrl' : 
      k === 'alt' ? 'Alt' : 
      k === 'shift' ? 'Shift' : 
      k.toUpperCase()
    ).join(' + ');
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black bg-opacity-50">
      <div className="flex items-center justify-center min-h-screen p-4">
        <div className="bg-white dark:bg-gray-800 rounded-lg max-w-4xl w-full max-h-96 overflow-hidden">
          <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
            <h3 className="text-lg font-medium text-gray-900 dark:text-white flex items-center">
              <Keyboard className="w-5 h-5 mr-2" />
              Keyboard Shortcuts
            </h3>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
              aria-label="Close shortcuts"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          
          <div className="p-4 overflow-auto max-h-80">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {Object.entries(groupedShortcuts).map(([category, categoryShortcuts]) => (
                <div key={category} className="space-y-3">
                  <h4 className="text-sm font-medium text-gray-900 dark:text-white flex items-center">
                    <span className="mr-2">{CATEGORY_ICONS[category as keyof typeof CATEGORY_ICONS]}</span>
                    {CATEGORY_LABELS[category as keyof typeof CATEGORY_LABELS]}
                  </h4>
                  <div className="space-y-2">
                    {categoryShortcuts.map((shortcut, index) => (
                      <div key={index} className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-700 rounded">
                        <span className="text-sm text-gray-700 dark:text-gray-300">
                          {shortcut.description}
                        </span>
                        <kbd className="px-2 py-1 text-xs font-mono bg-gray-200 dark:bg-gray-600 text-gray-800 dark:text-gray-200 rounded border border-gray-300 dark:border-gray-500">
                          {formatKey(shortcut.key)}
                        </kbd>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          <div className="p-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700">
            <p className="text-xs text-gray-600 dark:text-gray-400">
              Press <kbd className="px-1 py-0.5 text-xs font-mono bg-gray-200 dark:bg-gray-600 rounded">?</kbd> anytime to show this help.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ShortcutsModal; 