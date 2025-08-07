import React from 'react';
import { LayoutAlgorithm } from '@/types';
import { Spline, Circle, Share2 } from 'lucide-react';

interface ViewControlsProps {
  currentLayout: LayoutAlgorithm;
  onChange: (layout: LayoutAlgorithm) => void;
  className?: string;
}

const LAYOUT_OPTIONS: { value: LayoutAlgorithm; label: string; icon: React.ReactNode }[] = [
  { value: 'hierarchical-top-down', label: 'Hierarchical', icon: <Spline className="w-4 h-4" /> },
  { value: 'radial-standard', label: 'Radial', icon: <Circle className="w-4 h-4" /> },
  { value: 'force-directed-standard', label: 'Network', icon: <Share2 className="w-4 h-4" /> },
];

export const ViewControls: React.FC<ViewControlsProps> = ({ currentLayout, onChange, className = '' }) => {
  return (
    <div className={`flex gap-2 ${className}`}>
      {LAYOUT_OPTIONS.map(option => (
        <button
          key={option.value}
          onClick={() => onChange(option.value)}
          className={`flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold border-2 transition-colors
            ${currentLayout === option.value
              ? 'bg-blue-600 text-white border-blue-600'
              : 'bg-gray-100 text-gray-700 border-gray-300 hover:bg-gray-200'}`}
          aria-pressed={currentLayout === option.value}
        >
          {option.icon}
          {option.label}
        </button>
      ))}
    </div>
  );
};

export default ViewControls; 