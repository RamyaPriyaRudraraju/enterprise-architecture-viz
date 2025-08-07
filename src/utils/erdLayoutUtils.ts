import * as d3 from 'd3';
import { EntityNode, DomainType, LayerType, Position } from '@/types';
import { DatabaseEntityData } from './databaseEntityConverter';
import { DatabaseRelationshipData } from './databaseRelationshipConverter';

// Grid configuration
export const GRID_SIZE = 50;
export const CARD_WIDTH = 280;
export const CARD_HEIGHT = 120;
export const EXPANDED_CARD_HEIGHT = 376;
export const GRID_SPACING = 50;
export const MARGIN = 40;

// Snap position to grid
export const snapToGrid = (x: number, y: number): Position => {
  const snappedX = Math.round(x / GRID_SIZE) * GRID_SIZE;
  const snappedY = Math.round(y / GRID_SIZE) * GRID_SIZE;
  return { x: snappedX, y: snappedY };
};

// Check if two rectangles overlap
export const isOverlapping = (
  rect1: { x: number; y: number; width: number; height: number },
  rect2: { x: number; y: number; width: number; height: number }
): boolean => {
  return !(
    rect1.x + rect1.width <= rect2.x ||
    rect2.x + rect2.width <= rect1.x ||
    rect1.y + rect1.height <= rect2.y ||
    rect2.y + rect2.height <= rect1.y
  );
};

// Get entity bounds
export const getEntityBounds = (
  entity: EntityNode,
  position: Position,
  isExpanded: boolean = false
): { x: number; y: number; width: number; height: number } => {
  const height = isExpanded ? EXPANDED_CARD_HEIGHT : CARD_HEIGHT;
  return {
    x: position.x,
    y: position.y,
    width: CARD_WIDTH,
    height: height
  };
};

// Check collision with other entities
export const checkCollision = (
  entityId: string,
  newPosition: Position,
  entities: EntityNode[],
  entityPositions: Map<string, Position>,
  expandedEntities: Set<string>
): boolean => {
  const entity = entities.find(e => e.id === entityId);
  if (!entity) return false;

  const newBounds = getEntityBounds(
    entity,
    newPosition,
    expandedEntities.has(entityId)
  );

  // Add a small buffer for collision detection
  const buffer = 5;
  const bufferedBounds = {
    x: newBounds.x - buffer,
    y: newBounds.y - buffer,
    width: newBounds.width + buffer * 2,
    height: newBounds.height + buffer * 2
  };

  for (const otherEntity of entities) {
    if (otherEntity.id === entityId) continue;

    const otherPosition = entityPositions.get(otherEntity.id);
    if (!otherPosition) continue;

    const otherBounds = getEntityBounds(
      otherEntity,
      otherPosition,
      expandedEntities.has(otherEntity.id)
    );

    if (isOverlapping(bufferedBounds, otherBounds)) {
      console.log(`💥 Collision detected: ${entityId} with ${otherEntity.id}`);
      return true;
    }
  }

  return false;
};

// Find nearest available grid position
export const findNearestAvailablePosition = (
  entityId: string,
  targetPosition: Position,
  entities: EntityNode[],
  entityPositions: Map<string, Position>,
  expandedEntities: Set<string>
): Position => {
  console.log('🔍 Finding nearest available position for entity:', entityId);
  console.log('Target position:', targetPosition);
  
  const snappedPosition = snapToGrid(targetPosition.x, targetPosition.y);
  console.log('Snapped position:', snappedPosition);
  
  // If no collision, use snapped position
  if (!checkCollision(entityId, snappedPosition, entities, entityPositions, expandedEntities)) {
    console.log('✅ No collision at snapped position, using it');
    return snappedPosition;
  }

  console.log('⚠️ Collision detected, searching for available position...');

  // Search for nearest available position with expanded search pattern
  const searchRadius = 8; // Increased search radius
  const directions = [
    // Primary directions
    { dx: 0, dy: -1 }, // Up
    { dx: 1, dy: 0 },  // Right
    { dx: 0, dy: 1 },  // Down
    { dx: -1, dy: 0 }, // Left
    // Diagonal directions
    { dx: 1, dy: -1 }, // Up-Right
    { dx: 1, dy: 1 },  // Down-Right
    { dx: -1, dy: 1 }, // Down-Left
    { dx: -1, dy: -1 }, // Up-Left
    // Extended directions for better coverage
    { dx: 2, dy: 0 },  // Far Right
    { dx: -2, dy: 0 }, // Far Left
    { dx: 0, dy: 2 },  // Far Down
    { dx: 0, dy: -2 }, // Far Up
  ];

  for (let radius = 1; radius <= searchRadius; radius++) {
    console.log(`🔍 Searching radius ${radius}...`);
    
    for (const direction of directions) {
      const testPosition = {
        x: snappedPosition.x + direction.dx * GRID_SIZE * radius,
        y: snappedPosition.y + direction.dy * GRID_SIZE * radius
      };

      if (!checkCollision(entityId, testPosition, entities, entityPositions, expandedEntities)) {
        console.log('✅ Found available position at:', testPosition);
        return testPosition;
      }
    }
  }

  console.log('⚠️ No available position found, using original snapped position');
  // If no position found, return original snapped position
  return snappedPosition;
};

// Auto-adjust other entities when one is moved
export const autoAdjustEntities = (
  movedEntityId: string,
  newPosition: Position,
  entities: EntityNode[],
  entityPositions: Map<string, Position>,
  expandedEntities: Set<string>
): Map<string, Position> => {
  console.log('🔄 Starting auto-adjustment for entity:', movedEntityId);
  console.log('New position:', newPosition);
  
  const newPositions = new Map(entityPositions);
  newPositions.set(movedEntityId, newPosition);

  // Find the moved entity
  const movedEntity = entities.find(e => e.id === movedEntityId);
  if (!movedEntity) {
    console.log('❌ Moved entity not found');
    return newPositions;
  }

  const movedBounds = getEntityBounds(
    movedEntity,
    newPosition,
    expandedEntities.has(movedEntityId)
  );

  console.log('📐 Moved entity bounds:', movedBounds);

  // Track entities that need adjustment
  const entitiesToAdjust: Array<{
    entity: EntityNode;
    currentPosition: Position;
    entityBounds: { x: number; y: number; width: number; height: number };
  }> = [];

  // First pass: identify all entities that need adjustment
  for (const entity of entities) {
    if (entity.id === movedEntityId) continue;

    const currentPosition = newPositions.get(entity.id);
    if (!currentPosition) continue;

    const entityBounds = getEntityBounds(
      entity,
      currentPosition,
      expandedEntities.has(entity.id)
    );

    if (isOverlapping(movedBounds, entityBounds)) {
      console.log('💥 Collision detected with entity:', entity.id);
      entitiesToAdjust.push({
        entity,
        currentPosition,
        entityBounds
      });
    }
  }

  console.log('📊 Entities to adjust:', entitiesToAdjust.length);

  // Second pass: adjust each colliding entity
  for (const { entity, currentPosition, entityBounds } of entitiesToAdjust) {
    console.log('🔄 Adjusting entity:', entity.id);
    
    // Calculate the optimal push direction
    const pushDirection = calculatePushDirection(movedBounds, entityBounds);
    console.log('📏 Push direction:', pushDirection);

    // Calculate new position with push
    const pushedPosition = {
      x: currentPosition.x + pushDirection.x,
      y: currentPosition.y + pushDirection.y
    };

    // Find the best available position
    const adjustedPosition = findNearestAvailablePosition(
      entity.id,
      pushedPosition,
      entities,
      newPositions,
      expandedEntities
    );

    console.log('📍 Original position:', currentPosition);
    console.log('📍 Pushed position:', pushedPosition);
    console.log('📍 Final adjusted position:', adjustedPosition);

    // Update the position
    newPositions.set(entity.id, adjustedPosition);
  }

  console.log('✅ Auto-adjustment complete');
  return newPositions;
};

