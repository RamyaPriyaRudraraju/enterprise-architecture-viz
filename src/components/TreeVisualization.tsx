import React, { useState, useEffect } from 'react';
import { EntityNode, OptimizedNode, OptimizationResult } from '@/types';
import { DebugPanel } from './DebugPanel';

interface TreeVisualizationProps {
  optimizationResult?: OptimizationResult | null;
  filteredEntities?: EntityNode[];
  searchQuery?: string;
  className?: string;
}

// Simple fallback component
const TreeVisualizationFallback: React.FC<{ error?: string }> = ({ error }) => {
  return (
    <div className="h-full flex items-center justify-center bg-gray-50">
      <div className="text-center p-8">
        <div className="text-gray-400 text-6xl mb-4">🌳</div>
        <h3 className="text-xl font-semibold text-gray-700 mb-2">Tree Visualization</h3>
        <p className="text-gray-500 mb-4">
          {error || 'Tree visualization is temporarily unavailable'}
        </p>
        <div className="text-sm text-gray-400">
          This component requires ReactFlow and may take a moment to load.
        </div>
      </div>
    </div>
  );
};

export const TreeVisualization: React.FC<TreeVisualizationProps> = ({
  optimizationResult,
  filteredEntities,
  searchQuery,
  className = '',
}) => {
  const [hasError, setHasError] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string>('');

  // Check if optimization result is available
  useEffect(() => {
    try {
      if (!optimizationResult) {
        setHasError(true);
        setErrorMessage('No optimization data available');
      }
    } catch (error) {
      setHasError(true);
      setErrorMessage('Failed to initialize Tree Visualization');
    }
  }, [optimizationResult]);

  // Show fallback if there's an error
  if (hasError) {
    return <TreeVisualizationFallback error={errorMessage} />;
  }

  // Show fallback if no optimization result
  if (!optimizationResult) {
    return <TreeVisualizationFallback error="No optimization data available" />;
  }

  // Extract entities from optimization result
  const entities = optimizationResult.optimizedNodes.map(node => node.entity);
  
  // Check if entity matches search query for dimming - simplified to entity names only
  const isEntityMatched = (entity: EntityNode) => {
    if (!searchQuery || !searchQuery.trim()) return true;
    const query = searchQuery.toLowerCase();
    return entity.name.toLowerCase().includes(query);
  };
  
  // Use all entities passed from Layout - no filtering here
  const displayEntities = filteredEntities || entities;
  
  // Count matching entities for display
  const matchingEntities = displayEntities.filter(entity => isEntityMatched(entity));

  // Simple Tree visualization
  return (
    <div className={`h-full bg-white relative ${className}`}>
      <div className="p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Tree Visualization</h2>
        <p className="text-gray-600 mb-6">
          Showing {displayEntities.length} entities
          {searchQuery && searchQuery.trim() && (
            <span className="text-blue-600"> ({matchingEntities.length} matching "{searchQuery}")</span>
          )}
        </p>
        
        <div className="space-y-4">
          {displayEntities.slice(0, 20).map((entity) => {
            const isMatched = isEntityMatched(entity);
            return (
              <div
                key={entity.id}
                data-entity-id={entity.id}
                className={`border border-gray-200 rounded-lg p-4 hover:shadow-md transition-all duration-200 ${
                  isMatched ? 'opacity-100' : 'opacity-40'
                }`}
              >
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-semibold text-gray-900">{entity.name}</h3>
                <span className="text-xs px-2 py-1 rounded bg-green-100 text-green-800">
                  Level {entity.level}
                </span>
              </div>
              <div className="text-sm text-gray-600 mb-2">
                <span className="font-medium">Type:</span> {entity.type}
              </div>
              <div className="text-sm text-gray-600 mb-2">
                <span className="font-medium">Domain:</span> {entity.domain}
              </div>
              <div className="text-sm text-gray-600">
                <span className="font-medium">Layer:</span> {entity.layer}
              </div>
              {entity.metadata?.description && (
                <div className="mt-2 text-xs text-gray-500">
                  {entity.metadata.description}
                </div>
              )}
              </div>
            );
          })}
          
          {optimizationResult.optimizedNodes.length > 20 && (
            <div className="text-center py-4 text-gray-500">
              ... and {optimizationResult.optimizedNodes.length - 20} more nodes
            </div>
          )}
        </div>
        
        {optimizationResult.optimizedNodes.length === 0 && (
          <div className="text-center py-12">
            <div className="text-gray-400 text-4xl mb-4">🌳</div>
            <p className="text-gray-600">No nodes to display in tree visualization</p>
          </div>
        )}
      </div>

      {/* Debug Panel */}
      <DebugPanel 
        entities={entities}
        useDatabaseRelationships={true}
      />
    </div>
  );
};


