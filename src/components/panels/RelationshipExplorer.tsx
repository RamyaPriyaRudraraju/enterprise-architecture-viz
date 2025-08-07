import React from 'react';
import { RelationshipType } from '@/types';
import { LucideLink, LucideArrowRight, LucideArrowLeft } from 'lucide-react';

interface RelationshipExplorerProps {
  relationships: RelationshipType[];
  entityId: string;
  onSelectEntity: (entityId: string) => void;
  className?: string;
}

export const RelationshipExplorer: React.FC<RelationshipExplorerProps> = ({ relationships, entityId, onSelectEntity, className = '' }) => {
  if (!relationships || relationships.length === 0) return <div className={`text-xs text-gray-400 ${className}`}>No relationships found</div>;

  const grouped = relationships.reduce<{ [type: string]: RelationshipType[] }>((acc, rel) => {
    const type = rel.type || 'Unknown';
    acc[type] = acc[type] || [];
    acc[type].push(rel);
    return acc;
  }, {});

  return (
    <div className={`bg-white border border-gray-200 rounded-lg shadow p-4 ${className}`}>
      <h3 className="text-sm font-semibold text-gray-800 mb-2 flex items-center gap-1">
        <LucideLink className="w-4 h-4 text-gray-400" /> Relationships
      </h3>
      {Object.entries(grouped).map(([type, rels]) => (
        <div key={type} className="mb-3">
          <div className="font-semibold text-xs text-blue-700 mb-1">{type}</div>
          <ul className="text-xs text-gray-700 space-y-1">
            {rels.map((rel, idx) => (
              <li key={idx} className="flex items-center gap-2">
                {rel.sourceId === entityId ? (
                  <>
                    <LucideArrowRight className="w-3 h-3 text-gray-400" />
                    <span>to</span>
                    <button onClick={() => onSelectEntity(rel.targetId)} className="text-blue-600 hover:underline">
                      {rel.targetName || rel.targetId}
                    </button>
                  </>
                ) : (
                  <>
                    <LucideArrowLeft className="w-3 h-3 text-gray-400" />
                    <span>from</span>
                    <button onClick={() => onSelectEntity(rel.sourceId)} className="text-blue-600 hover:underline">
                      {rel.sourceName || rel.sourceId}
                    </button>
                  </>
                )}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
};

export default RelationshipExplorer; 