// Calculate optimal push direction for entity adjustment
const calculatePushDirection = (
  movedBounds: { x: number; y: number; width: number; height: number },
  entityBounds: { x: number; y: number; width: number; height: number }
): { x: number; y: number } => {
  // Calculate centers
  const movedCenterX = movedBounds.x + movedBounds.width / 2;
  const movedCenterY = movedBounds.y + movedBounds.height / 2;
  const entityCenterX = entityBounds.x + entityBounds.width / 2;
  const entityCenterY = entityBounds.y + entityBounds.height / 2;

  // Calculate distances
  const deltaX = entityCenterX - movedCenterX;
  const deltaY = entityCenterY - movedCenterY;

  // Determine primary push direction
  let pushX = 0;
  let pushY = 0;

  if (Math.abs(deltaX) > Math.abs(deltaY)) {
    // Horizontal push
    pushX = deltaX > 0 ? GRID_SIZE : -GRID_SIZE;
    // Add slight vertical adjustment if needed
    if (Math.abs(deltaY) > 10) {
      pushY = deltaY > 0 ? GRID_SIZE / 2 : -GRID_SIZE / 2;
    }
  } else {
    // Vertical push
    pushY = deltaY > 0 ? GRID_SIZE : -GRID_SIZE;
    // Add slight horizontal adjustment if needed
    if (Math.abs(deltaX) > 10) {
      pushX = deltaX > 0 ? GRID_SIZE / 2 : -GRID_SIZE / 2;
    }
  }

  return { x: pushX, y: pushY };
};

// Calculate default grid layout
export const calculateDefaultGridLayout = (
  entities: EntityNode[],
  expandedEntities: Set<string> = new Set()
): Map<string, Position> => {
  const positions = new Map<string, Position>();
  
  if (entities.length === 0) return positions;

  // Calculate optimal grid dimensions
  let cols: number;
  let rows: number;
  
  if (entities.length <= 4) {
    cols = 2;
    rows = Math.ceil(entities.length / 2);
  } else if (entities.length <= 9) {
    cols = 3;
    rows = Math.ceil(entities.length / 3);
  } else if (entities.length <= 16) {
    cols = 4;
    rows = Math.ceil(entities.length / 4);
  } else {
    cols = Math.ceil(Math.sqrt(entities.length));
    rows = Math.ceil(entities.length / cols);
  }
  
  // Position each entity
  entities.forEach((entity, index) => {
    const row = Math.floor(index / cols);
    const col = index % cols;
    
    const x = MARGIN + col * (CARD_WIDTH + GRID_SPACING);
    const y = MARGIN + row * (CARD_HEIGHT + GRID_SPACING);
    
    positions.set(entity.id, { x, y });
  });
  
  return positions;
};

// Validate position is within canvas bounds
export const isValidPosition = (position: Position, canvasWidth: number, canvasHeight: number): boolean => {
  return (
    position.x >= 0 &&
    position.y >= 0 &&
    position.x + CARD_WIDTH <= canvasWidth &&
    position.y + CARD_HEIGHT <= canvasHeight
  );
};

// Layout configuration interfaces
export interface LayoutConfig {
  mode: 'SCHEMA' | 'DOMAIN' | 'DEPENDENCY' | 'CIRCULAR' | 'HIERARCHICAL';
  width: number;
  height: number;
  padding: number;
  animationDuration: number;
  forceSimulationConfig: ForceSimulationConfig;
  groupingConfig: GroupingConfig;
}

export interface ForceSimulationConfig {
  charge: number;
  linkDistance: number;
  linkStrength: number;
  collisionRadius: number;
  alpha: number;
  alphaDecay: number;
  velocityDecay: number;
}

export interface GroupingConfig {
  groupSpacing: number;
  entitySpacing: number;
  hierarchicalLevels: number;
  circularRadius: number;
  centerEntity?: string;
}

export interface LayoutResult {
  entities: PositionedEntity[];
  relationships: PositionedRelationship[];
  bounds: Bounds;
  animationData: AnimationData;
}

export interface PositionedEntity {
  id: string;
  position: { x: number; y: number };
  group: string;
  level: number;
  originalData: EntityNode;
}

export interface PositionedRelationship {
  id: string;
  sourcePosition: { x: number; y: number };
  targetPosition: { x: number; y: number };
  originalData: DatabaseRelationshipData;
}

export interface Bounds {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
  width: number;
  height: number;
}

export interface AnimationData {
  duration: number;
  easing: string;
  keyframes: AnimationKeyframe[];
}

export interface AnimationKeyframe {
  time: number;
  positions: Map<string, { x: number; y: number }>;
}

// Default layout configurations
export const DEFAULT_LAYOUT_CONFIG: LayoutConfig = {
  mode: 'DEPENDENCY',
  width: 2000,
  height: 1500,
  padding: 100,
  animationDuration: 1000,
  forceSimulationConfig: {
    charge: -300,
    linkDistance: 200,
    linkStrength: 0.5,
    collisionRadius: 100,
    alpha: 0.3,
    alphaDecay: 0.02,
    velocityDecay: 0.4
  },
  groupingConfig: {
    groupSpacing: 300,
    entitySpacing: 150,
    hierarchicalLevels: 5,
    circularRadius: 400,
    centerEntity: undefined
  }
};

// Schema-based layout configurations
export const SCHEMA_LAYOUT_CONFIG: LayoutConfig = {
  ...DEFAULT_LAYOUT_CONFIG,
  mode: 'SCHEMA',
  forceSimulationConfig: {
    ...DEFAULT_LAYOUT_CONFIG.forceSimulationConfig,
    charge: -400,
    linkDistance: 250
  }
};

// Domain-based layout configurations
export const DOMAIN_LAYOUT_CONFIG: LayoutConfig = {
  ...DEFAULT_LAYOUT_CONFIG,
  mode: 'DOMAIN',
  forceSimulationConfig: {
    ...DEFAULT_LAYOUT_CONFIG.forceSimulationConfig,
    charge: -350,
    linkDistance: 220
  }
};

// Dependency-based layout configurations
export const DEPENDENCY_LAYOUT_CONFIG: LayoutConfig = {
  ...DEFAULT_LAYOUT_CONFIG,
  mode: 'DEPENDENCY',
  forceSimulationConfig: {
    ...DEFAULT_LAYOUT_CONFIG.forceSimulationConfig,
    charge: -300,
    linkDistance: 200
  }
};

// Circular layout configurations
export const CIRCULAR_LAYOUT_CONFIG: LayoutConfig = {
  ...DEFAULT_LAYOUT_CONFIG,
  mode: 'CIRCULAR',
  forceSimulationConfig: {
    ...DEFAULT_LAYOUT_CONFIG.forceSimulationConfig,
    charge: -200,
    linkDistance: 150
  }
};

// Hierarchical layout configurations
export const HIERARCHICAL_LAYOUT_CONFIG: LayoutConfig = {
  ...DEFAULT_LAYOUT_CONFIG,
  mode: 'HIERARCHICAL',
  forceSimulationConfig: {
    ...DEFAULT_LAYOUT_CONFIG.forceSimulationConfig,
    charge: -250,
    linkDistance: 180
  }
};

export class ERDLayoutEngine {
  private config: LayoutConfig;
  private entities: EntityNode[];
  private relationships: DatabaseRelationshipData[];
  private simulation: d3.Simulation<d3.SimulationNodeDatum, undefined> | null = null;

  constructor(
    entities: EntityNode[],
    relationships: DatabaseRelationshipData[],
    config: LayoutConfig = DEFAULT_LAYOUT_CONFIG
  ) {
    this.entities = entities;
    this.relationships = relationships;
    this.config = config;
  }

  /**
   * Generate layout based on selected mode
   */
  public generateLayout(): LayoutResult {
    switch (this.config.mode) {
      case 'SCHEMA':
        return this.generateSchemaLayout();
      case 'DOMAIN':
        return this.generateDomainLayout();
      case 'DEPENDENCY':
        return this.generateDependencyLayout();
      case 'CIRCULAR':
        return this.generateCircularLayout();
      case 'HIERARCHICAL':
        return this.generateHierarchicalLayout();
      default:
        return this.generateDependencyLayout();
    }
  }

