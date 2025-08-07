import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { EntityNode } from '@/types';
import { EnhancedRelationshipConnector, EnhancedRelationshipProps, RelationshipDetailsModal } from './EnhancedRelationshipConnector';

export interface RelationshipData {
  id: string;
  sourceId: string;
  targetId: string;
  sourceEntityName: string;
  targetEntityName: string;
  relationshipType: 'flow-to' | 'depends-on' | 'contains' | 'collaborates-with';
  sourcePosition: { x: number; y: number };
  targetPosition: { x: number; y: number };
}

interface EnhancedRelationshipManagerProps {
  entities: EntityNode[];
  isVisible?: boolean;
  onRelationshipClick?: (relationshipId: string, sourceEntity: string, targetEntity: string) => void;
}

export const EnhancedRelationshipManager: React.FC<EnhancedRelationshipManagerProps> = ({
  entities,
  isVisible = true,
  onRelationshipClick
}) => {
  const [selectedRelationship, setSelectedRelationship] = useState<RelationshipData | null>(null);
  const [hoveredRelationshipId, setHoveredRelationshipId] = useState<string | null>(null);
  const [positions, setPositions] = useState<Map<string, { x: number; y: number }>>(new Map());

  // Helper function to get actual DOM position of entity cards
  const getEntityPosition = useCallback((entityId: string) => {
    const element = document.querySelector(`[data-entity-id="${entityId}"]`);
    if (element) {
      const rect = element.getBoundingClientRect();
      const container = element.closest('.visualization-container')?.getBoundingClientRect();
      
      return {
        x: rect.left - (container?.left || 0) + rect.width / 2,
        y: rect.top - (container?.top || 0) + rect.height / 2,
      };
    }
    return { x: 0, y: 0 };
  }, []);

  // Update positions when entities change or DOM updates
  useEffect(() => {
    const updatePositions = () => {
      const newPositions = new Map<string, { x: number; y: number }>();
      
      entities.forEach(entity => {
        const position = getEntityPosition(entity.id);
        newPositions.set(entity.id, position);
        console.log(`📍 Entity "${entity.name}" (${entity.id}) position:`, position);
      });
      
      setPositions(newPositions);
      console.log('📍 Updated positions for', entities.length, 'entities');
    };

    // Initial position calculation with delay to ensure DOM is ready
    const timeoutId = setTimeout(() => {
      updatePositions();
    }, 100);

    // Set up a ResizeObserver to watch for layout changes
    const resizeObserver = new ResizeObserver(() => {
      updatePositions();
    });

    // Observe all entity cards
    entities.forEach(entity => {
      const element = document.querySelector(`[data-entity-id="${entity.id}"]`);
      if (element) {
        resizeObserver.observe(element);
      }
    });

    // Cleanup
    return () => {
      clearTimeout(timeoutId);
      resizeObserver.disconnect();
    };
  }, [entities, getEntityPosition]);

  // Extract relationships from entity data
  const relationships = useMemo(() => {
    const relationshipMap = new Map<string, RelationshipData>();
    
    console.log('🔍 Enhanced Relationship Manager - Analyzing entities for relationships...');
    console.log('🔍 Total entities:', entities.length);
    
    entities.forEach((entity, index) => {
      console.log(`\n🔍 Entity ${index + 1}: "${entity.name}" (${entity.id})`);
      console.log('🔍 Entity metadata:', entity.metadata);
      
      // Check for FK Integration data in the correct location
      if (entity.metadata && (entity.metadata as any).properties && (entity.metadata as any).properties.fkIntegrations) {
        const fkIntegrations = (entity.metadata as any).properties.fkIntegrations;
        console.log(`🔍 FK Integrations for "${entity.name}":`, fkIntegrations);
        
        fkIntegrations.forEach((fkIntegration: any, fkIndex: number) => {
          console.log(`  FK Integration ${fkIndex}:`, fkIntegration);
          
          // Handle different FK Integration formats
          let targetEntityName = null;
          
          if (typeof fkIntegration === 'string') {
            // Direct string format: "Strategic Plan"
            targetEntityName = fkIntegration;
          } else if (fkIntegration && typeof fkIntegration === 'object') {
            // Object format: { targetEntity: "Strategic Plan" }
            targetEntityName = fkIntegration.targetEntity || fkIntegration.entity || fkIntegration.name;
          }
          
          if (targetEntityName) {
            console.log(`  🎯 Looking for target entity: "${targetEntityName}"`);
            const targetEntity = entities.find(e => e.name === targetEntityName);
            
            if (targetEntity) {
              console.log(`  ✅ Found target entity: "${targetEntity.name}" (${targetEntity.id})`);
              const relationshipId = `rel_${entity.id}_${targetEntity.id}`;
              
              // Avoid duplicates
              if (!relationshipMap.has(relationshipId)) {
                // Get cached positions
                const sourcePosition = positions.get(entity.id) || { x: 0, y: 0 };
                const targetPosition = positions.get(targetEntity.id) || { x: 0, y: 0 };
                
                console.log(`  📍 Source position:`, sourcePosition);
                console.log(`  📍 Target position:`, targetPosition);
                
                const relationshipData: RelationshipData = {
                  id: relationshipId,
                  sourceId: entity.id,
                  targetId: targetEntity.id,
                  sourceEntityName: entity.name,
                  targetEntityName: targetEntity.name,
                  relationshipType: 'flow-to',
                  sourcePosition,
                  targetPosition
                };
                
                relationshipMap.set(relationshipId, relationshipData);
                console.log(`  ✅ Created relationship: ${entity.name} → ${targetEntity.name}`);
              } else {
                console.log(`  ⏭️ Skipping duplicate relationship: ${entity.name} → ${targetEntity.name}`);
              }
            } else {
              console.log(`  ❌ Target entity not found: "${targetEntityName}"`);
            }
          } else {
            console.log(`  ⚠️ Invalid FK Integration format:`, fkIntegration);
          }
        });
      } else {
        console.log(`  ⚠️ No FK Integrations found for "${entity.name}"`);
      }
      
      // Also check for direct relationships in metadata
      if (entity.metadata && (entity.metadata as any).relationships) {
        const entityRelationships = (entity.metadata as any).relationships;
        console.log(`🔍 Direct relationships for "${entity.name}":`, entityRelationships);
        
        entityRelationships.forEach((rel: any) => {
          const targetEntity = entities.find(e => e.name === rel.targetEntity);
          
          if (targetEntity) {
            const relationshipId = `rel_${entity.id}_${targetEntity.id}`;
            
            // Avoid duplicates
            if (!relationshipMap.has(relationshipId)) {
              const sourcePosition = positions.get(entity.id) || { x: 0, y: 0 };
              const targetPosition = positions.get(targetEntity.id) || { x: 0, y: 0 };
              
              const relationshipData: RelationshipData = {
                id: relationshipId,
                sourceId: entity.id,
                targetId: targetEntity.id,
                sourceEntityName: entity.name,
                targetEntityName: targetEntity.name,
                relationshipType: 'flow-to',
                sourcePosition,
                targetPosition
              };
              
              relationshipMap.set(relationshipId, relationshipData);
              console.log(`  ✅ Created direct relationship: ${entity.name} → ${targetEntity.name}`);
            }
          }
        });
      }
    });
    
    const relationshipsList = Array.from(relationshipMap.values());
    
    // Add a test relationship if no relationships found (for debugging)
    if (relationshipsList.length === 0 && entities.length >= 2) {
      console.log('🧪 Adding test relationship for debugging...');
      const testSource = entities[0];
      const testTarget = entities[1];
      
      const testRelationship: RelationshipData = {
        id: 'test-relationship',
        sourceId: testSource.id,
        targetId: testTarget.id,
        sourceEntityName: testSource.name,
        targetEntityName: testTarget.name,
        relationshipType: 'flow-to',
        sourcePosition: positions.get(testSource.id) || { x: 100, y: 100 },
        targetPosition: positions.get(testTarget.id) || { x: 300, y: 100 }
      };
      
      relationshipsList.push(testRelationship);
      console.log('🧪 Test relationship added:', testRelationship);
    }
    
    console.log('\n🔗 Enhanced Relationship Manager - Final Results:');
    console.log('🔗 Total relationships found:', relationshipsList.length);
    console.log('🔗 Relationships:', relationshipsList);
    return relationshipsList;
  }, [entities, positions]);

  // Handle relationship click
  const handleRelationshipClick = useCallback((relationshipId: string, sourceEntity: string, targetEntity: string) => {
    const relationship = relationships.find(r => r.id === relationshipId);
    if (relationship) {
      setSelectedRelationship(relationship);
    }
    
    if (onRelationshipClick) {
      onRelationshipClick(relationshipId, sourceEntity, targetEntity);
    }
  }, [relationships, onRelationshipClick]);

  // Handle relationship hover
  const handleRelationshipHover = useCallback((relationshipId: string) => {
    setHoveredRelationshipId(relationshipId);
  }, []);

  const handleRelationshipHoverEnd = useCallback(() => {
    setHoveredRelationshipId(null);
  }, []);

  // Close modal
  const handleCloseModal = useCallback(() => {
    setSelectedRelationship(null);
  }, []);

  console.log('🎨 Enhanced Relationship Manager - Rendering:', {
    isVisible,
    relationshipsCount: relationships.length,
    relationships
  });
  
  if (!isVisible || relationships.length === 0) {
    console.log('🎨 Enhanced Relationship Manager - Not rendering (no relationships or not visible)');
    return null;
  }

  return (
    <>
      <svg
        className="absolute inset-0 pointer-events-none"
        style={{ 
          width: '100%', 
          height: '100%',
          zIndex: 1000,
          position: 'absolute',
          top: 0,
          left: 0
        }}
      >
        {relationships.map((relationship) => (
          <EnhancedRelationshipConnector
            key={relationship.id}
            id={relationship.id}
            sourceId={relationship.sourceId}
            targetId={relationship.targetId}
            sourcePosition={relationship.sourcePosition}
            targetPosition={relationship.targetPosition}
            sourceEntityName={relationship.sourceEntityName}
            targetEntityName={relationship.targetEntityName}
            relationshipType={relationship.relationshipType}
            isHighlighted={hoveredRelationshipId === relationship.id}
            isSelected={selectedRelationship?.id === relationship.id}
            isVisible={true}
            onClick={handleRelationshipClick}
            onHover={handleRelationshipHover}
            onHoverEnd={handleRelationshipHoverEnd}
          />
        ))}
      </svg>

      {/* Relationship Details Modal */}
      {selectedRelationship && (
        <RelationshipDetailsModal
          isOpen={!!selectedRelationship}
          onClose={handleCloseModal}
          relationshipId={selectedRelationship.id}
          sourceEntity={selectedRelationship.sourceEntityName}
          targetEntity={selectedRelationship.targetEntityName}
          relationshipType={selectedRelationship.relationshipType}
        />
      )}
    </>
  );
}; 