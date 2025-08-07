import React from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import { LucideCrown, LucideTarget, LucideFlag, LucideInfo, LucideEdit, LucideExternalLink } from 'lucide-react';
import { EntityNode } from '@/types';

interface StrategicNodeData {
  entity: EntityNode;
  isSelected: boolean;
  isHighlighted: boolean;
  onAction?: (action: string, node: EntityNode) => void;
}

const EXECUTIVE_COLORS = {
  background: 'linear-gradient(135deg, #1e293b 0%, #6366f1 100%)',
  border: '#6366f1',
  color: '#fff',
  accent: '#f59e42',
};

export const StrategicNode: React.FC<NodeProps<StrategicNodeData>> = ({ data, selected }) => {
  const { entity, isHighlighted, onAction } = data;
  const meta = entity.metadata || {};

  return (
    <div
      className={`relative min-w-56 min-h-28 rounded-xl border-2 shadow-xl transition-all duration-300 p-0.5
        ${selected ? 'scale-105 ring-4 ring-indigo-300' : 'hover:scale-102'}
        ${isHighlighted ? 'ring-4 ring-yellow-400' : ''}
      `}
      style={{
        background: EXECUTIVE_COLORS.background,
        borderColor: selected ? EXECUTIVE_COLORS.accent : EXECUTIVE_COLORS.border,
        color: EXECUTIVE_COLORS.color,
      }}
    >
      <Handle type="target" position={Position.Top} className="w-3 h-3" />
      {/* Header */}
      <div className="flex items-center justify-between px-4 pt-3 pb-1">
        <div className="flex items-center space-x-2">
          <LucideCrown className="w-5 h-5 text-yellow-400" />
          <span className="font-bold text-lg tracking-wide">{entity.name}</span>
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
      <div className="px-4 pb-3">
        <div className="flex items-center space-x-2 mb-1">
          <LucideTarget className="w-4 h-4 text-indigo-200" />
          <span className="text-xs font-semibold uppercase tracking-wider">Vision</span>
          <span className="ml-2 text-xs text-indigo-100">{meta.vision || '-'}</span>
        </div>
        <div className="flex items-center space-x-2 mb-1">
          <LucideFlag className="w-4 h-4 text-indigo-200" />
          <span className="text-xs font-semibold uppercase tracking-wider">Strategy</span>
          <span className="ml-2 text-xs text-indigo-100">{meta.strategy || '-'}</span>
        </div>
        <div className="flex items-center space-x-2">
          <span className="text-xs font-semibold uppercase tracking-wider">Pillars:</span>
          <span className="ml-2 text-xs text-indigo-100">{meta.pillars?.join(', ') || '-'}</span>
        </div>
      </div>
      {/* Status & Metadata */}
      <div className="flex items-center justify-between px-4 pb-2">
        <span className={`px-2 py-1 text-xs rounded-full font-semibold ${
          meta.status === 'ACTIVE' ? 'bg-green-500/80' :
          meta.status === 'PLANNED' ? 'bg-blue-500/80' :
          meta.status === 'DEPRECATED' ? 'bg-gray-400/80' :
          'bg-indigo-500/80'
        }`}>
          {meta.status || 'N/A'}
        </span>
        <span className="text-xs text-indigo-100">{meta.executive || 'Executive'}</span>
      </div>
      <Handle type="source" position={Position.Bottom} className="w-3 h-3" />
    </div>
  );
};

export default StrategicNode; 