  /**
   * Schema-based layout - group entities by database schema
   */
  private generateSchemaLayout(): LayoutResult {
    const groups = this.groupEntitiesBySchema();
    const positionedEntities: PositionedEntity[] = [];
    const positionedRelationships: PositionedRelationship[] = [];
    
    let currentX = this.config.padding;
    let maxHeight = 0;

    // Position entities by schema groups
    Object.entries(groups).forEach(([schema, entities]) => {
      const groupWidth = this.calculateGroupWidth(entities);
      const groupHeight = this.calculateGroupHeight(entities);
      
      // Position entities within the group
      const entityPositions = this.positionEntitiesInGroup(
        entities,
        currentX,
        this.config.padding,
        groupWidth,
        groupHeight
      );

      positionedEntities.push(...entityPositions);
      maxHeight = Math.max(maxHeight, groupHeight);
      currentX += groupWidth + this.config.groupingConfig.groupSpacing;
    });

    // Position relationships
    positionedRelationships.push(...this.positionRelationships(positionedEntities));

    return {
      entities: positionedEntities,
      relationships: positionedRelationships,
      bounds: this.calculateBounds(positionedEntities),
      animationData: this.generateAnimationData(positionedEntities)
    };
  }

  /**
   * Domain-based layout - group entities by business domain
   */
  private generateDomainLayout(): LayoutResult {
    const groups = this.groupEntitiesByDomain();
    const positionedEntities: PositionedEntity[] = [];
    const positionedRelationships: PositionedRelationship[] = [];
    
    let currentX = this.config.padding;
    let maxHeight = 0;

    // Position entities by domain groups
    Object.entries(groups).forEach(([domain, entities]) => {
      const groupWidth = this.calculateGroupWidth(entities);
      const groupHeight = this.calculateGroupHeight(entities);
      
      // Position entities within the group
      const entityPositions = this.positionEntitiesInGroup(
        entities,
        currentX,
        this.config.padding,
        groupWidth,
        groupHeight
      );

      positionedEntities.push(...entityPositions);
      maxHeight = Math.max(maxHeight, groupHeight);
      currentX += groupWidth + this.config.groupingConfig.groupSpacing;
    });

    // Position relationships
    positionedRelationships.push(...this.positionRelationships(positionedEntities));

    return {
      entities: positionedEntities,
      relationships: positionedRelationships,
      bounds: this.calculateBounds(positionedEntities),
      animationData: this.generateAnimationData(positionedEntities)
    };
  }

  /**
   * Dependency-based layout using force simulation
   */
  private generateDependencyLayout(): LayoutResult {
    const nodes = this.createForceNodes();
    const links = this.createForceLinks();
    
    // Create D3 force simulation
    this.simulation = d3.forceSimulation(nodes)
      .force('link', d3.forceLink(links).id((d: any) => d.id))
      .force('charge', d3.forceManyBody().strength(this.config.forceSimulationConfig.charge))
      .force('center', d3.forceCenter(this.config.width / 2, this.config.height / 2))
      .force('collision', d3.forceCollide().radius(this.config.forceSimulationConfig.collisionRadius));

    // Run simulation
    this.simulation.alpha(this.config.forceSimulationConfig.alpha);
    this.simulation.alphaDecay(this.config.forceSimulationConfig.alphaDecay);
    this.simulation.velocityDecay(this.config.forceSimulationConfig.velocityDecay);

    // Convert simulation results to positioned entities
    const positionedEntities: PositionedEntity[] = nodes.map(node => ({
      id: node.id,
      position: { x: node.x!, y: node.y! },
      group: node.group || 'default',
      level: node.level || 0,
      originalData: node.originalData
    }));

    const positionedRelationships: PositionedRelationship[] = links.map(link => ({
      id: link.id,
      sourcePosition: { x: link.source.x!, y: link.source.y! },
      targetPosition: { x: link.target.x!, y: link.target.y! },
      originalData: link.originalData
    }));

    return {
      entities: positionedEntities,
      relationships: positionedRelationships,
      bounds: this.calculateBounds(positionedEntities),
      animationData: this.generateAnimationData(positionedEntities)
    };
  }

  /**
   * Circular layout with central entity
   */
  private generateCircularLayout(): LayoutResult {
    const centerEntity = this.findCenterEntity();
    const relatedEntities = this.findRelatedEntities(centerEntity);
    const positionedEntities: PositionedEntity[] = [];
    const positionedRelationships: PositionedRelationship[] = [];

    // Position center entity
    const centerX = this.config.width / 2;
    const centerY = this.config.height / 2;
    
    positionedEntities.push({
      id: centerEntity.id,
      position: { x: centerX, y: centerY },
      group: 'center',
      level: 0,
      originalData: centerEntity
    });

    // Position related entities in a circle around center
    const radius = this.config.groupingConfig.circularRadius;
    const angleStep = (2 * Math.PI) / relatedEntities.length;
    
    relatedEntities.forEach((entity, index) => {
      const angle = index * angleStep;
      const x = centerX + radius * Math.cos(angle);
      const y = centerY + radius * Math.sin(angle);
      
      positionedEntities.push({
        id: entity.id,
        position: { x, y },
        group: 'related',
        level: 1,
        originalData: entity
      });
    });

    // Position remaining entities in outer ring
    const remainingEntities = this.entities.filter(e => 
      e.id !== centerEntity.id && !relatedEntities.find(re => re.id === e.id)
    );
    
    const outerRadius = radius + 200;
    const outerAngleStep = (2 * Math.PI) / remainingEntities.length;
    
    remainingEntities.forEach((entity, index) => {
      const angle = index * outerAngleStep;
      const x = centerX + outerRadius * Math.cos(angle);
      const y = centerY + outerRadius * Math.sin(angle);
      
      positionedEntities.push({
        id: entity.id,
        position: { x, y },
        group: 'outer',
        level: 2,
        originalData: entity
      });
    });

    // Position relationships
    positionedRelationships.push(...this.positionRelationships(positionedEntities));

    return {
      entities: positionedEntities,
      relationships: positionedRelationships,
      bounds: this.calculateBounds(positionedEntities),
      animationData: this.generateAnimationData(positionedEntities)
    };
  }

  /**
   * Hierarchical layout with parent-child relationships
   */
  private generateHierarchicalLayout(): LayoutResult {
    const hierarchy = this.buildEntityHierarchy();
    const positionedEntities: PositionedEntity[] = [];
    const positionedRelationships: PositionedRelationship[] = [];
    
    const levelHeight = (this.config.height - 2 * this.config.padding) / this.config.groupingConfig.hierarchicalLevels;
    let currentY = this.config.padding;

    // Position entities by hierarchy level
    hierarchy.forEach((levelEntities, levelIndex) => {
      const levelWidth = this.config.width - 2 * this.config.padding;
      const entityWidth = levelWidth / levelEntities.length;
      
      levelEntities.forEach((entity, entityIndex) => {
        const x = this.config.padding + entityIndex * entityWidth + entityWidth / 2;
        const y = currentY + levelHeight / 2;
        
        positionedEntities.push({
          id: entity.id,
          position: { x, y },
          group: `level-${levelIndex}`,
          level: levelIndex,
          originalData: entity
        });
      });
      
      currentY += levelHeight;
    });

    // Position relationships
    positionedRelationships.push(...this.positionRelationships(positionedEntities));

    return {
      entities: positionedEntities,
      relationships: positionedRelationships,
      bounds: this.calculateBounds(positionedEntities),
      animationData: this.generateAnimationData(positionedEntities)
    };
  }

  /**
   * Group entities by database schema
   */
  private groupEntitiesBySchema(): Record<string, EntityNode[]> {
    const groups: Record<string, EntityNode[]> = {};
    
    this.entities.forEach(entity => {
      const schema = this.extractSchemaFromEntity(entity);
      if (!groups[schema]) {
        groups[schema] = [];
      }
      groups[schema].push(entity);
    });
    
    return groups;
  }

