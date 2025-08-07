import React from 'react';
import { Crown, Target, Settings, LifeBuoy } from 'lucide-react';
import { LayerType } from '@/types';

interface LevelToggleButtonsProps {
  selectedLevels: LayerType[];
  onToggleLevel: (level: LayerType) => void;
  onToggleAll: () => void;
  className?: string;
}

const LEVEL_CONFIG = {
  [LayerType.STRATEGIC]: {
    label: 'Strategic',
    icon: Crown,
    color: 'bg-blue-500',
    shortcut: '1',
    description: 'Vision, Strategy, Pillars',
  },
  [LayerType.TACTICAL]: {
    label: 'Tactical',
    icon: Target,
    color: 'bg-purple-500',
    shortcut: '2',
    description: 'Objectives, Initiatives, OKRs',
  },
  [LayerType.OPERATIONAL]: {
    label: 'Operational',
    icon: Settings,
    color: 'bg-green-500',
    shortcut: '3',
    description: 'Programs, Processes, Activities',
  },
  [LayerType.CROSS_CUTTING]: {
    label: 'Cross-cutting',
    icon: LifeBuoy,
    color: 'bg-orange-500',
    shortcut: '4',
    description: 'Cross-cutting Services',
  },
};

export const LevelToggleButtons: React.FC<LevelToggleButtonsProps> = ({
  selectedLevels,
  onToggleLevel,
  onToggleAll,
  className = '',
}) => {
  const allLevels = Object.values(LayerType);
  const allSelected = allLevels.every(level => selectedLevels.includes(level));
  const noneSelected = selectedLevels.length === 0;

  return (
    <div className={`flex flex-wrap gap-2 ${className}`} role="group" aria-label="Level toggles">
      {/* Toggle All Button */}
      <button
        onClick={onToggleAll}
        className={`btn btn-sm flex items-center space-x-2 ${
          allSelected ? 'btn-primary' : 'btn-outline'
        }`}
        title={`${allSelected ? 'Hide' : 'Show'} all levels (0)`}
        aria-label={`${allSelected ? 'Hide' : 'Show'} all levels`}
      >
        <span className="text-xs font-mono">0</span>
        <span>All Levels</span>
      </button>

      {/* Individual Level Buttons */}
      {allLevels.map((level) => {
        const config = LEVEL_CONFIG[level];
        const Icon = config.icon;
        const isSelected = selectedLevels.includes(level);

        return (
          <button
            key={level}
            onClick={() => onToggleLevel(level)}
            className={`btn btn-sm flex items-center space-x-2 transition-all duration-200 ${
              isSelected 
                ? `${config.color} text-white border-${config.color.replace('bg-', '')}` 
                : 'btn-outline hover:bg-gray-50 dark:hover:bg-gray-800'
            }`}
            title={`${isSelected ? 'Hide' : 'Show'} ${config.label} level (${config.shortcut})`}
            aria-label={`${isSelected ? 'Hide' : 'Show'} ${config.label} level`}
            aria-pressed={isSelected}
          >
            <Icon className="w-4 h-4" />
            <span className="text-xs font-mono">{config.shortcut}</span>
            <span>{config.label}</span>
            {isSelected && (
              <div className={`w-2 h-2 rounded-full ${config.color.replace('bg-', 'bg-')}`} />
            )}
          </button>
        );
      })}

      {/* Level Count Indicator */}
      <div className="flex items-center px-3 py-1 text-xs text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-700 rounded">
        <span>
          {selectedLevels.length} of {allLevels.length} levels active
        </span>
      </div>
    </div>
  );
};

export default LevelToggleButtons; 