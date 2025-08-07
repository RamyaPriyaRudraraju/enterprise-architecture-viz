import React from 'react';
import { LayerType } from '@/types';
import { HeartPulse, Users, Link } from 'lucide-react';

interface LayerSummaryProps {
  stats: Record<LayerType, {
    nodeCount: number;
    health: number;
    relationships: number;
  }>;
  className?: string;
}

const LAYER_COLORS: Record<LayerType, string> = {
  [LayerType.STRATEGIC]: 'bg-indigo-600',
  [LayerType.TACTICAL]: 'bg-pink-500',
  [LayerType.OPERATIONAL]: 'bg-sky-500',
  [LayerType.CROSS_CUTTING]: 'bg-green-500',
};

export const LayerSummary: React.FC<LayerSummaryProps> = ({ stats, className = '' }) => {
  return (
    <div className={`grid grid-cols-2 md:grid-cols-4 gap-4 ${className}`}>
      {Object.entries(stats).map(([layer, s]) => (
        <div key={layer} className={`rounded-lg p-4 flex flex-col items-center text-white ${LAYER_COLORS[layer as LayerType]}`}>
          <div className="font-bold text-lg mb-1">{layer}</div>
          <div className="flex items-center gap-2 mb-2">
            <Users className="w-4 h-4" />
            <span className="text-sm">{s.nodeCount}</span>
          </div>
          <div className="flex items-center gap-2 mb-2">
            <Link className="w-4 h-4" />
            <span className="text-sm">{s.relationships}</span>
          </div>
          <div className="flex items-center gap-2">
            <HeartPulse className="w-4 h-4" />
            <span className="text-sm">{s.health}%</span>
          </div>
        </div>
      ))}
    </div>
  );
};

export default LayerSummary; 