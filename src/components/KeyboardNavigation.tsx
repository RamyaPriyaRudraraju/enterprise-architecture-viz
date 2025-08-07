import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { 
  LucideKeyboard, 
  LucideArrowUp, 
  LucideArrowDown, 
  LucideArrowLeft, 
  LucideArrowRight,
  LucideTable,
  LucideSearch,
  LucideRotateCcw,
  LucideSave,
  LucideZoomIn,
  LucideZoomOut,
  LucideMaximize2,
  LucideFilter,
  LucideEye,
  LucideEyeOff,
  LucideCopy,
  LucideClipboard,
  LucideTrash2,
  LucideUndo,
  LucideRedo,
  LucideHelpCircle,
  LucideX,
  LucideCheck,
  LucideAlertCircle
} from 'lucide-react';
import { EntityNode, LayerType, DomainType } from '@/types';

interface KeyboardShortcut {
  key: string;
  description: string;
  action: () => void;
  category: 'navigation' | 'selection' | 'editing' | 'view' | 'tools';
  modifier?: 'Ctrl' | 'Shift' | 'Alt' | 'Ctrl+Shift' | 'Ctrl+Alt';
  icon: React.ReactNode;
}

interface KeyboardNavigationProps {
  entities: EntityNode[];
  selectedEntities: string[];
  onEntitySelect: (entityId: string, multiSelect?: boolean) => void;
  onEntityDeselect: (entityId: string) => void;
  onLayerChange: (layer: LayerType) => void;
  onSearch: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onSave: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetView: () => void;
  onToggleFilters: () => void;
  onToggleVisibility: () => void;
  onCopy: () => void;
  onPaste: () => void;
  onDelete: () => void;
  className?: string;
}

interface NavigationState {
  currentEntityIndex: number;
  currentLayerIndex: number;
  isMultiSelect: boolean;
  lastSelectedEntity: string | null;
  navigationMode: 'entity' | 'layer' | 'tool';
  showHelp: boolean;
}