  /**
   * Group entities by business domain
   */
  private groupEntitiesByDomain(): Record<string, EntityNode[]> {
    const groups: Record<string, EntityNode[]> = {};
    
    this.entities.forEach(entity => {
      const domain = entity.domain || 'Unknown';
      if (!groups[domain]) {
        groups[domain] = [];
      }
      groups[domain].push(entity);
    });
    
    return groups;
  }

  /**
   * Extract schema name from entity
   */
  private extractSchemaFromEntity(entity: EntityNode): string {
    // Try to extract schema from entity name or metadata
    if (entity.metadata && (entity.metadata as any).properties?.schema) {
      return (entity.metadata as any).properties.schema;
    }
    
    // Fallback to domain-based schema
    return entity.domain || 'default';
  }

  /**
   * Calculate group width based on entities
   */
  private calculateGroupWidth(entities: EntityNode[]): number {
    const entityWidth = 350; // Approximate entity width
    const spacing = this.config.groupingConfig.entitySpacing;
    return entities.length * entityWidth + (entities.length - 1) * spacing;
  }

  /**
   * Calculate group height based on entities
   */
  private calculateGroupHeight(entities: EntityNode[]): number {
    const entityHeight = 280; // Approximate entity height
    return entityHeight;
  }

  /**
   * Position entities within a group
   */
  private positionEntitiesInGroup(
    entities: EntityNode[],
    startX: number,
    startY: number,
    groupWidth: number,
    groupHeight: number
  ): PositionedEntity[] {
    const positionedEntities: PositionedEntity[] = [];
    const entityWidth = 350;
    const entityHeight = 280;
    const spacing = this.config.groupingConfig.entitySpacing;
    
    entities.forEach((entity, index) => {
      const x = startX + index * (entityWidth + spacing);
      const y = startY + (groupHeight - entityHeight) / 2;
      
      positionedEntities.push({
        id: entity.id,
        position: { x, y },
        group: 'group',
        level: 0,
        originalData: entity
      });
    });
    
    return positionedEntities;
  }

  /**
   * Create force simulation nodes
   */
  private createForceNodes(): any[] {
    return this.entities.map(entity => ({
      id: entity.id,
      group: entity.domain || 'default',
      level: this.calculateEntityLevel(entity),
      originalData: entity,
      x: entity.position?.x || Math.random() * this.config.width,
      y: entity.position?.y || Math.random() * this.config.height
    }));
  }

  /**
   * Create force simulation links
   */
  private createForceLinks(): any[] {
    return this.relationships.map(relationship => ({
      id: relationship.id,
      source: relationship.sourceId,
      target: relationship.targetId,
      strength: this.calculateRelationshipStrength(relationship),
      originalData: relationship
    }));
  }

  /**
   * Calculate entity hierarchy level
   */
  private calculateEntityLevel(entity: EntityNode): number {
    // Calculate level based on foreign key dependencies
    const hasIncomingFK = this.relationships.some(rel => 
      rel.targetId === entity.id && rel.isIdentifying
    );
    
    const hasOutgoingFK = this.relationships.some(rel => 
      rel.sourceId === entity.id && rel.isIdentifying
    );
    
    if (!hasIncomingFK && hasOutgoingFK) return 0; // Root entity
    if (hasIncomingFK && !hasOutgoingFK) return 2; // Leaf entity
    return 1; // Intermediate entity
  }

  /**
   * Calculate relationship strength for force simulation
   */
  private calculateRelationshipStrength(relationship: DatabaseRelationshipData): number {
    let strength = 0.5;
    
    if (relationship.isIdentifying) strength += 0.3;
    if (relationship.isWeakRelationship) strength -= 0.2;
    if (relationship.relationshipType === 'MANY_TO_MANY') strength -= 0.1;
    
    return Math.max(0.1, Math.min(1.0, strength));
  }

  /**
   * Find center entity for circular layout
   */
  private findCenterEntity(): EntityNode {
    // Find entity with most relationships
    const entityRelationshipCounts = new Map<string, number>();
    
    this.relationships.forEach(relationship => {
      entityRelationshipCounts.set(
        relationship.sourceId,
        (entityRelationshipCounts.get(relationship.sourceId) || 0) + 1
      );
      entityRelationshipCounts.set(
        relationship.targetId,
        (entityRelationshipCounts.get(relationship.targetId) || 0) + 1
      );
    });
    
    let maxRelationships = 0;
    let centerEntity = this.entities[0];
    
    this.entities.forEach(entity => {
      const count = entityRelationshipCounts.get(entity.id) || 0;
      if (count > maxRelationships) {
        maxRelationships = count;
        centerEntity = entity;
      }
    });
    
    return centerEntity;
  }

  /**
   * Find entities related to center entity
   */
  private findRelatedEntities(centerEntity: EntityNode): EntityNode[] {
    const relatedIds = new Set<string>();
    
    this.relationships.forEach(relationship => {
      if (relationship.sourceId === centerEntity.id) {
        relatedIds.add(relationship.targetId);
      }
      if (relationship.targetId === centerEntity.id) {
        relatedIds.add(relationship.sourceId);
      }
    });
    
    return this.entities.filter(entity => relatedIds.has(entity.id));
  }

  /**
   * Build entity hierarchy for hierarchical layout
   */
  private buildEntityHierarchy(): EntityNode[][] {
    const levels: EntityNode[][] = [];
    const processed = new Set<string>();
    
    // Find root entities (no incoming foreign keys)
    const rootEntities = this.entities.filter(entity => {
      const hasIncomingFK = this.relationships.some(rel => 
        rel.targetId === entity.id && rel.isIdentifying
      );
      return !hasIncomingFK;
    });
    
    levels.push(rootEntities);
    rootEntities.forEach(entity => processed.add(entity.id));
    
    // Build subsequent levels
    for (let level = 1; level < this.config.groupingConfig.hierarchicalLevels; level++) {
      const levelEntities: EntityNode[] = [];
      
      this.entities.forEach(entity => {
        if (processed.has(entity.id)) return;
        
        // Check if entity has relationships to processed entities
        const hasRelationshipToProcessed = this.relationships.some(rel => 
          (rel.sourceId === entity.id && processed.has(rel.targetId)) ||
          (rel.targetId === entity.id && processed.has(rel.sourceId))
        );
        
        if (hasRelationshipToProcessed) {
          levelEntities.push(entity);
          processed.add(entity.id);
        }
      });
      
      if (levelEntities.length === 0) break;
      levels.push(levelEntities);
    }
    
    // Add remaining entities to last level
    const remainingEntities = this.entities.filter(entity => !processed.has(entity.id));
    if (remainingEntities.length > 0) {
      levels.push(remainingEntities);
    }
    
    return levels;
  }

  /**
   * Position relationships between entities
   */
  private positionRelationships(positionedEntities: PositionedEntity[]): PositionedRelationship[] {
    const entityMap = new Map<string, PositionedEntity>();
    positionedEntities.forEach(entity => entityMap.set(entity.id, entity));
    
    return this.relationships.map(relationship => {
      const sourceEntity = entityMap.get(relationship.sourceId);
      const targetEntity = entityMap.get(relationship.targetId);
      
      if (!sourceEntity || !targetEntity) {
        return {
          id: relationship.id,
          sourcePosition: { x: 0, y: 0 },
          targetPosition: { x: 0, y: 0 },
          originalData: relationship
        };
      }
      
      return {
        id: relationship.id,
        sourcePosition: sourceEntity.position,
        targetPosition: targetEntity.position,
        originalData: relationship
      };
    });
  }

  /**
   * Calculate bounds of positioned entities
   */
  private calculateBounds(positionedEntities: PositionedEntity[]): Bounds {
    if (positionedEntities.length === 0) {
      return { minX: 0, minY: 0, maxX: 0, maxY: 0, width: 0, height: 0 };
    }
    
    const xs = positionedEntities.map(e => e.position.x);
    const ys = positionedEntities.map(e => e.position.y);
    
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);
    
