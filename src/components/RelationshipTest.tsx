import React from 'react';
import { EnhancedRelationshipConnector } from './EnhancedRelationshipConnector';

export const RelationshipTest: React.FC = () => {
  const testRelationship = {
    id: 'test-rel-1',
    sourceId: 'entity-1',
    targetId: 'entity-2',
    sourceEntityName: 'HR Strategy',
    targetEntityName: 'Strategic Plan',
    relationshipType: 'flow-to' as const,
    sourcePosition: { x: 100, y: 100 },
    targetPosition: { x: 300, y: 100 },
    isHighlighted: false,
    isSelected: false,
    isVisible: true
  };

  return (
    <div className="relative w-full h-96 bg-gray-100 border-2 border-dashed border-gray-300">
      <h3 className="text-lg font-semibold mb-4">Relationship Test</h3>
      
      {/* Test entities */}
      <div 
        className="absolute bg-blue-500 text-white p-2 rounded"
        style={{ left: '50px', top: '50px' }}
      >
        HR Strategy
      </div>
      
      <div 
        className="absolute bg-green-500 text-white p-2 rounded"
        style={{ left: '250px', top: '50px' }}
      >
        Strategic Plan
      </div>
      
      {/* Test relationship */}
      <svg
        className="absolute inset-0 pointer-events-none"
        style={{ 
          width: '100%', 
          height: '100%',
          zIndex: 1000
        }}
      >
        <EnhancedRelationshipConnector
          id={testRelationship.id}
          sourceId={testRelationship.sourceId}
          targetId={testRelationship.targetId}
          sourcePosition={testRelationship.sourcePosition}
          targetPosition={testRelationship.targetPosition}
          sourceEntityName={testRelationship.sourceEntityName}
          targetEntityName={testRelationship.targetEntityName}
          relationshipType={testRelationship.relationshipType}
          isHighlighted={testRelationship.isHighlighted}
          isSelected={testRelationship.isSelected}
          isVisible={testRelationship.isVisible}
          onClick={(id, source, target) => {
            console.log('Test relationship clicked:', { id, source, target });
          }}
        />
      </svg>
    </div>
  );
}; 