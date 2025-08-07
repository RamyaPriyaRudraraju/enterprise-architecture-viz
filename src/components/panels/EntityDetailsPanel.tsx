import React from 'react';
import { EntityNode, RelationshipType, Stakeholder } from '@/types';
import { LucideInfo, LucideEdit, LucideExternalLink, LucideLayers, LucideLink, LucideUser, LucideX } from 'lucide-react';

interface EntityDetailsPanelProps {
  entity: EntityNode | null;
  relationships?: RelationshipType[];
  onClose: () => void;
  onAction?: (action: string, entity: EntityNode) => void;
  className?: string;
}

export const EntityDetailsPanel: React.FC<EntityDetailsPanelProps> = ({ entity, relationships = [], onClose, onAction, className = '' }) => {
  if (!entity) return null;
  const meta = entity.metadata || {};

  return (
    <div className={`bg-white border border-gray-200 rounded-lg shadow-lg p-6 max-w-lg w-full ${className}`}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <LucideInfo className="w-6 h-6 text-blue-500" />
          <h2 className="text-xl font-bold text-gray-900">{entity.name}</h2>
        </div>
        <button onClick={onClose} className="p-1 rounded hover:bg-gray-100 text-gray-500 hover:text-gray-700" title="Close">
          <LucideX className="w-5 h-5" />
        </button>
      </div>
      <div className="mb-4 text-sm text-gray-700">
        <div className="flex flex-wrap gap-2 mb-2">
          <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs">{entity.type}</span>
          <span className="px-2 py-1 bg-indigo-100 text-indigo-800 rounded-full text-xs">{entity.layer}</span>
          <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs">{entity.domain}</span>
          {meta.status && <span className="px-2 py-1 bg-gray-100 text-gray-800 rounded-full text-xs">{meta.status}</span>}
          {meta.criticality && <span className="px-2 py-1 bg-red-100 text-red-800 rounded-full text-xs">{meta.criticality}</span>}
        </div>
        {meta.description && <div className="mb-2 text-gray-600">{meta.description}</div>}
        <div className="flex flex-wrap gap-2 mb-2">
          {meta.owner && (
            <span className="flex items-center gap-1 px-2 py-1 bg-green-50 text-green-700 rounded-full text-xs">
              <LucideUser className="w-4 h-4" /> {meta.owner}
            </span>
          )}
          {meta.stakeholders && Array.isArray(meta.stakeholders) && meta.stakeholders.map((stakeholder: Stakeholder) => (
            <span key={stakeholder.id} className="flex items-center gap-1 px-2 py-1 bg-yellow-50 text-yellow-700 rounded-full text-xs">
              <LucideUser className="w-3 h-3" />
              {stakeholder.name}
            </span>
          ))}
        </div>
        {meta.lifecycle && <div className="mb-2 text-xs text-gray-500">Lifecycle: {meta.lifecycle}</div>}
        {meta.tags && Array.isArray(meta.tags) && meta.tags.length > 0 && (
          <div className="mb-2 text-xs text-gray-500">Tags: {meta.tags.join(', ')}</div>
        )}
      </div>
      <div className="mb-4">
        <h3 className="text-sm font-semibold text-gray-800 mb-1 flex items-center gap-1">
          <LucideLink className="w-4 h-4 text-gray-400" /> Relationships
        </h3>
        {relationships.length === 0 ? (
          <div className="text-xs text-gray-400">No relationships found</div>
        ) : (
          <ul className="text-xs text-gray-700 space-y-1">
            {relationships.map((rel, idx) => (
              <li key={idx} className="flex items-center gap-2">
                <LucideLayers className="w-3 h-3 text-gray-400" />
                <span>{rel.type}</span>
                <span className="text-gray-500">→ {rel.targetName || rel.targetId}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="flex gap-2 mt-4">
        <button
          className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 text-xs"
          onClick={() => onAction?.('view', entity)}
        >
          View Details
        </button>
        <button
          className="px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700 text-xs"
          onClick={() => onAction?.('edit', entity)}
        >
          Edit
        </button>
        <button
          className="px-3 py-1 bg-gray-100 text-gray-700 rounded hover:bg-gray-200 text-xs"
          onClick={() => onAction?.('external', entity)}
        >
          <LucideExternalLink className="w-4 h-4 inline" /> External
        </button>
      </div>
    </div>
  );
};

export default EntityDetailsPanel; 