    return {
      minX,
      minY,
      maxX,
      maxY,
      width: maxX - minX,
      height: maxY - minY
    };
  }

  /**
   * Generate animation data for smooth transitions
   */
  private generateAnimationData(positionedEntities: PositionedEntity[]): AnimationData {
    return {
      duration: this.config.animationDuration,
      easing: 'easeInOutCubic',
      keyframes: [
        {
          time: 0,
          positions: new Map()
        },
        {
          time: 1,
          positions: new Map(positionedEntities.map(entity => [
            entity.id,
            entity.position
          ]))
        }
      ]
    };
  }

  /**
   * Stop force simulation
   */
  public stopSimulation(): void {
    if (this.simulation) {
      this.simulation.stop();
      this.simulation = null;
    }
  }

  /**
   * Update layout configuration
   */
  public updateConfig(config: Partial<LayoutConfig>): void {
    this.config = { ...this.config, ...config };
  }

  /**
   * Export layout configuration
   */
  public exportConfig(): LayoutConfig {
    return { ...this.config };
  }

  /**
   * Import layout configuration
   */
  public importConfig(config: LayoutConfig): void {
    this.config = config;
  }
}

// Utility functions for zoom-to-fit
export const calculateZoomToFit = (
  bounds: Bounds,
  containerWidth: number,
  containerHeight: number,
  padding: number = 50
): { scale: number; centerX: number; centerY: number } => {
  const scaleX = (containerWidth - 2 * padding) / bounds.width;
  const scaleY = (containerHeight - 2 * padding) / bounds.height;
  const scale = Math.min(scaleX, scaleY, 1.0); // Don't zoom in beyond 100%
  
  const centerX = containerWidth / 2 - (bounds.minX + bounds.width / 2) * scale;
  const centerY = containerHeight / 2 - (bounds.minY + bounds.height / 2) * scale;
  
  return { scale, centerX, centerY };
};

// Virtualization support for large schemas
export const createVirtualizedLayout = (
  entities: EntityNode[],
  relationships: DatabaseRelationshipData[],
  config: LayoutConfig,
  viewport: { width: number; height: number },
  visibleRange: { start: number; end: number }
): LayoutResult => {
  const visibleEntities = entities.slice(visibleRange.start, visibleRange.end);
  const visibleRelationships = relationships.filter(rel => 
    visibleEntities.some(e => e.id === rel.sourceId || e.id === rel.targetId)
  );
  
  const layoutEngine = new ERDLayoutEngine(visibleEntities, visibleRelationships, config);
  return layoutEngine.generateLayout();
};

// Predefined layout configurations
export const LAYOUT_PRESETS = {
  SCHEMA: SCHEMA_LAYOUT_CONFIG,
  DOMAIN: DOMAIN_LAYOUT_CONFIG,
  DEPENDENCY: DEPENDENCY_LAYOUT_CONFIG,
  CIRCULAR: CIRCULAR_LAYOUT_CONFIG,
  HIERARCHICAL: HIERARCHICAL_LAYOUT_CONFIG
};

export default ERDLayoutEngine; 

// Grid-based cascade system
export interface GridPosition {
  row: number;
  col: number;
}

export interface CascadeMovement {
  entityId: string;
  fromPosition: Position;
  toPosition: Position;
  fromGrid: GridPosition;
  toGrid: GridPosition;
  delay: number;
}

export interface CascadeChain {
  movements: CascadeMovement[];
  totalDuration: number;
}

// Convert pixel coordinates to grid coordinates
export const calculateGridPosition = (x: number, y: number): GridPosition => {
  const col = Math.round(x / (CARD_WIDTH + GRID_SPACING));
  const row = Math.round(y / (CARD_HEIGHT + GRID_SPACING));
  
  // Debug logging for specific coordinates
  if (x === 370 || x === 700 || y === 40 || y === 210) {
    console.log(`  🔧 calculateGridPosition: pixel(${x}, ${y}) → grid(${row}, ${col})`);
    console.log(`    CARD_WIDTH: ${CARD_WIDTH}, CARD_HEIGHT: ${CARD_HEIGHT}, GRID_SPACING: ${GRID_SPACING}, MARGIN: ${MARGIN}`);
    console.log(`    X calculation: ${x} / ${CARD_WIDTH + GRID_SPACING} = ${x / (CARD_WIDTH + GRID_SPACING)} → rounded to ${col}`);
    console.log(`    Y calculation: ${y} / ${CARD_HEIGHT + GRID_SPACING} = ${y / (CARD_HEIGHT + GRID_SPACING)} → rounded to ${row}`);
    console.log(`    Expected pixel for grid (${row}, ${col}): x=${MARGIN + col * (CARD_WIDTH + GRID_SPACING)}, y=${MARGIN + row * (CARD_HEIGHT + GRID_SPACING)}`);
  }
  
  return { row, col };
};

// Convert grid coordinates to pixel coordinates
export const calculatePixelPosition = (gridPos: GridPosition): Position => {
  const x = gridPos.col * (CARD_WIDTH + GRID_SPACING) + MARGIN;
  const y = gridPos.row * (CARD_HEIGHT + GRID_SPACING) + MARGIN;
  
  // Debug logging for specific grid positions
  if (gridPos.row === 0 || gridPos.row === 1 || gridPos.col === 0 || gridPos.col === 1) {
    console.log(`  🔧 calculatePixelPosition: grid(${gridPos.row}, ${gridPos.col}) → pixel(${x}, ${y})`);
    console.log(`    X calculation: ${gridPos.col} * ${CARD_WIDTH + GRID_SPACING} + ${MARGIN} = ${gridPos.col * (CARD_WIDTH + GRID_SPACING)} + ${MARGIN} = ${x}`);
    console.log(`    Y calculation: ${gridPos.row} * ${CARD_HEIGHT + GRID_SPACING} + ${MARGIN} = ${gridPos.row * (CARD_HEIGHT + GRID_SPACING)} + ${MARGIN} = ${y}`);
  }
  
  return { x, y };
};

// Find next available grid position in reading order (left-to-right, top-to-bottom)
export const findNextAvailableGridPosition = (
  currentGrid: GridPosition,
  occupiedPositions: Set<string>
): GridPosition => {
  let testRow = currentGrid.row;
  let testCol = currentGrid.col;
  
  // Start from current position and search in reading order
  while (true) {
    const positionKey = `${testRow},${testCol}`;
    
    if (!occupiedPositions.has(positionKey)) {
      return { row: testRow, col: testCol };
    }
    
    // Move to next position in reading order
    testCol++;
    if (testCol > 10) { // Reasonable limit to prevent infinite loops
      testCol = 0;
      testRow++;
    }
    
    if (testRow > 20) { // Reasonable limit
      // If we reach the limit, find the first available position
      for (let r = 0; r <= 20; r++) {
        for (let c = 0; c <= 10; c++) {
          const posKey = `${r},${c}`;
          if (!occupiedPositions.has(posKey)) {
            return { row: r, col: c };
          }
        }
      }
      // Fallback to current position if no space found
      return currentGrid;
    }
  }
};

