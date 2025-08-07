import React, { useState } from 'react';
import { LayerType, EntityNode } from '@/types';
import { Search } from 'lucide-react';

interface QuickNavigationProps {
  entities: EntityNode[];
  layers: LayerType[];
  onJumpToEntity: (entityId: string) => void;
  onJumpToLayer: (layer: LayerType) => void;
  className?: string;
}

export const QuickNavigation: React.FC<QuickNavigationProps> = ({ entities, layers, onJumpToEntity, onJumpToLayer, className = '' }) => {
  const [search, setSearch] = useState('');
  const filteredEntities = entities.filter(e =>
    e.name.toLowerCase().includes(search.toLowerCase()) ||
    e.id.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className={`bg-white border border-gray-200 rounded-lg shadow p-3 ${className}`}>
      <div className="flex items-center mb-2">
        <Search className="w-4 h-4 text-gray-400 mr-2" />
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Jump to entity..."
          className="flex-1 px-2 py-1 text-sm border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>
      <div className="max-h-40 overflow-y-auto mb-2">
        {filteredEntities.slice(0, 10).map(entity => (
          <button
            key={entity.id}
            onClick={() => onJumpToEntity(entity.id)}
            className="block w-full text-left px-2 py-1 text-xs hover:bg-blue-50 rounded"
          >
            {entity.name} <span className="text-gray-400">({entity.id})</span>
          </button>
        ))}
        {filteredEntities.length === 0 && (
          <div className="text-xs text-gray-400 px-2 py-1">No entities found</div>
        )}
      </div>
      <div className="flex flex-wrap gap-1">
        {layers.map(layer => (
          <button
            key={layer}
            onClick={() => onJumpToLayer(layer)}
            className="px-2 py-1 text-xs bg-gray-100 rounded hover:bg-blue-100 text-gray-700"
          >
            {layer}
          </button>
        ))}
      </div>
    </div>
  );
};

export default QuickNavigation; 