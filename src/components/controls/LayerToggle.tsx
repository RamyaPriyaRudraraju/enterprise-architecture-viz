import React from 'react';
import { LayerType } from '@/types';

interface LevelToggleProps {
  selectedLevels: LayerType[];
  onToggle: (level: LayerType) => void;
  className?: string;
}

const LEVEL_LABELS: Record<LayerType, string> = {
  [LayerType.STRATEGIC]: 'Strategic',
  [LayerType.TACTICAL]: 'Tactical',
  [LayerType.OPERATIONAL]: 'Operational',
  [LayerType.CROSS_CUTTING]: 'Cross-cutting',
};

const LEVEL_COLORS: Record<LayerType, string> = {
  [LayerType.STRATEGIC]: 'bg-blue-600',
  [LayerType.TACTICAL]: 'bg-purple-500',
  [LayerType.OPERATIONAL]: 'bg-green-500',
  [LayerType.CROSS_CUTTING]: 'bg-orange-500',
};

export const LevelToggle: React.FC<LevelToggleProps> = ({ selectedLevels, onToggle, className = '' }) => {
  return (
    <div className={`flex flex-wrap gap-2 ${className}`}>
      {Object.values(LayerType).map(level => (
        <button
          key={level}
          onClick={() => onToggle(level)}
          className={`px-3 py-1 rounded-full text-xs font-semibold shadow transition-colors border-2
            ${selectedLevels.includes(level)
              ? `${LEVEL_COLORS[level]} text-white border-transparent`
              : 'bg-gray-100 text-gray-700 border-gray-300 hover:bg-gray-200'}`}
          aria-pressed={selectedLevels.includes(level)}
        >
          {LEVEL_LABELS[level]}
        </button>
      ))}
    </div>
  );
};

export default LevelToggle; 