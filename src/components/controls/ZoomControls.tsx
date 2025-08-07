import React from 'react';
import { ZoomIn, ZoomOut, Maximize2 } from 'lucide-react';

interface ZoomControlsProps {
  onZoomIn: () => void;
  onZoomOut: () => void;
  onFit: () => void;
  className?: string;
}

export const ZoomControls: React.FC<ZoomControlsProps> = ({ onZoomIn, onZoomOut, onFit, className = '' }) => {
  return (
    <div className={`flex gap-2 ${className}`}>
      <button
        onClick={onZoomIn}
        className="p-2 rounded-full bg-gray-100 hover:bg-blue-100 text-gray-700 hover:text-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
        title="Zoom In"
        aria-label="Zoom In"
      >
        <ZoomIn className="w-5 h-5" />
      </button>
      <button
        onClick={onZoomOut}
        className="p-2 rounded-full bg-gray-100 hover:bg-blue-100 text-gray-700 hover:text-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
        title="Zoom Out"
        aria-label="Zoom Out"
      >
        <ZoomOut className="w-5 h-5" />
      </button>
      <button
        onClick={onFit}
        className="p-2 rounded-full bg-gray-100 hover:bg-blue-100 text-gray-700 hover:text-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
        title="Fit to Screen"
        aria-label="Fit to Screen"
      >
        <Maximize2 className="w-5 h-5" />
      </button>
    </div>
  );
};

export default ZoomControls; 