// Generate cascade chain for a drag operation
export const generateCascadeChain = (
  movedEntityId: string,
  targetPixelPosition: Position,
  entities: EntityNode[],
  entityPositions: Map<string, Position>,
  expandedEntities: Set<string>
): CascadeChain => {
  console.log('🔄 Generating cascade chain for entity:', movedEntityId);
  
  const movements: CascadeMovement[] = [];
  const occupiedPositions = new Set<string>();
  
  // Build current grid state
  const currentGridState = new Map<string, GridPosition>();
  entityPositions.forEach((position, entityId) => {
    const gridPos = calculateGridPosition(position.x, position.y);
    currentGridState.set(entityId, gridPos);
    occupiedPositions.add(`${gridPos.row},${gridPos.col}`);
  });
  
  // Calculate target grid position
  const targetGrid = calculateGridPosition(targetPixelPosition.x, targetPixelPosition.y);
  console.log('🎯 Target grid position:', targetGrid);
  
  // Check if target position is occupied
  const targetPositionKey = `${targetGrid.row},${targetGrid.col}`;
  const isTargetOccupied = occupiedPositions.has(targetPositionKey);
  
  if (!isTargetOccupied) {
    // Simple case: target is empty, just move the entity
    const currentPos = entityPositions.get(movedEntityId);
    if (currentPos) {
      const currentGrid = currentGridState.get(movedEntityId);
      if (currentGrid) {
        movements.push({
          entityId: movedEntityId,
          fromPosition: currentPos,
          toPosition: calculatePixelPosition(targetGrid),
          fromGrid: currentGrid,
          toGrid: targetGrid,
          delay: 0
        });
      }
    }
  } else {
    // Complex case: target is occupied, need cascade
    console.log('💥 Target position occupied, starting cascade...');
    
    // Find which entity occupies the target position
    let occupyingEntityId: string | null = null;
    currentGridState.forEach((gridPos, entityId) => {
      if (gridPos.row === targetGrid.row && gridPos.col === targetGrid.col) {
        occupyingEntityId = entityId;
      }
    });
    
    if (occupyingEntityId && occupyingEntityId !== movedEntityId) {
      // Start the cascade
      const cascadeQueue: Array<{ entityId: string; targetGrid: GridPosition }> = [
        { entityId: movedEntityId, targetGrid }
      ];
      
      const processedEntities = new Set<string>();
      let delay = 0;
      
      while (cascadeQueue.length > 0) {
        const { entityId: currentEntityId, targetGrid: currentTargetGrid } = cascadeQueue.shift()!;
        
        if (processedEntities.has(currentEntityId)) continue;
        processedEntities.add(currentEntityId);
        
        // Find current position of this entity
        const currentPos = entityPositions.get(currentEntityId);
        const currentGrid = currentGridState.get(currentEntityId);
        
        if (currentPos && currentGrid) {
          // Add movement for this entity
          movements.push({
            entityId: currentEntityId,
            fromPosition: currentPos,
            toPosition: calculatePixelPosition(currentTargetGrid),
            fromGrid: currentGrid,
            toGrid: currentTargetGrid,
            delay
          });
          
          // Update occupied positions
          occupiedPositions.delete(`${currentGrid.row},${currentGrid.col}`);
          occupiedPositions.add(`${currentTargetGrid.row},${currentTargetGrid.col}`);
          
          // Check if the new position is occupied by another entity
          const nextOccupyingEntityId = findEntityAtGrid(currentTargetGrid, currentGridState, currentEntityId);
          
          if (nextOccupyingEntityId) {
            // Find next available position for the displaced entity
            const nextAvailableGrid = findNextAvailableGridPosition(currentTargetGrid, occupiedPositions);
            
            // Add to cascade queue
            cascadeQueue.push({
              entityId: nextOccupyingEntityId,
              targetGrid: nextAvailableGrid
            });
            
            delay += 150; // Wave effect delay
          }
        }
      }
    }
  }
  
  console.log('📊 Generated cascade chain with', movements.length, 'movements');
  movements.forEach((movement, index) => {
    console.log(`  ${index + 1}. ${movement.entityId}: (${movement.fromGrid.row},${movement.fromGrid.col}) → (${movement.toGrid.row},${movement.toGrid.col}) [delay: ${movement.delay}ms]`);
  });
  
  return {
    movements,
    totalDuration: movements.length > 0 ? Math.max(...movements.map(m => m.delay)) + 300 : 0
  };
};

// Find which entity occupies a specific grid position
const findEntityAtGrid = (
  gridPos: GridPosition,
  gridState: Map<string, GridPosition>,
  excludeEntityId?: string
): string | null => {
  for (const [entityId, pos] of gridState.entries()) {
    if (entityId !== excludeEntityId && pos.row === gridPos.row && pos.col === gridPos.col) {
      return entityId;
    }
  }
  return null;
};

// Execute cascade animation with wave effect
export const executeCascadeAnimation = (
  cascadeChain: CascadeChain,
  dispatch: React.Dispatch<any>
): Promise<void> => {
  return new Promise((resolve) => {
    console.log('🎬 Executing cascade animation...');
    
    if (cascadeChain.movements.length === 0) {
      resolve();
      return;
    }
    
    // Execute movements with wave timing
    cascadeChain.movements.forEach((movement, index) => {
      setTimeout(() => {
        console.log(`🎯 Moving ${movement.entityId} to (${movement.toGrid.row}, ${movement.toGrid.col})`);
        
        dispatch({
          type: 'SET_ENTITY_POSITION',
          payload: {
            entityId: movement.entityId,
            position: movement.toPosition
          }
        });
        
        // If this is the last movement, resolve the promise
        if (index === cascadeChain.movements.length - 1) {
          setTimeout(() => {
            dispatch({ type: 'SAVE_LAYOUT' });
            resolve();
          }, 300); // Wait for animation to complete
        }
      }, movement.delay);
    });
  });
}; 

// Position shift system
export interface PositionShift {
  entityId: string;
  fromPosition: Position;
  toPosition: Position;
  fromGrid: GridPosition;
  toGrid: GridPosition;
}

export interface ShiftOperation {
  draggedCard: PositionShift;
  shiftedCards: PositionShift[];
  totalDuration: number;
}

