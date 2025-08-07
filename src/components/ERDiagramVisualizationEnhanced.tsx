import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { motion, AnimatePresence, PanInfo } from 'framer-motion';
import { EntityNode, Relationship, Position, LevelType } from '../types';
import { ERDEntityEnhanced } from './ERDEntityEnhanced';

import { useAppContext } from '../contexts/AppContext';
import { 
  calculateDefaultGridLayout, 
  findNearestAvailablePosition,
  calculatePositionShift,
  executePositionShift,
  ShiftOperation,
  findTargetCard
} from '../utils/erdLayoutUtils';


export interface ERDiagramVisualizationEnhancedProps {
  entities: EntityNode[];
  relationships: Relationship[];
  selectedEntityId?: string;
  onEntitySelect?: (entityId: string) => void;
  onEntityExpand?: (entityId: string) => void;
  searchQuery?: string;
  className?: string;
}

// Layout constants
const CARD_WIDTH = 280;
const CARD_HEIGHT = 120; // Base height without expansion
const EXPANDED_CARD_HEIGHT = 376; // Height when expanded
const GRID_SPACING = 50;
const MARGIN = 40;

export const ERDiagramVisualizationEnhanced: React.FC<ERDiagramVisualizationEnhancedProps> = ({
  entities = [],
  relationships = [],
  selectedEntityId,
  onEntitySelect,
  onEntityExpand,
  searchQuery,
  className = ''
}) => {
  const { state, dispatch } = useAppContext();
  const { entityPositions, isDragging, draggedEntityId } = state;
  const [expandedEntitiesState, setExpandedEntitiesState] = useState<Set<string>>(new Set());
  
  // Focus state management - enhanced like HTML
  const [focusedEntityId, setFocusedEntityId] = useState<string | null>(null);
  const [relatedEntityIds, setRelatedEntityIds] = useState<string[]>([]);
  
  // Highlighting state
  const [selectedRelationshipId, setSelectedRelationshipId] = useState<string | null>(null);
  const [highlightedEntityIds, setHighlightedEntityIds] = useState<Set<string>>(new Set());
  const [highlightedRelationshipIds, setHighlightedRelationshipIds] = useState<Set<string>>(new Set());
  
  // Search highlighting state
  const [isSearchActive, setIsSearchActive] = useState<boolean>(false);
  const [searchHighlightedEntityIds, setSearchHighlightedEntityIds] = useState<Set<string>>(new Set());
  const [searchMatchCount, setSearchMatchCount] = useState<number>(0);
  const [currentSearchQuery, setCurrentSearchQuery] = useState<string>('');

  // Legend filtering state
  const [legendFilteredLevel, setLegendFilteredLevel] = useState<LevelType | null>(null);
  const [legendHighlightedEntityIds, setLegendHighlightedEntityIds] = useState<Set<string>>(new Set());
  const [legendBlurredEntityIds, setLegendBlurredEntityIds] = useState<Set<string>>(new Set());

  // Auto-adjustment state
  const [isAdjusting, setIsAdjusting] = useState(false);
  const [adjustingEntities, setAdjustingEntities] = useState<Set<string>>(new Set());

  // Layout loading state for new data imports
  const [isLayoutLoading, setIsLayoutLoading] = useState(false);
  


  // Check if entity matches search query for dimming - simplified to entity names only
  const isEntityMatched = (entity: EntityNode) => {
    if (!searchQuery || !searchQuery.trim()) return true;
    const query = searchQuery.toLowerCase();
    return entity.name.toLowerCase().includes(query);
  };

  // Find related entities for focus mode
  const findRelatedEntities = useCallback((entityId: string) => {
    const focusedEntity = entities.find(e => e.id === entityId);
    if (!focusedEntity) {
      return {
        relatedEntityIds: [],
        highlightedRelationshipIds: []
      };
    }

    const relatedIds = new Set<string>();
    const highlightedRelationships = new Set<string>();

    // Find relationships where this entity is the source
    relationships.forEach(rel => {
      if (rel.sourceEntity === focusedEntity.name) {
        const targetEntity = entities.find(e => e.name === rel.targetEntity);
        if (targetEntity) {
          relatedIds.add(targetEntity.id);
          highlightedRelationships.add(rel.id);
        }
      }
    });

    // Find relationships where this entity is the target
    relationships.forEach(rel => {
      if (rel.targetEntity === focusedEntity.name) {
        const sourceEntity = entities.find(e => e.name === rel.sourceEntity);
        if (sourceEntity) {
          relatedIds.add(sourceEntity.id);
          highlightedRelationships.add(rel.id);
        }
      }
    });

    return {
      relatedEntityIds: Array.from(relatedIds),
      highlightedRelationshipIds: []
    };
  }, [entities, relationships]);

  // Handle entity focus
  const handleEntityFocus = useCallback((entityId: string) => {
    console.log(`🎯 Focusing on entity: ${entityId}`);
    const focusState = findRelatedEntities(entityId);
    setFocusedEntityId(entityId);
    setRelatedEntityIds(focusState.relatedEntityIds);

  }, [findRelatedEntities]);

  // Clear focus
  const clearFocus = useCallback(() => {
    console.log('🔄 Clearing focus');
    setFocusedEntityId(null);
    setRelatedEntityIds([]);

  }, []);

  // Handle keyboard events for focus
  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      clearFocus();
    }
  }, [clearFocus]);

  // Add keyboard event listener for focus management
  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleKeyDown]);

  // Handle entity selection - single click on body enables focus
  const handleEntitySelect = useCallback((entityId: string) => {
    onEntitySelect?.(entityId);
    
    // Enable focus mode
    if (focusedEntityId === entityId) {
      clearFocus();
    } else {
      handleEntityFocus(entityId);
    }
  }, [onEntitySelect, focusedEntityId, clearFocus, handleEntityFocus]);

  // Handle entity double click - removed functionality
  const handleEntityDoubleClick = useCallback((entityId: string) => {
    // Double-click functionality removed
    // No action needed
  }, []);

  // Handle header click - toggle expand/collapse, maintain focus state
  const handleHeaderClick = useCallback((entityId: string) => {
    console.log('🔍 [DEBUG] Header clicked for entity ID:', entityId);
    
    // Find the entity to get its name for debugging
    const entity = entities.find(e => e.id === entityId);
    console.log('🔍 [DEBUG] Entity found:', entity?.name, 'Attributes count:', entity?.attributes?.length);
    
    setExpandedEntitiesState(prev => {
      const newSet = new Set(prev);
      const wasExpanded = newSet.has(entityId);
      console.log('🔍 [DEBUG] Entity was expanded:', wasExpanded);
      
      if (newSet.has(entityId)) {
        newSet.delete(entityId); // Collapse if expanded
        console.log('🔍 [DEBUG] Collapsing entity:', entityId);
      } else {
        newSet.add(entityId); // Expand if collapsed
        console.log('🔍 [DEBUG] Expanding entity:', entityId);
      }
      
      console.log('🔍 [DEBUG] New expanded entities:', Array.from(newSet));
      return newSet;
    });
    // Don't clear focus - maintain focus state
  }, [entities]);

  // Handle attribute click - enable focus
  const handleAttributeClick = useCallback((entityId: string) => {
    // If entity is already focused, clear focus
    if (focusedEntityId === entityId) {
      clearFocus();
    } else {
      // Focus on this entity
      handleEntityFocus(entityId);
    }
  }, [focusedEntityId, clearFocus, handleEntityFocus]);

  // Handle entity expand/collapse (legacy - keeping for compatibility)
  const handleEntityExpand = useCallback((entityId: string) => {
    setExpandedEntitiesState(prev => {
      const newSet = new Set(prev);
      if (newSet.has(entityId)) {
        newSet.delete(entityId);
      } else {
        newSet.add(entityId);
      }
      return newSet;
    });
    onEntityExpand?.(entityId);
  }, [onEntityExpand]);

  // Initialize entity positions if not set
  useEffect(() => {
    if (entities.length > 0) {
      console.log('🔧 Initializing entity positions...');
      console.log('Entities count:', entities.length);
      console.log('Current positions count:', entityPositions.size);
      
      // Check if we have valid positions for all entities
      const hasValidPositions = entities.every(entity => {
        const position = entityPositions.get(entity.id);
        return position && typeof position.x === 'number' && typeof position.y === 'number';
      });
      
      // Check if entity IDs have changed (new data import)
      const currentEntityIds = new Set(entities.map(e => e.id));
      const positionedEntityIds = new Set(entityPositions.keys());
      const entityIdsChanged = currentEntityIds.size !== positionedEntityIds.size || 
        !entities.every(entity => positionedEntityIds.has(entity.id));
      
      if (!hasValidPositions || entityPositions.size === 0 || entityIdsChanged) {
        console.log('⚠️ Layout reset needed - calculating default layout for new data...');
        setIsLayoutLoading(true);
        
        // Use setTimeout to allow the UI to update before calculating layout
        setTimeout(() => {
          const defaultPositions = calculateDefaultGridLayout(entities, expandedEntitiesState);
          console.log('📐 Calculated default positions for', defaultPositions.size, 'entities');
          dispatch({ type: 'SET_ENTITY_POSITIONS', payload: defaultPositions });
          setIsLayoutLoading(false);
        }, 100);
      } else {
        console.log('✅ Valid positions found for all entities');
      }
    }
  }, [entities, entityPositions, expandedEntitiesState, dispatch]);

  // Calculate entity positions
  const entityPositionsMemo = useMemo(() => {
    // If no positions exist, calculate default layout
    if (entityPositions.size === 0) {
      console.log('📐 No positions found, calculating default layout...');
      const defaultPositions = calculateDefaultGridLayout(entities, expandedEntitiesState);
      return defaultPositions;
    }

    // Check if all entities have positions and if entity set has changed
    const currentEntityIds = new Set(entities.map(e => e.id));
    const positionedEntityIds = new Set(entityPositions.keys());
    const missingPositions = entities.filter(entity => !entityPositions.has(entity.id));
    
    // If entities have changed or positions are missing, recalculate layout
    if (missingPositions.length > 0 || currentEntityIds.size !== positionedEntityIds.size) {
      console.log('🔄 Entity set changed or positions missing, recalculating layout...');
      const defaultPositions = calculateDefaultGridLayout(entities, expandedEntitiesState);
      return defaultPositions;
    }

    return entityPositions;
  }, [entityPositions, entities, expandedEntitiesState]);

  // Force layout initialization when component mounts with entities
  useEffect(() => {
    if (entities.length > 0 && entityPositionsMemo.size === 0) {
      console.log('🚀 Force initializing layout for', entities.length, 'entities');
      const defaultPositions = calculateDefaultGridLayout(entities, expandedEntitiesState);
      dispatch({ type: 'SET_ENTITY_POSITIONS', payload: defaultPositions });
    }
  }, [entities.length, entityPositionsMemo.size, expandedEntitiesState, dispatch]);

  // Clear expanded entities when entities change (new data import)
  useEffect(() => {
    if (entities.length > 0) {
      const currentEntityIds = new Set(entities.map(e => e.id));
      const expandedEntityIds = Array.from(expandedEntitiesState);
      const invalidExpandedIds = expandedEntityIds.filter(id => !currentEntityIds.has(id));
      
      if (invalidExpandedIds.length > 0) {
        console.log('🧹 Clearing invalid expanded entities:', invalidExpandedIds);
        setExpandedEntitiesState(prev => {
          const newSet = new Set(prev);
          invalidExpandedIds.forEach(id => newSet.delete(id));
          return newSet;
        });
      }
    }
  }, [entities]);

  // Calculate container dimensions based on entity positions
  const containerDimensions = useMemo(() => {
    if (entityPositionsMemo.size === 0) return { width: 800, height: 600 };
    
    let maxX = 0;
    let maxY = 0;
    
    entityPositionsMemo.forEach((position, entityId) => {
      const isExpanded = expandedEntitiesState.has(entityId);
      const cardHeight = isExpanded ? EXPANDED_CARD_HEIGHT : CARD_HEIGHT;
      
      maxX = Math.max(maxX, position.x + CARD_WIDTH);
      maxY = Math.max(maxY, position.y + cardHeight);
    });
    
    return {
      width: Math.max(800, maxX + MARGIN),
      height: Math.max(600, maxY + MARGIN)
    };
  }, [entityPositionsMemo, expandedEntitiesState]);





  // Manual move handler - REMOVED
  // const handleManualMove = useCallback((sourceId: string, targetId: string) => { ... });
  // const handleClearSelection = useCallback(() => { ... });

  // Filter relationships to only show those with valid source and target entities
  const validRelationships = useMemo(() => {
    if (!relationships || !entities) {
      return [];
    }
    
    console.log('🔍 [DEBUG] Filtering relationships:', {
      totalRelationships: relationships.length,
      totalEntities: entities.length,
      entityNames: entities.map(e => e.name)
    });
    
    const valid = relationships.filter(rel => {
      // Find entities by name instead of ID since FK Integration uses entity names
      const sourceEntity = entities.find(e => e.name === rel.sourceEntity);
      const targetEntity = entities.find(e => e.name === rel.targetEntity);
      
      if (!sourceEntity || !targetEntity) {
        console.log('❌ [DEBUG] Invalid relationship filtered out:', {
          relationship: rel,
          sourceEntity: rel.sourceEntity,
          targetEntity: rel.targetEntity,
          sourceEntityFound: !!sourceEntity,
          targetEntityFound: !!targetEntity,
          availableEntities: entities.map(e => e.name),
          sourceEntityMatch: entities.find(e => e.name === rel.sourceEntity)?.name,
          targetEntityMatch: entities.find(e => e.name === rel.targetEntity)?.name
        });
      }
      
      return sourceEntity && targetEntity;
    });
    
    console.log('🔍 [DEBUG] Valid relationships:', {
      totalValid: valid.length,
      totalInvalid: relationships.length - valid.length,
      invalidRelationships: relationships.filter(rel => {
        const sourceEntity = entities.find(e => e.name === rel.sourceEntity);
        const targetEntity = entities.find(e => e.name === rel.targetEntity);
        return !sourceEntity || !targetEntity;
      })
    });
    
    return valid;
  }, [relationships, entities]);

  // Handle relationship click
  const handleRelationshipClick = useCallback((relationship: Relationship) => {
    console.log('🔗 Relationship clicked:', relationship);
    
    // Show relationship details modal
    alert(`Relationship: ${relationship.sourceEntity} → ${relationship.targetEntity}\nType: ${relationship.type || 'flow-to'}`);
    
    // Find connected entities
    const sourceEntity = entities.find(e => e.name === relationship.sourceEntity);
    const targetEntity = entities.find(e => e.name === relationship.targetEntity);
    
    if (sourceEntity && targetEntity) {
      // Set highlighting state
      setSelectedRelationshipId(relationship.id);
      setHighlightedEntityIds(new Set([sourceEntity.id, targetEntity.id]));
      setHighlightedRelationshipIds(new Set([relationship.id]));
      
      // Clear focus state
      setFocusedEntityId(null);
      setRelatedEntityIds([]);
    }
  }, [entities]);

  // Handle entity card click
  const handleEntityCardClick = useCallback((entityId: string) => {
    console.log('🏢 Entity card clicked:', entityId);
    
    const clickedEntity = entities.find(e => e.id === entityId);
    if (!clickedEntity) return;
    
    // Find all relationships where this entity is source OR target
    const relatedRelationships = validRelationships.filter(rel => 
      rel.sourceEntity === clickedEntity.name || rel.targetEntity === clickedEntity.name
    );
    
    // Find all connected entities
    const connectedEntityIds = new Set<string>();
    const connectedRelationshipIds = new Set<string>();
    
    relatedRelationships.forEach(rel => {
      connectedRelationshipIds.add(rel.id);
      
      // Add source entity
      const sourceEntity = entities.find(e => e.name === rel.sourceEntity);
      if (sourceEntity) connectedEntityIds.add(sourceEntity.id);
      
      // Add target entity
      const targetEntity = entities.find(e => e.name === rel.targetEntity);
      if (targetEntity) connectedEntityIds.add(targetEntity.id);
    });
    
    if (relatedRelationships.length > 0) {
      // Entity has relationships - highlight all connected entities and relationships
      // Keep search highlighting active if search is active
      setSelectedRelationshipId(`entity-${entityId}`);
      setHighlightedEntityIds(connectedEntityIds);
      setHighlightedRelationshipIds(connectedRelationshipIds);
    } else {
      // Entity has no relationships - just highlight the entity itself
      setSelectedRelationshipId(`entity-${entityId}`);
      setHighlightedEntityIds(new Set([entityId]));
      setHighlightedRelationshipIds(new Set());
    }
    
    // Clear focus state
    setFocusedEntityId(null);
    setRelatedEntityIds([]);
  }, [entities, validRelationships]);

  // Clear highlighting
  const clearHighlighting = useCallback(() => {
    setSelectedRelationshipId(null);
    setHighlightedEntityIds(new Set());
    setHighlightedRelationshipIds(new Set());
  }, []);

  // Clear search highlighting
  const clearSearchHighlighting = useCallback(() => {
    setIsSearchActive(false);
    setSearchHighlightedEntityIds(new Set());
    setSearchMatchCount(0);
    setCurrentSearchQuery('');
  }, []);

  // Clear legend filter
  const clearLegendFilter = useCallback(() => {
    setLegendFilteredLevel(null);
    setLegendHighlightedEntityIds(new Set());
    setLegendBlurredEntityIds(new Set());
  }, []);

  // Handle legend click
  const handleLegendClick = useCallback((level: LevelType) => {
    // If clicking the same level, clear the filter
    if (legendFilteredLevel === level) {
      clearLegendFilter();
      return;
    }

    // Clear existing legend filter
    clearLegendFilter();
    
    // Find entities of the clicked level
    const levelEntities = entities.filter(entity => entity.level === level);
    
    if (levelEntities.length > 0) {
      // Set legend filter state
      setLegendFilteredLevel(level);
      setLegendHighlightedEntityIds(new Set(levelEntities.map(e => e.id)));
      setLegendBlurredEntityIds(new Set(
        entities
          .filter(e => e.level !== level)
          .map(e => e.id)
      ));
      
      // Navigate to first entity
      scrollToFirstEntityOfLevel(level);
    }
  }, [entities, legendFilteredLevel, clearLegendFilter]);

  // Navigate to first entity of a specific level
  const scrollToFirstEntityOfLevel = useCallback((level: LevelType) => {
    const firstEntity = entities.find(entity => entity.level === level);
    if (firstEntity) {
      const position = entityPositionsMemo.get(firstEntity.id);
      if (position) {
        // Find the container element
        const container = document.querySelector('.er-diagram-container');
        if (container) {
          // Calculate scroll position to center the entity
          const containerRect = container.getBoundingClientRect();
          const scrollX = position.x - containerRect.width / 2 + CARD_WIDTH / 2;
          const scrollY = position.y - containerRect.height / 2 + CARD_HEIGHT / 2;
          
          // Smooth scroll to the entity
          container.scrollTo({
            left: Math.max(0, scrollX),
            top: Math.max(0, scrollY),
            behavior: 'smooth'
          });
        }
      }
    }
  }, [entities, entityPositionsMemo]);

  // Handle search highlighting
  const handleSearchHighlighting = useCallback((searchQuery: string) => {
    if (!searchQuery.trim()) {
      clearSearchHighlighting();
      return;
    }

    const query = searchQuery.toLowerCase();
    const matchingEntities = entities.filter(entity => 
      entity.name.toLowerCase().includes(query)
    );

    if (matchingEntities.length > 0) {
      // Clear relationship highlighting when search is active
      clearHighlighting();
      
      // Set search highlighting
      setIsSearchActive(true);
      setCurrentSearchQuery(searchQuery);
      setSearchHighlightedEntityIds(new Set(matchingEntities.map(e => e.id)));
      setSearchMatchCount(matchingEntities.length);

      // Note: Auto-scroll behavior removed - navigation now only happens on Enter key press
      // This prevents unwanted screen jumping when typing in search
    } else {
      clearSearchHighlighting();
    }
  }, [entities, clearHighlighting, clearSearchHighlighting]);

  // Add escape key listener
  useEffect(() => {
    const handleEscapeKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        clearHighlighting();
        clearSearchHighlighting();
        clearLegendFilter();
      }
    };

    document.addEventListener('keydown', handleEscapeKey);
    return () => document.removeEventListener('keydown', handleEscapeKey);
  }, [clearHighlighting, clearSearchHighlighting, clearLegendFilter]);

  // Trigger search highlighting when searchQuery changes
  useEffect(() => {
    if (searchQuery) {
      handleSearchHighlighting(searchQuery);
    } else {
      clearSearchHighlighting();
    }
  }, [searchQuery, handleSearchHighlighting, clearSearchHighlighting]);

  // Get entity edge positions for relationship lines
  const getEntityEdgePosition = useCallback((entityName: string, isSource: boolean) => {
    if (!entities) return null;
    const entity = entities.find(e => e.name === entityName);
    if (!entity) return null;
    
    const position = entityPositionsMemo.get(entity.id);
    if (!position) return null;
    
    // Calculate card dimensions
    const isExpanded = expandedEntitiesState.has(entity.id);
    const cardHeight = isExpanded ? EXPANDED_CARD_HEIGHT : CARD_HEIGHT;
    
    // Calculate edge position based on whether this is source or target
    if (isSource) {
      // Source entity: connect to right edge
      return {
        x: position.x + CARD_WIDTH,
        y: position.y + cardHeight / 2
      };
    } else {
      // Target entity: connect to left edge
      return {
        x: position.x,
        y: position.y + cardHeight / 2
      };
    }
  }, [entities, entityPositionsMemo, expandedEntitiesState]);

  return (
    <div 
      className={`relative w-full h-full overflow-auto ${className}`} 
      style={{ 
        minHeight: '600px',
        width: containerDimensions.width,
        height: containerDimensions.height
      }}
      onClick={(e) => {
        // Clear highlighting when clicking outside of relationships
        if (e.target === e.currentTarget) {
          clearHighlighting();
        }
      }}
    >
      {/* Entity Selection Panel - REMOVED */}
      {/* <EntitySelectionPanel ... /> */}

      {/* ER Diagram Container */}
      <div className="relative w-full h-full er-diagram-container">
        {/* Loading indicator for layout calculation */}
        {isLayoutLoading && (
          <div className="absolute inset-0 bg-white bg-opacity-75 flex items-center justify-center z-50">
            <div className="flex flex-col items-center space-y-2">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
              <p className="text-sm text-gray-600">Calculating layout...</p>
            </div>
          </div>
        )}
        
        {/* Entity Cards */}
        <AnimatePresence>
          {entities.map((entity) => {
            // Debug logging for HR Strategy entity
            if (entity.name === 'HR Strategy') {
              console.log('🔍 [DEBUG] Rendering HR Strategy entity:', {
                entityId: entity.id,
                entityName: entity.name,
                isExpanded: expandedEntitiesState.has(entity.id),
                attributesCount: entity.attributes?.length || 0,
                position: entityPositionsMemo.get(entity.id),
                zIndex: draggedEntityId === entity.id ? 2000 : expandedEntitiesState.has(entity.id) ? 1000 : 1,
                isDragging: draggedEntityId === entity.id
              });
            }
            
            const position = entityPositionsMemo.get(entity.id);
            if (!position) return null;

            return (
              <motion.div
                key={entity.id}
                initial={{ opacity: 0, scale: 0.8, y: 20 }}
                animate={{ 
                  opacity: 1, 
                  scale: 1, 
                  x: position.x,
                  y: position.y
                }}
                exit={{ opacity: 0, scale: 0.8, y: -20 }}
                transition={{ 
                  duration: 0.4,
                  ease: "easeOut",
                  delay: Math.random() * 0.2 // Stagger animation for better visual effect
                }}
                style={{
                  position: 'absolute',
                  zIndex: entity.name === 'HR Strategy' ? 9999 : draggedEntityId === entity.id ? 2000 : expandedEntitiesState.has(entity.id) ? 1000 : 1,
                }}
              >
                <ERDEntityEnhanced
                  entity={entity}
                  isSelected={selectedEntityId === entity.id}
                  isFocused={focusedEntityId === entity.id}
                  isRelated={relatedEntityIds.includes(entity.id)}
                  isUnrelated={Boolean(focusedEntityId && focusedEntityId !== entity.id && !relatedEntityIds.includes(entity.id))}
                  isExpanded={expandedEntitiesState.has(entity.id)}
                  isHighlighted={
                    isSearchActive ? searchHighlightedEntityIds.has(entity.id) : 
                    legendFilteredLevel ? legendHighlightedEntityIds.has(entity.id) :
                    highlightedEntityIds.has(entity.id)
                  }
                  isBlurred={Boolean(
                    (isSearchActive && !searchHighlightedEntityIds.has(entity.id)) ||
                    (selectedRelationshipId && !highlightedEntityIds.has(entity.id)) ||
                    (legendFilteredLevel && legendBlurredEntityIds.has(entity.id))
                  )}
                  onSelect={handleEntitySelect}
                  onDoubleClick={handleEntityDoubleClick}
                  onHeaderClick={handleHeaderClick}
                  onAttributeClick={handleAttributeClick}
                  onExpand={handleEntityExpand}
                  onCardBodyClick={handleEntityCardClick}
  

                />
              </motion.div>
            );
          })}
        </AnimatePresence>

        {/* SVG container for relationship lines */}
        <svg 
          className="absolute inset-0 pointer-events-none" 
          style={{ 
            zIndex: 50,
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%'
          }}
        >
          <defs>
            <marker
              id="relationship-arrowhead"
              markerWidth="6"
              markerHeight="4"
              refX="5"
              refY="2"
              orient="auto"
            >
              <polygon
                points="0 0, 6 2, 0 4"
                fill="#3b82f6"
              />
            </marker>
          </defs>
          

          

          
          {validRelationships?.map((relationship) => {
            const sourcePosition = getEntityEdgePosition(relationship.sourceEntity, true);
            const targetPosition = getEntityEdgePosition(relationship.targetEntity, false);
            
            if (!sourcePosition || !targetPosition) {
              return null;
            }
            
            // Determine if this relationship should be highlighted or blurred
            const isHighlighted = highlightedRelationshipIds.has(relationship.id);
            const isBlurred = (selectedRelationshipId && !highlightedRelationshipIds.has(relationship.id)) ||
                             (isSearchActive && !searchHighlightedEntityIds.has(relationship.sourceEntity) && !searchHighlightedEntityIds.has(relationship.targetEntity));
            
            return (
              <line
                key={relationship.id}
                x1={sourcePosition.x}
                y1={sourcePosition.y}
                x2={targetPosition.x}
                y2={targetPosition.y}
                stroke="#3b82f6"
                strokeWidth={isHighlighted ? "2.5" : "1.5"}
                fill="none"
                markerEnd="url(#relationship-arrowhead)"
                opacity={isHighlighted ? "1.0" : isBlurred ? "0.3" : "0.6"}
                style={{ 
                  pointerEvents: 'auto',
                  cursor: 'pointer'
                }}
                onClick={() => handleRelationshipClick(relationship)}
              />
            );
          })}
        </svg>

        {/* Legend */}
        <div className="absolute bottom-4 right-4 bg-white rounded-lg shadow-lg p-4 border" style={{ zIndex: 500 }}>
          <h3 className="text-sm font-semibold mb-2">Legend</h3>
          <div className="space-y-1 text-xs">
            {[
              { level: LevelType.STRATEGIC, label: 'Strategic', color: '#3b82f6' },
              { level: LevelType.TACTICAL, label: 'Tactical', color: '#8b5cf6' },
              { level: LevelType.OPERATIONAL, label: 'Operational', color: '#059669' },
              { level: LevelType.CROSS_CUTTING, label: 'Cross-cutting', color: '#ea580c' }
            ].map(({ level, label, color }) => (
              <div 
                key={level}
                className={`flex items-center space-x-2 cursor-pointer hover:bg-gray-100 p-1 rounded transition-colors ${
                  legendFilteredLevel === level ? 'bg-blue-50 border border-blue-200' : ''
                }`}
                onClick={() => handleLegendClick(level)}
              >
                <div className="w-3 h-3 rounded" style={{ backgroundColor: color }}></div>
                <span className={legendFilteredLevel === level ? 'font-medium text-blue-700' : ''}>
                  {label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Statistics */}
        <div className="absolute bottom-4 left-4 bg-white rounded-lg shadow-lg p-4 border" style={{ zIndex: 500 }}>
          <h3 className="text-sm font-semibold mb-2">Statistics</h3>
          <div className="space-y-1 text-xs">
            <div>Total Entities: {entities?.length || 0}</div>
            {searchQuery && searchQuery.trim() && (
              <div>Matching Entities: {entities?.filter(entity => isEntityMatched(entity)).length || 0}</div>
            )}
            {isSearchActive && (
              <div className="text-blue-600 font-medium">Search Matches: {searchMatchCount}</div>
            )}
            <div>Total Attributes: {entities?.reduce((sum, entity) => sum + (entity.attributes?.length || 0), 0) || 0}</div>
            <div>Total Relationships: {validRelationships?.length || 0}</div>
            <div>Expanded Entities: {expandedEntitiesState?.size || 0}</div>
          </div>
        </div>



        {/* Position Shift Status */}
        {isAdjusting && (
          <div className="absolute top-4 left-1/2 transform -translate-x-1/2 bg-blue-600 text-white rounded-lg shadow-lg px-4 py-2 border">
            <div className="flex items-center space-x-2">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              <span className="text-sm font-medium">Shifting positions...</span>
            </div>
          </div>
        )}


      </div>
    </div>
  );
}; 