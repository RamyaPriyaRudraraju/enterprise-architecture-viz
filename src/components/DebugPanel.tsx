import React, { useState } from 'react';

interface DebugPanelProps {
  entities: any[];
  relationships?: any[];
  databaseRelationships?: any[];
  useDatabaseRelationships?: boolean;
  className?: string;
}

export const DebugPanel: React.FC<DebugPanelProps> = ({
  entities,
  relationships = [],
  databaseRelationships = [],
  useDatabaseRelationships = false,
  className = ''
}) => {
  const [showDebugPanel, setShowDebugPanel] = useState(true);

  // Calculate relationship counts
  const parsedRelationships = entities.reduce((total, entity) => total + (entity.relationships?.length || 0), 0);
  const convertedRelationships = useDatabaseRelationships ? databaseRelationships?.length || 0 : relationships.length;
  const renderedRelationships = useDatabaseRelationships ? databaseRelationships?.length || 0 : relationships.length;

  if (!showDebugPanel) {
    return (
      <div className={`fixed bottom-4 right-4 ${className}`}>
        <button 
          onClick={() => setShowDebugPanel(true)}
          className="bg-white bg-opacity-90 backdrop-blur-sm border border-gray-200 rounded-lg p-2 shadow-lg text-xs text-blue-600 hover:text-blue-800 font-medium"
        >
          Show Debug
        </button>
      </div>
    );
  }

  return (
    <div className={`fixed bottom-4 right-4 bg-white bg-opacity-90 backdrop-blur-sm border border-gray-200 rounded-lg p-3 shadow-lg z-50 max-w-64 ${className}`}>
      <div className="text-xs font-semibold text-gray-700 mb-2">🔗 Relationship Debug</div>
      <div className="space-y-1 text-xs text-gray-600">
        <div>📊 Parsed: {parsedRelationships} relationships</div>
        <div>🔄 Converted: {convertedRelationships} relationships</div>
        <div>🎯 Rendered: {renderedRelationships} relationships</div>
        <div>📈 Status: {useDatabaseRelationships ? 'Database Mode' : 'Legacy Mode'}</div>
      </div>
      <button 
        onClick={() => setShowDebugPanel(false)}
        className="mt-2 text-xs text-blue-600 hover:text-blue-800 font-medium"
      >
        Hide Debug
      </button>
    </div>
  );
}; 