const KeyboardNavigation: React.FC<KeyboardNavigationProps> = ({
  entities,
  selectedEntities,
  onEntitySelect,
  onEntityDeselect,
  onLayerChange,
  onSearch,
  onUndo,
  onRedo,
  onSave,
  onZoomIn,
  onZoomOut,
  onResetView,
  onToggleFilters,
  onToggleVisibility,
  onCopy,
  onPaste,
  onDelete,
  className = ''
}) => {
  const [navigationState, setNavigationState] = useState<NavigationState>({
    currentEntityIndex: 0,
    currentLayerIndex: 0,
    isMultiSelect: false,
    lastSelectedEntity: null,
    navigationMode: 'entity',
    showHelp: false
  });

  const [pressedKeys, setPressedKeys] = useState<Set<string>>(new Set());
  const [showShortcutHint, setShowShortcutHint] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Available layers
  const layers = useMemo(() => [
    LayerType.STRATEGIC,
    LayerType.TACTICAL,
    LayerType.OPERATIONAL,
            LayerType.CROSS_CUTTING
  ], []);

  // Keyboard shortcuts configuration
  const shortcuts = useMemo((): KeyboardShortcut[] => [
    // Navigation
    {
      key: 'ArrowUp',
      description: 'Select previous entity',
      action: () => navigateEntity('up'),
      category: 'navigation',
      icon: <LucideArrowUp className="w-4 h-4" />
    },
    {
      key: 'ArrowDown',
      description: 'Select next entity',
      action: () => navigateEntity('down'),
      category: 'navigation',
      icon: <LucideArrowDown className="w-4 h-4" />
    },
    {
      key: 'ArrowLeft',
      description: 'Select previous entity in row',
      action: () => navigateEntity('left'),
      category: 'navigation',
      icon: <LucideArrowLeft className="w-4 h-4" />
    },
    {
      key: 'ArrowRight',
      description: 'Select next entity in row',
      action: () => navigateEntity('right'),
      category: 'navigation',
      icon: <LucideArrowRight className="w-4 h-4" />
    },
    {
      key: 'Tab',
      description: 'Cycle through layers',
      action: () => cycleLayer(),
      category: 'navigation',
      icon: <LucideTable className="w-4 h-4" />
    },
    {
      key: 'Escape',
      description: 'Clear selection',
      action: () => clearSelection(),
      category: 'navigation',
      icon: <LucideX className="w-4 h-4" />
    },

    // Selection
    {
      key: 'Space',
      description: 'Toggle entity selection',
      action: () => toggleEntitySelection(),
      category: 'selection',
      icon: <LucideCheck className="w-4 h-4" />
    },
    {
      key: 'Ctrl+A',
      description: 'Select all entities',
      action: () => selectAllEntities(),
      category: 'selection',
      modifier: 'Ctrl',
      icon: <LucideCheck className="w-4 h-4" />
    },
    {
      key: 'Ctrl+D',
      description: 'Deselect all entities',
      action: () => deselectAllEntities(),
      category: 'selection',
      modifier: 'Ctrl',
      icon: <LucideX className="w-4 h-4" />
    },

    // Search and Navigation
    {
      key: 'Ctrl+F',
      description: 'Open search',
      action: onSearch,
      category: 'tools',
      modifier: 'Ctrl',
      icon: <LucideSearch className="w-4 h-4" />
    },
    {
      key: 'Ctrl+G',
      description: 'Go to entity',
      action: () => goToEntity(),
      category: 'navigation',
      modifier: 'Ctrl',
      icon: <LucideSearch className="w-4 h-4" />
    },

    // Editing
    {
      key: 'Ctrl+Z',
      description: 'Undo',
      action: onUndo,
      category: 'editing',
      modifier: 'Ctrl',
      icon: <LucideUndo className="w-4 h-4" />
    },
    {
      key: 'Ctrl+Y',
      description: 'Redo',
      action: onRedo,
      category: 'editing',
      modifier: 'Ctrl',
      icon: <LucideRedo className="w-4 h-4" />
    },
    {
      key: 'Ctrl+S',
      description: 'Save',
      action: onSave,
      category: 'editing',
      modifier: 'Ctrl',
      icon: <LucideSave className="w-4 h-4" />
    },
    {
      key: 'Delete',
      description: 'Delete selected entities',
      action: onDelete,
      category: 'editing',
      icon: <LucideTrash2 className="w-4 h-4" />
    },
    {
      key: 'Ctrl+C',
      description: 'Copy selected entities',
      action: onCopy,
      category: 'editing',
      modifier: 'Ctrl',
      icon: <LucideCopy className="w-4 h-4" />
    },
    {
      key: 'Ctrl+V',
      description: 'Paste entities',
      action: onPaste,
      category: 'editing',
      modifier: 'Ctrl',
      icon: <LucideClipboard className="w-4 h-4" />
    },

    // View Controls
    {
      key: 'Ctrl+Plus',
      description: 'Zoom in',
      action: onZoomIn,
      category: 'view',
      modifier: 'Ctrl',
      icon: <LucideZoomIn className="w-4 h-4" />
    },
    {
      key: 'Ctrl+Minus',
      description: 'Zoom out',
      action: onZoomOut,
      category: 'view',
      modifier: 'Ctrl',
      icon: <LucideZoomOut className="w-4 h-4" />
    },
    {
      key: 'Ctrl+0',
      description: 'Reset view',
      action: onResetView,
      category: 'view',
      modifier: 'Ctrl',
      icon: <LucideMaximize2 className="w-4 h-4" />
    },
    {
      key: 'Ctrl+F',
      description: 'Toggle filters',
      action: onToggleFilters,
      category: 'view',
      modifier: 'Ctrl',
      icon: <LucideFilter className="w-4 h-4" />
    },
    {
      key: 'Ctrl+H',
      description: 'Toggle visibility',
      action: onToggleVisibility,
      category: 'view',
      modifier: 'Ctrl',
      icon: <LucideEye className="w-4 h-4" />
    },

    // Help
    {
      key: 'F1',
      description: 'Show keyboard shortcuts',
      action: () => setNavigationState(prev => ({ ...prev, showHelp: !prev.showHelp })),
      category: 'tools',
      icon: <LucideHelpCircle className="w-4 h-4" />
    }
  ], [onSearch, onUndo, onRedo, onSave, onZoomIn, onZoomOut, onResetView, onToggleFilters, onToggleVisibility, onCopy, onPaste, onDelete]);

  // Navigate to entity
  const navigateEntity = useCallback((direction: 'up' | 'down' | 'left' | 'right') => {
    if (entities.length === 0) return;

    const currentIndex = navigationState.currentEntityIndex;
    let newIndex = currentIndex;

    // Calculate grid position (assuming entities are in a grid)
    const gridSize = Math.ceil(Math.sqrt(entities.length));
    const currentRow = Math.floor(currentIndex / gridSize);
    const currentCol = currentIndex % gridSize;

    switch (direction) {
      case 'up':
        newIndex = Math.max(0, currentIndex - gridSize);
        break;
      case 'down':
        newIndex = Math.min(entities.length - 1, currentIndex + gridSize);
        break;
      case 'left':
        if (currentCol > 0) {
          newIndex = currentIndex - 1;
        }
        break;
      case 'right':
        if (currentCol < gridSize - 1 && currentIndex < entities.length - 1) {
          newIndex = currentIndex + 1;
        }
        break;
    }

    if (newIndex !== currentIndex && newIndex >= 0 && newIndex < entities.length) {
      setNavigationState(prev => ({ ...prev, currentEntityIndex: newIndex }));
      const entity = entities[newIndex];
      onEntitySelect(entity.id, navigationState.isMultiSelect);
      displayShortcutHint(`${direction.toUpperCase()} - ${entity.name}`);
    }
  }, [entities, navigationState.currentEntityIndex, navigationState.isMultiSelect, onEntitySelect]);

  // Cycle through layers
  const cycleLayer = useCallback(() => {
    const newLayerIndex = (navigationState.currentLayerIndex + 1) % layers.length;
    const newLayer = layers[newLayerIndex];
    
    setNavigationState(prev => ({ ...prev, currentLayerIndex: newLayerIndex }));
    onLayerChange(newLayer);
    displayShortcutHint(`Layer: ${newLayer}`);
  }, [navigationState.currentLayerIndex, layers, onLayerChange]);

  // Toggle entity selection
  const toggleEntitySelection = useCallback(() => {
    if (entities.length === 0) return;

    const currentEntity = entities[navigationState.currentEntityIndex];
    const isSelected = selectedEntities.includes(currentEntity.id);

    if (isSelected) {
      onEntityDeselect(currentEntity.id);
    } else {
      onEntitySelect(currentEntity.id, navigationState.isMultiSelect);
    }

    displayShortcutHint(isSelected ? 'Deselected' : 'Selected');
  }, [entities, navigationState.currentEntityIndex, selectedEntities, navigationState.isMultiSelect, onEntitySelect, onEntityDeselect]);

  // Clear selection
  const clearSelection = useCallback(() => {
    selectedEntities.forEach(entityId => onEntityDeselect(entityId));
    displayShortcutHint('Selection cleared');
  }, [selectedEntities, onEntityDeselect]);

  // Select all entities
  const selectAllEntities = useCallback(() => {
    entities.forEach(entity => onEntitySelect(entity.id, true));
    displayShortcutHint(`Selected all ${entities.length} entities`);
  }, [entities, onEntitySelect]);

  // Deselect all entities
  const deselectAllEntities = useCallback(() => {
    selectedEntities.forEach(entityId => onEntityDeselect(entityId));
    displayShortcutHint('Deselected all entities');
  }, [selectedEntities, onEntityDeselect]);

  // Go to entity
  const goToEntity = useCallback(() => {
    const entityName = prompt('Enter entity name:');
    if (entityName) {
      const entity = entities.find(e => e.name.toLowerCase().includes(entityName.toLowerCase()));
      if (entity) {
        const index = entities.indexOf(entity);
        setNavigationState(prev => ({ ...prev, currentEntityIndex: index }));
        onEntitySelect(entity.id);
        displayShortcutHint(`Found: ${entity.name}`);
      } else {
        displayShortcutHint('Entity not found');
      }
    }
  }, [entities, onEntitySelect]);

  // Show shortcut hint
  const displayShortcutHint = useCallback((message: string) => {
    setShowShortcutHint(message);
    setTimeout(() => setShowShortcutHint(null), 2000);
  }, [setShowShortcutHint]);

  // Handle key press
  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    const key = event.key;
    const isCtrl = event.ctrlKey;
    const isShift = event.shiftKey;
    const isAlt = event.altKey;

    // Update pressed keys
    setPressedKeys(prev => new Set([...prev, key]));

    // Find matching shortcut
    const shortcut = shortcuts.find(s => {
      const keyMatch = s.key === key;
      const modifierMatch = !s.modifier || 
        (s.modifier === 'Ctrl' && isCtrl) ||
        (s.modifier === 'Shift' && isShift) ||
        (s.modifier === 'Alt' && isAlt) ||
        (s.modifier === 'Ctrl+Shift' && isCtrl && isShift) ||
        (s.modifier === 'Ctrl+Alt' && isCtrl && isAlt);
      
      return keyMatch && modifierMatch;
    });

    if (shortcut) {
      event.preventDefault();
      shortcut.action();
    }

    // Handle multi-select
    if (isShift) {
      setNavigationState(prev => ({ ...prev, isMultiSelect: true }));
    }
  }, [shortcuts]);

  // Handle key release
  const handleKeyUp = useCallback((event: KeyboardEvent) => {
    const key = event.key;
    
    setPressedKeys(prev => {
      const newSet = new Set(prev);
      newSet.delete(key);
      return newSet;
    });

    // Reset multi-select when Shift is released
    if (key === 'Shift') {
      setNavigationState(prev => ({ ...prev, isMultiSelect: false }));
    }
  }, []);

  // Set up event listeners
  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('keyup', handleKeyUp);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('keyup', handleKeyUp);
    };
  }, [handleKeyDown, handleKeyUp]);

  // Focus management
  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.focus();
    }
  }, []);

  return (
    <div 
      ref={containerRef}
      className={`keyboard-navigation ${className}`}
      tabIndex={0}
    >
      {/* Keyboard Shortcuts Help Panel */}
      {navigationState.showHelp && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-60">
          <div className="bg-white rounded-lg p-6 max-w-4xl w-full mx-4 max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold">Keyboard Shortcuts</h2>
              <button
                onClick={() => setNavigationState(prev => ({ ...prev, showHelp: false }))}
                className="p-2 hover:bg-gray-100 rounded"
              >
                <LucideX className="w-6 h-6" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {['navigation', 'selection', 'editing', 'view', 'tools'].map(category => (
                <div key={category} className="space-y-3">
                  <h3 className="text-lg font-semibold capitalize">{category}</h3>
                  <div className="space-y-2">
                    {shortcuts
                      .filter(s => s.category === category)
                      .map(shortcut => (
                        <div key={shortcut.key} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                          <div className="flex items-center gap-2">
                            {shortcut.icon}
                            <span className="text-sm">{shortcut.description}</span>
                          </div>
                          <kbd className="px-2 py-1 bg-gray-200 rounded text-xs font-mono">
                            {shortcut.modifier && `${shortcut.modifier}+`}{shortcut.key}
                          </kbd>
                        </div>
                      ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 p-4 bg-blue-50 rounded">
              <h4 className="font-semibold mb-2">Navigation Tips:</h4>
              <ul className="text-sm space-y-1">
                <li>• Use arrow keys to navigate between entities</li>
                <li>• Hold Shift for multi-selection</li>
                <li>• Press Tab to cycle through layers</li>
                <li>• Press Space to select/deselect current entity</li>
                <li>• Press Escape to clear selection</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Current Selection Indicator */}
      {entities.length > 0 && (
        <div className="fixed bottom-4 left-4 z-50 bg-white rounded-lg shadow-lg p-3 border">
          <div className="flex items-center gap-3 mb-2">
            <LucideKeyboard className="w-4 h-4 text-blue-600" />
            <span className="text-sm font-medium">Navigation</span>
          </div>
          
          <div className="space-y-1 text-xs">
            <div>Current: {entities[navigationState.currentEntityIndex]?.name || 'None'}</div>
            <div>Layer: {layers[navigationState.currentLayerIndex]}</div>
            <div>Selected: {selectedEntities.length}</div>
            <div className={`text-xs ${navigationState.isMultiSelect ? 'text-blue-600' : 'text-gray-500'}`}>
              {navigationState.isMultiSelect ? 'Multi-select ON' : 'Single-select'}
            </div>
          </div>
        </div>
      )}

      {/* Shortcut Hint */}
      {showShortcutHint && (
        <div className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-60 bg-black bg-opacity-75 text-white px-4 py-2 rounded">
          {showShortcutHint}
        </div>
      )}

      {/* Pressed Keys Display */}
      {pressedKeys.size > 0 && (
        <div className="fixed top-4 left-4 z-50 bg-black bg-opacity-75 text-white p-2 rounded text-xs">
          <div className="flex items-center gap-1 mb-1">
            <LucideKeyboard className="w-3 h-3" />
            <span>Pressed:</span>
          </div>
          <div className="flex gap-1">
            {Array.from(pressedKeys).map(key => (
              <kbd key={key} className="px-1 py-0.5 bg-gray-700 rounded text-xs">
                {key}
              </kbd>
            ))}
          </div>
        </div>
      )}

      {/* Navigation Mode Indicator */}
      <div className="fixed top-4 right-4 z-50">
        <div className={`px-3 py-1 rounded-full text-xs font-medium ${
          navigationState.navigationMode === 'entity' ? 'bg-blue-100 text-blue-800' :
          navigationState.navigationMode === 'layer' ? 'bg-green-100 text-green-800' :
          'bg-purple-100 text-purple-800'
        }`}>
          {navigationState.navigationMode.toUpperCase()} MODE
        </div>
      </div>
    </div>
  );
};

export default KeyboardNavigation; 