// Calculate which cards need to shift based on drag direction
export const calculatePositionShift = (
  draggedEntityId: string,
  targetPixelPosition: Position,
  entities: EntityNode[],
  entityPositions: Map<string, Position>,
  expandedEntities: Set<string>,
  originalPosition?: Position | null
): ShiftOperation => {
  console.log('🔄 ===== CROSS-ROW CASCADE SHIFT DEBUG START =====');
  console.log('🎯 Dragged entity ID:', draggedEntityId);
  console.log('📊 Entity positions size:', entityPositions.size);
  console.log('🔍 Available position keys:', Array.from(entityPositions.keys()));
  
  const sourcePosition = entityPositions.get(draggedEntityId);
  if (!sourcePosition) {
    console.error('❌ Source position not found for entity:', draggedEntityId);
    console.error('Available positions:', Array.from(entityPositions.keys()));
    throw new Error('Source position not found');
  }

  // Use original position for comparison if available, otherwise use current position
  const comparisonPosition = originalPosition || sourcePosition;
  
  // Check for card-to-card collision first
  const targetCard = findTargetCard(targetPixelPosition, entityPositions, draggedEntityId);
  
  let finalTargetPosition = targetPixelPosition;
  let finalTargetGrid = calculateGridPosition(targetPixelPosition.x, targetPixelPosition.y);
  
  if (targetCard) {
    // Use the target card's position instead of the raw pixel position
    finalTargetPosition = targetCard.targetPosition;
    finalTargetGrid = calculateGridPosition(targetCard.targetPosition.x, targetCard.targetPosition.y);
    console.log('🎯 Card collision detected! Using target card position:', finalTargetPosition);
    console.log('🎯 Target card grid:', finalTargetGrid);
  }
  
  // Calculate grid positions
  const sourceGrid = calculateGridPosition(comparisonPosition.x, comparisonPosition.y);
  
  console.log('🎯 Source grid:', sourceGrid, 'Final target grid:', finalTargetGrid);
  
  // Calculate pixel distance for debugging       
  const pixelDistance = Math.sqrt(
    Math.pow(targetPixelPosition.x - comparisonPosition.x, 2) + 
    Math.pow(targetPixelPosition.y - comparisonPosition.y, 2)
  );
  console.log('📏 Pixel distance moved:', pixelDistance);
  
  // Check if this is a significant movement (more than 30 pixels)
  const isSignificantMove = pixelDistance > 30;
  console.log('🚀 Significant move detected:', isSignificantMove);

  // If target is the same as source and no significant movement, no shift needed
  if (sourceGrid.row === finalTargetGrid.row && sourceGrid.col === finalTargetGrid.col && !isSignificantMove) {
    console.log('✅ No shift needed - same grid position and no significant movement');
    console.log('🔄 ===== CROSS-ROW CASCADE SHIFT DEBUG END =====');
    return {
      draggedCard: {
        entityId: draggedEntityId,
        fromPosition: comparisonPosition,
        toPosition: sourcePosition,
        fromGrid: sourceGrid,
        toGrid: finalTargetGrid
      },
      shiftedCards: [],
      totalDuration: 0
    };
  }

  // Convert all entity positions to linear positions for cascade shifting
  const linearPositions = new Map<string, number>();
  const gridToLinear = new Map<string, number>();
  let linearIndex = 0;
  
  // Sort entities by their grid position (row-major order)
  const sortedEntities = Array.from(entityPositions.entries()).sort((a, b) => {
    const gridA = calculateGridPosition(a[1].x, a[1].y);
    const gridB = calculateGridPosition(b[1].x, b[1].y);
    
    if (gridA.row !== gridB.row) {
      return gridA.row - gridB.row;
    }
    return gridA.col - gridB.col;
  });
  
  console.log('📊 Sorted entities by grid position:');
  sortedEntities.forEach(([entityId, position], index) => {
    const grid = calculateGridPosition(position.x, position.y);
    linearPositions.set(entityId, index);
    gridToLinear.set(`${grid.row},${grid.col}`, index);
    console.log(`  ${index}: ${entityId} at grid (${grid.row}, ${grid.col})`);
  });
  
  // Calculate source and target linear positions
  const sourceLinearIndex = linearPositions.get(draggedEntityId) || 0;
  const targetLinearIndex = gridToLinear.get(`${finalTargetGrid.row},${finalTargetGrid.col}`) || 0;
  
  console.log('🎯 Linear positions:');
  console.log(`  Source: ${sourceLinearIndex} (${draggedEntityId})`);
  console.log(`  Target: ${targetLinearIndex} (grid ${finalTargetGrid.row},${finalTargetGrid.col})`);
  
  // Calculate which cards need to shift
  const shiftedCards: PositionShift[] = [];
  const shiftDirection = sourceLinearIndex < targetLinearIndex ? 'right' : 'left';
  const startIndex = Math.min(sourceLinearIndex, targetLinearIndex);
  const endIndex = Math.max(sourceLinearIndex, targetLinearIndex);
  
  console.log('📏 Shift range:', { startIndex, endIndex, direction: shiftDirection });
  
  // Shift all cards between source and target
  for (const [entityId, position] of sortedEntities) {
    if (entityId === draggedEntityId) {
      console.log(`  ⏭️  Skipping dragged entity: ${entityId}`);
      continue;
    }
    
    const currentLinearIndex = linearPositions.get(entityId) || 0;
    const currentGrid = calculateGridPosition(position.x, position.y);
    
    console.log(`  🔍 Checking ${entityId} at linear index ${currentLinearIndex}, grid (${currentGrid.row}, ${currentGrid.col}):`);
    
    // Check if this card is in the shift range
    let shouldShift = false;
    let newLinearIndex = currentLinearIndex;
    
    if (shiftDirection === 'right') {
      // Moving right: shift cards from source to target
      if (currentLinearIndex >= sourceLinearIndex && currentLinearIndex < targetLinearIndex) {
        shouldShift = true;
        newLinearIndex = currentLinearIndex - 1; // Shift left by 1
      }
    } else {
      // Moving left: shift cards from target to source
      if (currentLinearIndex > targetLinearIndex && currentLinearIndex <= sourceLinearIndex) {
        shouldShift = true;
        newLinearIndex = currentLinearIndex + 1; // Shift right by 1
      }
    }
    
    if (shouldShift) {
      // Find the new grid position based on the new linear index
      const newGrid = findGridPositionByLinearIndex(newLinearIndex, sortedEntities);
      const newPosition = calculatePixelPosition(newGrid);
      
      console.log(`    ✅ Will shift: linear ${currentLinearIndex} → ${newLinearIndex}, grid (${currentGrid.row},${currentGrid.col}) → (${newGrid.row},${newGrid.col})`);
      
      shiftedCards.push({
        entityId,
        fromPosition: position,
        toPosition: newPosition,
        fromGrid: currentGrid,
        toGrid: newGrid
      });
    } else {
      console.log(`    ❌ Not in shift range - no shift needed`);
    }
  }

  // Create the dragged card shift
  const draggedCardShift: PositionShift = {
    entityId: draggedEntityId,
    fromPosition: comparisonPosition,
    toPosition: calculatePixelPosition(finalTargetGrid),
    fromGrid: sourceGrid,
    toGrid: finalTargetGrid
  };

  console.log('📊 Final cascade shift operation:');
  console.log('  🎯 Dragged card:', draggedCardShift.entityId, '→', finalTargetGrid);
  console.log('  📦 Shifted cards:', shiftedCards.length);
  shiftedCards.forEach(shift => {
    console.log(`    ${shift.entityId}: (${shift.fromGrid.row},${shift.fromGrid.col}) → (${shift.toGrid.row},${shift.toGrid.col})`);
  });

  console.log('🔄 ===== CROSS-ROW CASCADE SHIFT DEBUG END =====');

  return {
    draggedCard: draggedCardShift,
    shiftedCards,
    totalDuration: 150
  };
};

// Helper function to find grid position by linear index
const findGridPositionByLinearIndex = (
  linearIndex: number,
  sortedEntities: [string, Position][]
): GridPosition => {
  if (linearIndex < 0 || linearIndex >= sortedEntities.length) {
    // Return a default position if index is out of bounds
    return { row: 0, col: 0 };
  }
  
  const [entityId, position] = sortedEntities[linearIndex];
  return calculateGridPosition(position.x, position.y);
};

// Helper function to check if a point is within a card's bounds
const isPointInCardBounds = (
  point: Position,
  cardPosition: Position,
  cardWidth: number = 280,
  cardHeight: number = 120
): boolean => {
  return (
    point.x >= cardPosition.x &&
    point.x <= cardPosition.x + cardWidth &&
    point.y >= cardPosition.y &&
    point.y <= cardPosition.y + cardHeight
  );
};

// Helper function to check if a point is within a card's header bounds only
const isPointInHeaderBounds = (
  point: Position,
  cardPosition: Position,
  cardWidth: number = 280,
  headerHeight: number = 60
): boolean => {
  const headerBounds = {
    x: cardPosition.x,
    y: cardPosition.y,
    width: cardWidth,
    height: headerHeight
  };
  
  const isInBounds = (
    point.x >= headerBounds.x &&
    point.x <= headerBounds.x + headerBounds.width &&
    point.y >= headerBounds.y &&
    point.y <= headerBounds.y + headerBounds.height
  );
  
  console.log(`    📐 Header bounds check for (${point.x}, ${point.y}):`);
  console.log(`      Header bounds: x=${headerBounds.x}, y=${headerBounds.y}, width=${headerBounds.width}, height=${headerBounds.height}`);
  console.log(`      Point in bounds: ${isInBounds ? 'YES' : 'NO'}`);
  
  return isInBounds;
};

// Helper function to calculate distance between two points
const calculateDistance = (
  point1: Position,
  point2: Position
): number => {
  return Math.sqrt(
    Math.pow(point2.x - point1.x, 2) + 
    Math.pow(point2.y - point1.y, 2)
  );
};

