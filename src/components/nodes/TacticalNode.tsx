import React from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import { LucideTarget, LucideBarChart2, LucideCheckCircle, LucideEdit, LucideInfo, LucideExternalLink } from 'lucide-react';
import { EntityNode } from '@/types';

interface TacticalNodeData {
  entity: EntityNode;
  isSelected: boolean;
  isHighlighted: boolean;
  onAction?: (action: string, node: EntityNode) => void;
}

const TACTICAL_COLORS = {
  background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
  border: '#e53e3e',
  color: '#fff',
  accent: '#f59e42',
};

export const TacticalNode: React.FC<NodeProps<TacticalNodeData>> = ({ data, selected }) => {
  const { entity, isHighlighted, onAction } = data;
  const meta = entity.metadata || {};

  return (
    <div
      className={`relative min-w-48 min-h-24 rounded-lg border-2 shadow-lg transition-all duration-300 p-0.5
        ${selected ? 'scale-105 ring-4 ring-pink-300' : 'hover:scale-102'}
        ${isHighlighted ? 'ring-4 ring-yellow-400' : ''}
      `}
      style={{
        background: TACTICAL_COLORS.background,
        borderColor: selected ? TACTICAL_COLORS.accent : TACTICAL_COLORS.border,
        color: TACTICAL_COLORS.color,
      }}
    >
      <Handle type="target" position={Position.Top} className="w-3 h-3" />
      {/* Header */}
      <div className="flex items-center justify-between px-3 pt-2 pb-1">
        <div className="flex items-center space-x-2">
          <LucideTarget className="w-5 h-5 text-pink-200" />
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
          <LucideBarChart2 className="w-4 h-4 text-pink-100" />
          <span className="text-xs font-semibold uppercase tracking-wider">Objectives</span>
          <span className="ml-2 text-xs text-pink-100">{meta.objectives?.join(', ') || '-'}</span>
        </div>
        <div className="flex items-center space-x-2 mb-1">
          <LucideCheckCircle className="w-4 h-4 text-green-200" />
          <span className="text-xs font-semibold uppercase tracking-wider">Initiatives</span>
          <span className="ml-2 text-xs text-pink-100">{meta.initiatives?.join(', ') || '-'}</span>
        </div>
        <div className="flex items-center space-x-2">
          <span className="text-xs font-semibold uppercase tracking-wider">OKRs:</span>
          <span className="ml-2 text-xs text-pink-100">{meta.okrs?.join(', ') || '-'}</span>
        </div>
      </div>
      {/* Metrics & Status */}
      <div className="flex items-center justify-between px-3 pb-2">
        <span className={`px-2 py-1 text-xs rounded-full font-semibold ${
          meta.status === 'ACTIVE' ? 'bg-green-500/80' :
          meta.status === 'PLANNED' ? 'bg-blue-500/80' :
          meta.status === 'DEPRECATED' ? 'bg-gray-400/80' :
          'bg-pink-500/80'
        }`}>
          {meta.status || 'N/A'}
        </span>
        <span className="text-xs text-pink-100">{meta.owner || 'Owner'}</span>
      </div>
      <Handle type="source" position={Position.Bottom} className="w-3 h-3" />
    </div>
  );
};

export default TacticalNode; 