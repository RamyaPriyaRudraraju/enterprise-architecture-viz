import React from 'react';
import { EntityNode } from '@/types';
import { LucideInfo, LucideEdit, LucideExternalLink, LucideX } from 'lucide-react';

interface SelectionPanelProps {
  selectedEntities: EntityNode[];
  onClear: () => void;
  onAction?: (action: string, node: EntityNode) => void;
  className?: string;
}

export const SelectionPanel: React.FC<SelectionPanelProps> = ({ selectedEntities, onClear, onAction, className = '' }) => {
  if (selectedEntities.length === 0) return null;

  return (
    <div className={`bg-white border border-gray-200 rounded-lg shadow-lg p-4 max-w-md w-full ${className}`}>
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-lg font-semibold text-gray-900">
          {selectedEntities.length === 1 ? 'Selected Entity' : `${selectedEntities.length} Selected Entities`}
        </h3>
        <button
          onClick={onClear}
          className="p-1 rounded hover:bg-gray-100 text-gray-500 hover:text-gray-700"
          title="Clear Selection"
        >
          <LucideX className="w-4 h-4" />
        </button>
      </div>
      <div className="space-y-4">
        {selectedEntities.map(entity => (
          <div key={entity.id} className="border-b last:border-b-0 pb-2 last:pb-0">
            <div className="flex items-center justify-between">
              <span className="font-medium text-gray-800">{entity.name}</span>
              <div className="flex items-center space-x-1">
                <button
                  className="p-1 hover:bg-gray-100 rounded"
                  title="View details"
                  onClick={() => onAction?.('view', entity)}
                >
                  <LucideInfo className="w-4 h-4" />
                </button>
                <button
                  className="p-1 hover:bg-gray-100 rounded"
                  title="Edit"
                  onClick={() => onAction?.('edit', entity)}
                >
                  <LucideEdit className="w-4 h-4" />
                </button>
                <button
                  className="p-1 hover:bg-gray-100 rounded"
                  title="Open external"
                  onClick={() => onAction?.('external', entity)}
                >
                  <LucideExternalLink className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="text-xs text-gray-500 mt-1">
              {entity.type} • {entity.layer} • {entity.domain}
            </div>
            <div className="flex flex-wrap gap-1 mt-2">
              {entity.metadata.status && (
                <span className="px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-full">
                  {entity.metadata.status}
                </span>
              )}
              {entity.metadata.criticality && (
                <span className="px-2 py-1 text-xs bg-red-100 text-red-800 rounded-full">
                  {entity.metadata.criticality}
                </span>
              )}
              {entity.metadata.owner && (
                <span className="px-2 py-1 text-xs bg-green-100 text-green-800 rounded-full">
                  {entity.metadata.owner}
                </span>
              )}
            </div>
            {entity.metadata.description && (
              <div className="mt-2 text-xs text-gray-700">
                {entity.metadata.description}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default SelectionPanel; 