// Function to find which card the dragged card is dropped on
export const findTargetCard = (
  draggedPosition: Position,
  entityPositions: Map<string, Position>,
  excludeEntityId: string,
  proximityRadius: number = 250
): { targetEntityId: string; targetPosition: Position } | null => {
  console.log('🎯 ===== FIND TARGET CARD DEBUG =====');
  console.log('🎯 Finding target card for position:', draggedPosition);
  console.log('🔍 Using proximity radius:', proximityRadius);
  console.log('🚫 Excluding entity:', excludeEntityId);
  console.log('📊 Total entities to check:', entityPositions.size);
  
  // Filter cards by proximity first
  const nearbyCards: Array<{ entityId: string; position: Position; distance: number }> = [];
  
  for (const [entityId, position] of entityPositions.entries()) {
    if (entityId === excludeEntityId) {
      console.log(`  ⏭️  Skipping excluded entity: ${entityId}`);
      continue; // Skip the dragged card itself
    }
    
    const distance = calculateDistance(draggedPosition, position);
    console.log(`  📏 ${entityId} at (${position.x}, ${position.y}): distance = ${distance.toFixed(2)}px`);
    
    // Special debug for Employee Value Proposition
    if (entityId.includes('employee_value_proposition')) {
      console.log(`    🎯 SPECIAL: Employee Value Proposition distance = ${distance.toFixed(2)}px (radius: ${proximityRadius}px)`);
    }
    
    if (distance <= proximityRadius) {
      console.log(`    ✅ Added to nearby cards (distance: ${distance.toFixed(2)}px)`);
      
      // Special debug for Employee Value Proposition
      if (entityId.includes('employee_value_proposition')) {
        console.log(`    🎯 SPECIAL: Employee Value Proposition ADDED to nearby cards!`);
      }
      
      nearbyCards.push({ entityId, position, distance });
    } else {
      console.log(`    ❌ Too far (${distance.toFixed(2)}px > ${proximityRadius}px)`);
    }
  }
  
  // Sort nearby cards by distance (closest first)
  nearbyCards.sort((a, b) => a.distance - b.distance);
  
  console.log(`  🎯 Found ${nearbyCards.length} nearby cards within ${proximityRadius}px`);
  console.log(`  📊 Sorted by distance: ${nearbyCards.map(card => `${card.entityId} (${card.distance.toFixed(2)}px)`).join(', ')}`);
  
  // Check all nearby cards and find the best match
  let bestMatch: { entityId: string; position: Position; score: number } | null = null;
  
  for (const { entityId, position, distance } of nearbyCards) {
    console.log(`  🔍 Checking header collision for ${entityId}:`);
    console.log(`    Position: (${position.x}, ${position.y})`);
    console.log(`    Dragged position: (${draggedPosition.x}, ${draggedPosition.y})`);
    
    // Special debug for Employee Value Proposition
    if (entityId.includes('employee_value_proposition')) {
      console.log(`    🎯 SPECIAL: Checking Employee Value Proposition header collision!`);
      console.log(`    📐 Y-coordinate analysis:`);
      console.log(`      Employee Value Proposition header: y=${position.y} to y=${position.y + 60}`);
      console.log(`      Dragged position Y: ${draggedPosition.y}`);
      console.log(`      Y difference: ${draggedPosition.y - position.y}px`);
      console.log(`      Header height: 60px`);
      console.log(`      Is Y within header bounds: ${draggedPosition.y >= position.y && draggedPosition.y <= position.y + 60}`);
    }
    
    const isHeaderOverlap = isPointInHeaderBounds(draggedPosition, position);
    
    // Enhanced collision detection: Check if dragged position is closer to card center
    const cardCenter = {
      x: position.x + 140, // 280/2 = 140
      y: position.y + 30   // 60/2 = 30 (header center)
    };
    
    const distanceToCenter = Math.sqrt(
      Math.pow(draggedPosition.x - cardCenter.x, 2) + 
      Math.pow(draggedPosition.y - cardCenter.y, 2)
    );
    
    console.log(`    📐 Card center: (${cardCenter.x}, ${cardCenter.y})`);
    console.log(`    📏 Distance to card center: ${distanceToCenter.toFixed(2)}px`);
    
    // Consider it a match if either header overlap OR close to center
    const isCloseToCenter = distanceToCenter < 100; // 100px threshold for center proximity
    const isMatch = isHeaderOverlap || isCloseToCenter;
    
    // Enhanced logic: If this is Employee Value Proposition and we're close to it,
    // give it priority even if another card has header overlap
    const isEmployeeValueProposition = entityId.includes('employee_value_proposition');
    const isCloseToEmployeeValueProposition = isEmployeeValueProposition && distanceToCenter < 150;
    
    console.log(`    🎯 Header overlap: ${isHeaderOverlap ? 'YES' : 'NO'}`);
    console.log(`    🎯 Close to center: ${isCloseToCenter ? 'YES' : 'NO'}`);
    console.log(`    🎯 Is Employee Value Proposition: ${isEmployeeValueProposition ? 'YES' : 'NO'}`);
    console.log(`    🎯 Close to Employee Value Proposition: ${isCloseToEmployeeValueProposition ? 'YES' : 'NO'}`);
    console.log(`    🎯 Final match: ${isMatch ? 'YES' : 'NO'}`);
    
    // Calculate a score for this card (lower is better)
    let score = distance; // Base score is distance
    
    // Bonus points for Employee Value Proposition
    if (isEmployeeValueProposition) {
      score -= 50; // Prefer Employee Value Proposition
      console.log(`    🎯 Employee Value Proposition bonus: -50 points`);
    }
    
    // Bonus points for header overlap
    if (isHeaderOverlap) {
      score -= 25; // Prefer header overlap
      console.log(`    🎯 Header overlap bonus: -25 points`);
    }
    
    // Bonus points for center proximity
    if (isCloseToCenter) {
      score -= 15; // Prefer center proximity
      console.log(`    🎯 Center proximity bonus: -15 points`);
    }
    
    console.log(`    🎯 Final score: ${score.toFixed(2)}`);
    
    if (isMatch) {
      // Update best match if this card has a better score
      if (!bestMatch || score < bestMatch.score) {
        bestMatch = { entityId, position, score };
        console.log(`    🎯 New best match: ${entityId} (score: ${score.toFixed(2)})`);
      } else {
        console.log(`    🎯 Not best match: ${entityId} (score: ${score.toFixed(2)} vs ${bestMatch.score.toFixed(2)})`);
      }
    } else {
      console.log(`    ❌ No match for ${entityId}`);
    }
  }
  
  // Return the best match if found
  if (bestMatch) {
    console.log(`  ✅ Found best target card: ${bestMatch.entityId} (score: ${bestMatch.score.toFixed(2)})`);
    return { targetEntityId: bestMatch.entityId, targetPosition: bestMatch.position };
  }
  
  console.log('🎯 ===== FIND TARGET CARD DEBUG END =====');
  return null;
};

// Execute position shift with simultaneous animation
export const executePositionShift = (
  shiftOperation: ShiftOperation,
  dispatch: React.Dispatch<any>
): Promise<void> => {
  return new Promise((resolve) => {
    console.log('🎬 ===== EXECUTING POSITION SHIFT =====');
    console.log('📊 Shift operation details:');
    console.log('  Dragged card:', shiftOperation.draggedCard.entityId);
    console.log('  Shifted cards count:', shiftOperation.shiftedCards.length);
    console.log('  Total duration:', shiftOperation.totalDuration);
    
    if (shiftOperation.shiftedCards.length === 0 && 
        shiftOperation.draggedCard.fromGrid.row === shiftOperation.draggedCard.toGrid.row &&
        shiftOperation.draggedCard.fromGrid.col === shiftOperation.draggedCard.toGrid.col) {
      console.log('✅ No shift needed - no cards to move');
      console.log('🎬 ===== POSITION SHIFT COMPLETED =====');
      resolve();
      return;
    }

    // Execute all movements simultaneously
    const allMovements = [shiftOperation.draggedCard, ...shiftOperation.shiftedCards];
    console.log('🚀 Executing', allMovements.length, 'movements simultaneously:');
    
    allMovements.forEach((movement, index) => {
      console.log(`  ${index + 1}. Moving ${movement.entityId}:`);
      console.log(`     From: (${movement.fromGrid.row}, ${movement.fromGrid.col}) → (${movement.toGrid.row}, ${movement.toGrid.col})`);
      console.log(`     Pixel: (${movement.fromPosition.x}, ${movement.fromPosition.y}) → (${movement.toPosition.x}, ${movement.toPosition.y})`);
      
      dispatch({
        type: 'SET_ENTITY_POSITION',
        payload: {
          entityId: movement.entityId,
          position: movement.toPosition
        }
      });
    });

    // Execute movements immediately for swift response
    setTimeout(() => {
      console.log('💾 Saving layout to localStorage...');
      dispatch({ type: 'SAVE_LAYOUT' });
      console.log('✅ Position shift completed successfully');
      console.log('🎬 ===== POSITION SHIFT COMPLETED =====');
      resolve();
    }, 50); // Very short delay for immediate response
  });
}; 