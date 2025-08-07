import React from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import { LucideLifeBuoy, LucideLink2, LucideCheckCircle, LucideEdit, LucideInfo, LucideExternalLink } from 'lucide-react';
import { EntityNode } from '@/types';

interface CrossCuttingNodeData {
  entity: EntityNode;
  isSelected: boolean;
  isHighlighted: boolean;
  onAction?: (action: string, node: EntityNode) => void;
}

const CROSS_CUTTING_COLORS = {
  background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
  border: '#10b981',
  color: '#fff',
  accent: '#34d399',
};

export const CrossCuttingNode: React.FC<NodeProps<CrossCuttingNodeData>> = ({ data, selected }) => {
  const { entity, isHighlighted, onAction } = data;
  const meta = entity.metadata || {};

  return (
    <div
      className={`relative min-w-40 min-h-16 rounded border-2 shadow-md transition-all duration-300 p-0.5
        ${selected ? 'scale-105 ring-4 ring-green-300' : 'hover:scale-102'}
        ${isHighlighted ? 'ring-4 ring-yellow-400' : ''}
      `}
      style={{
        background: CROSS_CUTTING_COLORS.background,
        borderColor: selected ? CROSS_CUTTING_COLORS.accent : CROSS_CUTTING_COLORS.border,
        color: CROSS_CUTTING_COLORS.color,
      }}
    >
      <Handle type="target" position={Position.Top} className="w-2 h-2" />
      {/* Header */}
      <div className="flex items-center justify-between px-3 pt-2 pb-1">
        <div className="flex items-center space-x-2">
          <LucideLifeBuoy className="w-5 h-5 text-green-100" />
          <span className="font-bold text-base tracking-wide">{entity.name}</span>
        </div>
        <div className="flex items-center space-x-1">
          <button
            className="p-1 hover:bg-white/10 rounded"
            title="View details"
            onClick={() => onAction?.('view', entity)}
          >
            <LucideInfo className="w-4 h-4" />
          </button>
          <button
            className="p-1 hover:bg-white/10 rounded"
            title="Edit"
            onClick={() => onAction?.('edit', entity)}
          >
            <LucideEdit className="w-4 h-4" />
          </button>
          <button
            className="p-1 hover:bg-white/10 rounded"
            title="Open external"
            onClick={() => onAction?.('external', entity)}
          >
            <LucideExternalLink className="w-4 h-4" />
          </button>
        </div>
      </div>
      {/* Content */}
      <div className="px-3 pb-2">
        <div className="flex items-center space-x-2 mb-1">
          <LucideLink2 className="w-4 h-4 text-green-100" />
          <span className="text-xs font-semibold uppercase tracking-wider">Dependencies</span>
          <span className="ml-2 text-xs text-green-100">{meta.dependencies?.join(', ') || '-'}</span>
        </div>
        <div className="flex items-center space-x-2">
          <span className="text-xs font-semibold uppercase tracking-wider">Services:</span>
          <span className="ml-2 text-xs text-green-100">{meta.services?.join(', ') || '-'}</span>
        </div>
      </div>
      {/* Status & Metadata */}
      <div className="flex items-center justify-between px-3 pb-2">
        <span className={`px-2 py-1 text-xs rounded-full font-semibold ${
          meta.status === 'ACTIVE' ? 'bg-green-500/80' :
          meta.status === 'PLANNED' ? 'bg-blue-500/80' :
          meta.status === 'DEPRECATED' ? 'bg-gray-400/80' :
          'bg-green-500/80'
        }`}>
          {meta.status || 'N/A'}
        </span>
        <span className="text-xs text-green-100">{meta.owner || 'Owner'}</span>
      </div>
      <Handle type="source" position={Position.Bottom} className="w-2 h-2" />
    </div>
  );
};

export default CrossCuttingNode; 