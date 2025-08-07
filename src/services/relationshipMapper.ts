import { 
  EntityNode, 
  LayerType, 
  DomainType, 
  RelationshipType as BaseRelationshipType 
} from '@/types';

// Enhanced relationship types for the mapping engine
export enum RelationshipCategory {
  HIERARCHICAL = 'HIERARCHICAL',    // Parent-child containment
  DEPENDENCY = 'DEPENDENCY',        // Functional dependencies
  INFLUENCE = 'INFLUENCE',          // Influence/impact relationships
  FLOW = 'FLOW',                   // Data/process flow
  COMPOSITION = 'COMPOSITION',      // Part-of relationships
  ASSOCIATION = 'ASSOCIATION',      // General associations
  AGGREGATION = 'AGGREGATION',      // Aggregation relationships
  INTERFACE = 'INTERFACE',          // Interface/API connections
}

export enum RelationshipDirection {
  UNIDIRECTIONAL = 'UNIDIRECTIONAL',
  BIDIRECTIONAL = 'BIDIRECTIONAL',
  NONE = 'NONE',
}

export enum RelationshipStrength {
  CRITICAL = 'CRITICAL',
  HIGH = 'HIGH',
  MEDIUM = 'MEDIUM',
  LOW = 'LOW',
  WEAK = 'WEAK',
}

// Enhanced relationship interface
export interface EnhancedRelationship {
  id: string;
  sourceId: string;
  targetId: string;
  category: RelationshipCategory;
  type: string;
  direction: RelationshipDirection;
  strength: RelationshipStrength;
  weight: number;
  metadata: {
    description?: string;
    businessValue?: string;
    technicalComplexity?: string;
    riskLevel?: string;
    frequency?: string;
    latency?: string;
    protocol?: string;
    dataVolume?: string;
    tags: string[];
    properties: Record<string, any>;
  };
  crossDomain: boolean;
  crossLayer: boolean;
  createdAt: Date;
  lastModified: Date;
}

// Tree node structure for hierarchical relationships
export interface TreeNode {
  entity: EntityNode;
  children: TreeNode[];
  parent?: TreeNode;
  depth: number;
  path: string[];
  relationships: EnhancedRelationship[];
  metrics: {
    childCount: number;
    descendantCount: number;
    complexityScore: number;
    criticalityScore: number;
  };
}

// Graph adjacency structure
export interface AdjacencyList {
  [entityId: string]: {
    outgoing: EnhancedRelationship[];
    incoming: EnhancedRelationship[];
    neighbors: string[];
    degree: number;
    inDegree: number;
    outDegree: number;
  };
}

// Cross-domain relationship tracking
export interface CrossDomainRelationship {
  sourceDomain: DomainType;
  targetDomain: DomainType;
  relationships: EnhancedRelationship[];
  strength: number;
  count: number;
  entityPairs: Array<{
    sourceEntity: EntityNode;
    targetEntity: EntityNode;
    relationship: EnhancedRelationship;
  }>;
}

// Reverse lookup tables
export interface ReverseLookupTables {
  byParent: Map<string, string[]>;
  byDomain: Map<DomainType, string[]>;
  byLayer: Map<LayerType, string[]>;
  byType: Map<string, string[]>;
  byOwner: Map<string, string[]>;
  byTag: Map<string, string[]>;
  byRelationshipType: Map<RelationshipCategory, EnhancedRelationship[]>;
  parentToChildren: Map<string, string[]>;
  childToParents: Map<string, string[]>;
  dependencyGraph: Map<string, string[]>;
  influenceGraph: Map<string, string[]>;
}

// Performance optimization configuration
export interface MappingConfig {
  enableCaching: boolean;
  maxCacheSize: number;
  batchSize: number;
  enableParallelProcessing: boolean;
  optimizeForMemory: boolean;
  enableIndexing: boolean;
  enableMetrics: boolean;
  relationshipTypes: RelationshipCategory[];
  maxDepth: number;
  cyclicalRelationshipHandling: 'ignore' | 'warn' | 'error';
}

// Mapping result interface
export interface MappingResult {
  trees: TreeNode[];
  flatEntities: EntityNode[];
  relationships: EnhancedRelationship[];
  adjacencyList: AdjacencyList;
  crossDomainRelationships: CrossDomainRelationship[];
  reverseLookups: ReverseLookupTables;
  metrics: {
    totalEntities: number;
    totalRelationships: number;
    treeCount: number;
    orphanCount: number;
    cyclicalRelationships: number;
    crossDomainCount: number;
    crossLayerCount: number;
    averageDepth: number;
    maxDepth: number;
    complexityScore: number;
    processingTime: number;
  };
  warnings: string[];
  errors: string[];
}

// Progress tracking for large datasets
export interface MappingProgress {
  stage: 'initializing' | 'building_trees' | 'creating_relationships' | 'building_adjacency' | 'optimizing' | 'completed';
  progress: number;
  message: string;
  entitiesProcessed: number;
  relationshipsProcessed: number;
  treesBuilt: number;
  currentEntity?: string;
}

// Default configuration
const DEFAULT_CONFIG: MappingConfig = {
  enableCaching: true,
  maxCacheSize: 10000,
  batchSize: 1000,
  enableParallelProcessing: true,
  optimizeForMemory: false,
  enableIndexing: true,
  enableMetrics: true,
  relationshipTypes: Object.values(RelationshipCategory),
  maxDepth: 10,
  cyclicalRelationshipHandling: 'warn',
};

// Main relationship mapping engine
export class RelationshipMapper {
  private config: MappingConfig;
  private cache: Map<string, any>;
  private progressCallback?: (progress: MappingProgress) => void;

  constructor(config: Partial<MappingConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config };
    this.cache = new Map();
  }

  // Set progress callback
  setProgressCallback(callback: (progress: MappingProgress) => void): void {
    this.progressCallback = callback;
  }

  // Main mapping method
  async mapRelationships(entities: EntityNode[]): Promise<MappingResult> {
    const startTime = Date.now();
    const progress: MappingProgress = {
      stage: 'initializing',
      progress: 0,
      message: 'Initializing relationship mapping...',
      entitiesProcessed: 0,
      relationshipsProcessed: 0,
      treesBuilt: 0,
    };

    try {
      this.updateProgress(progress, 5, 'Validating and preparing entities...');
      
      // Step 1: Validate and prepare entities
      const validatedEntities = this.validateEntities(entities);
      
      this.updateProgress(progress, 15, 'Building reverse lookup tables...', 'building_trees');
      
      // Step 2: Build reverse lookup tables
      const reverseLookups = this.buildReverseLookupTables(validatedEntities);
      
      this.updateProgress(progress, 25, 'Creating enhanced relationships...');
      
      // Step 3: Create enhanced relationships
      const relationships = await this.createEnhancedRelationships(validatedEntities, reverseLookups);
      progress.relationshipsProcessed = relationships.length;
      
      this.updateProgress(progress, 40, 'Building hierarchical trees...', 'creating_relationships');
      
      // Step 4: Build hierarchical trees
      const trees = await this.buildHierarchicalTrees(validatedEntities, relationships);
      progress.treesBuilt = trees.length;
      
      this.updateProgress(progress, 55, 'Creating adjacency lists...', 'building_adjacency');
      
      // Step 5: Build adjacency lists for graph operations
      const adjacencyList = this.buildAdjacencyList(validatedEntities, relationships);
      
      this.updateProgress(progress, 70, 'Tracking cross-domain relationships...');
      
      // Step 6: Track cross-domain relationships
      const crossDomainRelationships = this.trackCrossDomainRelationships(relationships, validatedEntities);
      
      this.updateProgress(progress, 85, 'Optimizing data structures...', 'optimizing');
      
      // Step 7: Optimize data structures
      if (this.config.enableIndexing) {
        this.optimizeDataStructures(trees, adjacencyList);
      }
      
      this.updateProgress(progress, 95, 'Calculating metrics...');
      
      // Step 8: Calculate metrics
      const metrics = this.calculateMetrics(
        validatedEntities,
        relationships,
        trees,
        crossDomainRelationships,
        Date.now() - startTime
      );
      
      // Step 9: Validate results
      const { warnings, errors } = this.validateResults(trees, relationships);
      
      this.updateProgress(progress, 100, 'Mapping completed successfully!', 'completed');
      
      const result: MappingResult = {
        trees,
        flatEntities: validatedEntities,
        relationships,
        adjacencyList,
        crossDomainRelationships,
        reverseLookups,
        metrics,
        warnings,
        errors,
      };

      return result;

    } catch (error) {
      throw new Error(`Relationship mapping failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  // Validate entities for relationship mapping
  private validateEntities(entities: EntityNode[]): EntityNode[] {
    const validatedEntities: EntityNode[] = [];
    const seenIds = new Set<string>();

    for (const entity of entities) {
      // Check for duplicate IDs
      if (seenIds.has(entity.id)) {
        console.warn(`Duplicate entity ID found: ${entity.id}. Skipping duplicate.`);
        continue;
      }

      // Validate required fields
      if (!entity.id || !entity.name) {
        console.warn(`Entity missing required fields: ${JSON.stringify(entity)}. Skipping.`);
        continue;
      }

      seenIds.add(entity.id);
      validatedEntities.push(entity);
    }

    return validatedEntities;
  }

  // Build reverse lookup tables for quick navigation
  private buildReverseLookupTables(entities: EntityNode[]): ReverseLookupTables {
    const reverseLookups: ReverseLookupTables = {
      byParent: new Map(),
      byDomain: new Map(),
      byLayer: new Map(),
      byType: new Map(),
      byOwner: new Map(),
      byTag: new Map(),
      byRelationshipType: new Map(),
      parentToChildren: new Map(),
      childToParents: new Map(),
      dependencyGraph: new Map(),
      influenceGraph: new Map(),
    };

    // Build lookup tables
    entities.forEach(entity => {
      // By parent
      if (entity.parentId) {
        const siblings = reverseLookups.byParent.get(entity.parentId) || [];
        siblings.push(entity.id);
        reverseLookups.byParent.set(entity.parentId, siblings);

        // Parent to children mapping
        const children = reverseLookups.parentToChildren.get(entity.parentId) || [];
        children.push(entity.id);
        reverseLookups.parentToChildren.set(entity.parentId, children);

        // Child to parents mapping (supporting multiple parents)
        const parents = reverseLookups.childToParents.get(entity.id) || [];
        parents.push(entity.parentId);
        reverseLookups.childToParents.set(entity.id, parents);
      }

      // By domain
      const domainEntities = reverseLookups.byDomain.get(entity.domain) || [];
      domainEntities.push(entity.id);
      reverseLookups.byDomain.set(entity.domain, domainEntities);

      // By layer
      const layerEntities = reverseLookups.byLayer.get(entity.layer) || [];
      layerEntities.push(entity.id);
      reverseLookups.byLayer.set(entity.layer, layerEntities);

      // By type
      const typeEntities = reverseLookups.byType.get(entity.type) || [];
      typeEntities.push(entity.id);
      reverseLookups.byType.set(entity.type, typeEntities);

      // By owner
      if (entity.metadata.owner) {
        const ownerEntities = reverseLookups.byOwner.get(entity.metadata.owner) || [];
        ownerEntities.push(entity.id);
        reverseLookups.byOwner.set(entity.metadata.owner, ownerEntities);
      }

      // By tags
      entity.metadata.tags.forEach(tag => {
        const tagEntities = reverseLookups.byTag.get(tag) || [];
        tagEntities.push(entity.id);
        reverseLookups.byTag.set(tag, tagEntities);
      });
    });

    return reverseLookups;
  }

  // Create enhanced relationships from entity data
  private async createEnhancedRelationships(
    entities: EntityNode[],
    reverseLookups: ReverseLookupTables
  ): Promise<EnhancedRelationship[]> {
    const relationships: EnhancedRelationship[] = [];
    const entityMap = new Map(entities.map(e => [e.id, e]));

    for (const entity of entities) {
      // 1. Hierarchical relationships (parent-child)
      if (entity.parentId && entityMap.has(entity.parentId)) {
        const parentEntity = entityMap.get(entity.parentId)!;
        relationships.push(this.createHierarchicalRelationship(parentEntity, entity));
      }

      // 2. Dependency relationships (from metadata)
      await this.createDependencyRelationships(entity, entities, relationships);

      // 3. Influence relationships (cross-domain impacts)
      await this.createInfluenceRelationships(entity, entities, relationships, reverseLookups);

      // 4. Flow relationships (data/process flows)
      await this.createFlowRelationships(entity, entities, relationships);

      // 5. Interface relationships (API/integration connections)
      await this.createInterfaceRelationships(entity, entities, relationships);
    }

    return this.deduplicateRelationships(relationships);
  }

  // Create hierarchical relationship
  private createHierarchicalRelationship(parent: EntityNode, child: EntityNode): EnhancedRelationship {
    return {
      id: `hier_${parent.id}_${child.id}`,
      sourceId: parent.id,
      targetId: child.id,
      category: RelationshipCategory.HIERARCHICAL,
      type: 'contains',
      direction: RelationshipDirection.UNIDIRECTIONAL,
      strength: RelationshipStrength.HIGH,
      weight: 0.8,
      metadata: {
        description: `${parent.name} contains ${child.name}`,
        tags: ['hierarchy', 'containment'],
        properties: {
          hierarchyLevel: 'direct_parent',
          inheritanceType: 'structural',
        },
      },
      crossDomain: parent.domain !== child.domain,
      crossLayer: parent.layer !== child.layer,
      createdAt: new Date(),
      lastModified: new Date(),
    };
  }

  // Create dependency relationships
  private async createDependencyRelationships(
    entity: EntityNode,
    entities: EntityNode[],
    relationships: EnhancedRelationship[]
  ): Promise<void> {
    const entityMap = new Map(entities.map(e => [e.id, e]));

    // Parse dependencies from metadata
    const dependencies = this.parseDependencies(entity);
    
    for (const depId of dependencies) {
      if (entityMap.has(depId)) {
        const targetEntity = entityMap.get(depId)!;
        relationships.push({
          id: `dep_${entity.id}_${depId}`,
          sourceId: entity.id,
          targetId: depId,
          category: RelationshipCategory.DEPENDENCY,
          type: 'depends_on',
          direction: RelationshipDirection.UNIDIRECTIONAL,
          strength: this.calculateDependencyStrength(entity, targetEntity),
          weight: 0.7,
          metadata: {
            description: `${entity.name} depends on ${targetEntity.name}`,
            businessValue: this.assessBusinessValue(entity, targetEntity),
            technicalComplexity: this.assessTechnicalComplexity(entity, targetEntity),
            riskLevel: this.assessRiskLevel(entity, targetEntity),
            tags: ['dependency', 'functional'],
            properties: {
              dependencyType: 'functional',
              criticality: entity.metadata.criticality,
            },
          },
          crossDomain: entity.domain !== targetEntity.domain,
          crossLayer: entity.layer !== targetEntity.layer,
          createdAt: new Date(),
          lastModified: new Date(),
        });
      }
    }
  }

  // Create influence relationships
  private async createInfluenceRelationships(
    entity: EntityNode,
    entities: EntityNode[],
    relationships: EnhancedRelationship[],
    reverseLookups: ReverseLookupTables
  ): Promise<void> {
    // Find entities that this entity might influence based on:
    // 1. Same domain but different layers
    // 2. Cross-domain but related functionality
    // 3. Downstream dependencies

    const potentialInfluences = this.findPotentialInfluences(entity, entities, reverseLookups);

    for (const targetEntity of potentialInfluences) {
      const influenceStrength = this.calculateInfluenceStrength(entity, targetEntity);
      
      if (influenceStrength > 0.3) { // Only create relationships above threshold
        relationships.push({
          id: `inf_${entity.id}_${targetEntity.id}`,
          sourceId: entity.id,
          targetId: targetEntity.id,
          category: RelationshipCategory.INFLUENCE,
          type: 'influences',
          direction: RelationshipDirection.UNIDIRECTIONAL,
          strength: this.mapInfluenceStrength(influenceStrength),
          weight: influenceStrength,
          metadata: {
            description: `${entity.name} influences ${targetEntity.name}`,
            businessValue: this.assessBusinessValue(entity, targetEntity),
            tags: ['influence', 'impact'],
            properties: {
              influenceType: this.determineInfluenceType(entity, targetEntity),
              impactRadius: this.calculateImpactRadius(entity, targetEntity),
            },
          },
          crossDomain: entity.domain !== targetEntity.domain,
          crossLayer: entity.layer !== targetEntity.layer,
          createdAt: new Date(),
          lastModified: new Date(),
        });
      }
    }
  }

  // Create flow relationships
  private async createFlowRelationships(
    entity: EntityNode,
    entities: EntityNode[],
    relationships: EnhancedRelationship[]
  ): Promise<void> {
    // Identify data and process flows based on entity types and metadata
    const flowTargets = this.identifyFlowTargets(entity, entities);

    for (const target of flowTargets) {
      relationships.push({
        id: `flow_${entity.id}_${target.id}`,
        sourceId: entity.id,
        targetId: target.id,
        category: RelationshipCategory.FLOW,
        type: this.determineFlowType(entity, target),
        direction: RelationshipDirection.UNIDIRECTIONAL,
        strength: RelationshipStrength.MEDIUM,
        weight: 0.6,
        metadata: {
          description: `${entity.name} flows data/process to ${target.name}`,
          frequency: this.estimateFlowFrequency(entity, target),
          dataVolume: this.estimateDataVolume(entity, target),
          latency: this.estimateLatency(entity, target),
          tags: ['flow', 'data', 'process'],
          properties: {
            flowType: this.determineFlowType(entity, target),
            protocol: this.inferProtocol(entity, target),
          },
        },
        crossDomain: entity.domain !== target.domain,
        crossLayer: entity.layer !== target.layer,
        createdAt: new Date(),
        lastModified: new Date(),
      });
    }
  }

  // Create interface relationships
  private async createInterfaceRelationships(
    entity: EntityNode,
    entities: EntityNode[],
    relationships: EnhancedRelationship[]
  ): Promise<void> {
    // Parse interface connections from metadata
    const interfaces = this.parseInterfaces(entity);
    const entityMap = new Map(entities.map(e => [e.id, e]));

    for (const interfaceId of interfaces) {
      if (entityMap.has(interfaceId)) {
        const targetEntity = entityMap.get(interfaceId)!;
        relationships.push({
          id: `int_${entity.id}_${interfaceId}`,
          sourceId: entity.id,
          targetId: interfaceId,
          category: RelationshipCategory.INTERFACE,
          type: 'interfaces_with',
          direction: RelationshipDirection.BIDIRECTIONAL,
          strength: RelationshipStrength.HIGH,
          weight: 0.8,
          metadata: {
            description: `${entity.name} interfaces with ${targetEntity.name}`,
            protocol: this.inferProtocol(entity, targetEntity),
            tags: ['interface', 'api', 'integration'],
            properties: {
              interfaceType: 'api',
              bidirectional: true,
            },
          },
          crossDomain: entity.domain !== targetEntity.domain,
          crossLayer: entity.layer !== targetEntity.layer,
          createdAt: new Date(),
          lastModified: new Date(),
        });
      }
    }
  }

  // Build hierarchical trees from flat entities
  private async buildHierarchicalTrees(
    entities: EntityNode[],
    relationships: EnhancedRelationship[]
  ): Promise<TreeNode[]> {
    const entityMap = new Map(entities.map(e => [e.id, e]));
    const treeNodeMap = new Map<string, TreeNode>();
    const trees: TreeNode[] = [];

    // Create tree nodes for all entities
    entities.forEach(entity => {
      const hierarchicalRelationships = relationships.filter(
        r => (r.sourceId === entity.id || r.targetId === entity.id) && 
             r.category === RelationshipCategory.HIERARCHICAL
      );

      treeNodeMap.set(entity.id, {
        entity,
        children: [],
        depth: 0,
        path: [],
        relationships: hierarchicalRelationships,
        metrics: {
          childCount: 0,
          descendantCount: 0,
          complexityScore: 0,
          criticalityScore: 0,
        },
      });
    });

    // Build parent-child relationships
    entities.forEach(entity => {
      if (entity.parentId && treeNodeMap.has(entity.parentId) && treeNodeMap.has(entity.id)) {
        const parentNode = treeNodeMap.get(entity.parentId)!;
        const childNode = treeNodeMap.get(entity.id)!;
        
        parentNode.children.push(childNode);
        childNode.parent = parentNode;
      }
    });

    // Find root nodes and calculate metrics
    treeNodeMap.forEach(node => {
      if (!node.parent) {
        trees.push(node);
      }
      this.calculateTreeMetrics(node);
    });

    // Sort trees by complexity score
    trees.sort((a, b) => b.metrics.complexityScore - a.metrics.complexityScore);

    return trees;
  }

  // Build adjacency list for graph operations
  private buildAdjacencyList(entities: EntityNode[], relationships: EnhancedRelationship[]): AdjacencyList {
    const adjacencyList: AdjacencyList = {};

    // Initialize adjacency list for all entities
    entities.forEach(entity => {
      adjacencyList[entity.id] = {
        outgoing: [],
        incoming: [],
        neighbors: [],
        degree: 0,
        inDegree: 0,
        outDegree: 0,
      };
    });

    // Populate adjacency list with relationships
    relationships.forEach(relationship => {
      const sourceList = adjacencyList[relationship.sourceId];
      const targetList = adjacencyList[relationship.targetId];

      if (sourceList && targetList) {
        sourceList.outgoing.push(relationship);
        targetList.incoming.push(relationship);

        // Add to neighbors if not already present
        if (!sourceList.neighbors.includes(relationship.targetId)) {
          sourceList.neighbors.push(relationship.targetId);
        }
        if (!targetList.neighbors.includes(relationship.sourceId)) {
          targetList.neighbors.push(relationship.sourceId);
        }

        // Update degrees
        sourceList.outDegree++;
        targetList.inDegree++;
      }
    });

    // Calculate total degrees
    Object.values(adjacencyList).forEach(nodeData => {
      nodeData.degree = nodeData.inDegree + nodeData.outDegree;
    });

    return adjacencyList;
  }

  // Track cross-domain relationships
  private trackCrossDomainRelationships(
    relationships: EnhancedRelationship[],
    entities: EntityNode[]
  ): CrossDomainRelationship[] {
    const entityMap = new Map(entities.map(e => [e.id, e]));
    const crossDomainMap = new Map<string, CrossDomainRelationship>();

    relationships.forEach(relationship => {
      if (relationship.crossDomain) {
        const sourceEntity = entityMap.get(relationship.sourceId);
        const targetEntity = entityMap.get(relationship.targetId);

        if (sourceEntity && targetEntity) {
          const key = `${sourceEntity.domain}_${targetEntity.domain}`;
          
          if (!crossDomainMap.has(key)) {
            crossDomainMap.set(key, {
              sourceDomain: sourceEntity.domain,
              targetDomain: targetEntity.domain,
              relationships: [],
              strength: 0,
              count: 0,
              entityPairs: [],
            });
          }

          const crossDomainRel = crossDomainMap.get(key)!;
          crossDomainRel.relationships.push(relationship);
          crossDomainRel.count++;
          crossDomainRel.strength += relationship.weight;
          crossDomainRel.entityPairs.push({
            sourceEntity,
            targetEntity,
            relationship,
          });
        }
      }
    });

    return Array.from(crossDomainMap.values());
  }

  // Helper methods for relationship analysis
  private parseDependencies(entity: EntityNode): string[] {
    // Parse dependencies from various metadata fields
    const dependencies: string[] = [];
    
    // From properties
    if (entity.metadata.properties.dependencies) {
      const deps = String(entity.metadata.properties.dependencies).split(',');
      dependencies.push(...deps.map(d => d.trim()).filter(d => d.length > 0));
    }

    return dependencies;
  }

  private parseInterfaces(entity: EntityNode): string[] {
    // Parse interface connections from metadata
    const interfaces: string[] = [];
    
    if (entity.metadata.properties.interfaces) {
      const ints = String(entity.metadata.properties.interfaces).split(',');
      interfaces.push(...ints.map(i => i.trim()).filter(i => i.length > 0));
    }

    return interfaces;
  }

  private calculateDependencyStrength(source: EntityNode, target: EntityNode): RelationshipStrength {
    // Calculate dependency strength based on criticality and complexity
    const sourceCriticality = this.getCriticalityScore(source.metadata.criticality);
    const targetCriticality = this.getCriticalityScore(target.metadata.criticality);
    
    const averageScore = (sourceCriticality + targetCriticality) / 2;
    
    if (averageScore >= 0.8) return RelationshipStrength.CRITICAL;
    if (averageScore >= 0.6) return RelationshipStrength.HIGH;
    if (averageScore >= 0.4) return RelationshipStrength.MEDIUM;
    if (averageScore >= 0.2) return RelationshipStrength.LOW;
    return RelationshipStrength.WEAK;
  }

  private getCriticalityScore(criticality: string): number {
    const scores: Record<string, number> = {
      'CRITICAL': 1.0,
      'HIGH': 0.8,
      'MEDIUM': 0.6,
      'LOW': 0.4,
      'NONE': 0.2,
    };
    return scores[criticality] || 0.5;
  }

  private findPotentialInfluences(
    entity: EntityNode,
    entities: EntityNode[],
    reverseLookups: ReverseLookupTables
  ): EntityNode[] {
    const influences: EntityNode[] = [];
    
    // Same domain, different layers
    const sameDomainEntities = reverseLookups.byDomain.get(entity.domain) || [];
    sameDomainEntities.forEach(id => {
      const targetEntity = entities.find(e => e.id === id);
      if (targetEntity && targetEntity.layer !== entity.layer) {
        influences.push(targetEntity);
      }
    });

    // Cross-domain based on related functionality
    entities.forEach(targetEntity => {
      if (targetEntity.domain !== entity.domain && 
          this.hasRelatedFunctionality(entity, targetEntity)) {
        influences.push(targetEntity);
      }
    });

    return influences;
  }

  private hasRelatedFunctionality(entity1: EntityNode, entity2: EntityNode): boolean {
    // Check for related functionality based on tags, types, or business functions
    const entity1Tags = new Set(entity1.metadata.tags);
    const entity2Tags = new Set(entity2.metadata.tags);
    
    // Check for common tags
    const commonTags = [...entity1Tags].filter(tag => entity2Tags.has(tag));
    if (commonTags.length > 0) return true;

    // Check for related types
    const relatedTypes = ['application', 'service', 'database', 'api'];
    if (relatedTypes.includes(entity1.type.toLowerCase()) && 
        relatedTypes.includes(entity2.type.toLowerCase())) {
      return true;
    }

    return false;
  }

  private calculateInfluenceStrength(source: EntityNode, target: EntityNode): number {
    let strength = 0;

    // Layer influence (strategic influences tactical, etc.)
    const layerInfluence = this.getLayerInfluenceScore(source.layer, target.layer);
    strength += layerInfluence * 0.4;

    // Domain relationship
    const domainRelation = this.getDomainRelationScore(source.domain, target.domain);
    strength += domainRelation * 0.3;

    // Criticality influence
    const criticalityInfluence = this.getCriticalityScore(source.metadata.criticality);
    strength += criticalityInfluence * 0.3;

    return Math.min(strength, 1.0);
  }

  private getLayerInfluenceScore(sourceLayer: LayerType, targetLayer: LayerType): number {
    const influence: Record<string, number> = {
      [`${LayerType.STRATEGIC}_${LayerType.TACTICAL}`]: 0.9,
      [`${LayerType.STRATEGIC}_${LayerType.OPERATIONAL}`]: 0.7,
      [`${LayerType.STRATEGIC}_${LayerType.CROSS_CUTTING}`]: 0.5,
      [`${LayerType.TACTICAL}_${LayerType.OPERATIONAL}`]: 0.8,
      [`${LayerType.TACTICAL}_${LayerType.CROSS_CUTTING}`]: 0.6,
      [`${LayerType.OPERATIONAL}_${LayerType.CROSS_CUTTING}`]: 0.7,
    };

    return influence[`${sourceLayer}_${targetLayer}`] || 0.3;
  }

  private getDomainRelationScore(sourceDomain: DomainType, targetDomain: DomainType): number {
    // Define domain relationships
    const highRelation = [
      [`${DomainType.BUSINESS}`, `${DomainType.APPLICATION}`],
      [`${DomainType.APPLICATION}`, `${DomainType.DATA}`],
      [`${DomainType.APPLICATION}`, `${DomainType.TECHNOLOGY}`],
      [`${DomainType.TECHNOLOGY}`, `${DomainType.INFRASTRUCTURE}`],
      [`${DomainType.SECURITY}`, `${DomainType.INFRASTRUCTURE}`],
    ];

    const relationKey = `${sourceDomain}_${targetDomain}`;
    if (highRelation.some(([s, t]) => `${s}_${t}` === relationKey || `${t}_${s}` === relationKey)) {
      return 0.8;
    }

    return 0.4; // Default medium relation
  }

  private mapInfluenceStrength(score: number): RelationshipStrength {
    if (score >= 0.8) return RelationshipStrength.CRITICAL;
    if (score >= 0.6) return RelationshipStrength.HIGH;
    if (score >= 0.4) return RelationshipStrength.MEDIUM;
    if (score >= 0.2) return RelationshipStrength.LOW;
    return RelationshipStrength.WEAK;
  }

  private determineInfluenceType(source: EntityNode, target: EntityNode): string {
    if (source.layer === LayerType.STRATEGIC) return 'strategic_guidance';
    if (source.domain === DomainType.SECURITY) return 'security_constraint';
    if (source.domain === DomainType.GOVERNANCE) return 'governance_policy';
    return 'functional_influence';
  }

  private calculateImpactRadius(source: EntityNode, target: EntityNode): string {
    const criticalityScore = this.getCriticalityScore(source.metadata.criticality);
    if (criticalityScore >= 0.8) return 'high_impact';
    if (criticalityScore >= 0.6) return 'medium_impact';
    return 'low_impact';
  }

  private identifyFlowTargets(entity: EntityNode, entities: EntityNode[]): EntityNode[] {
    // Identify potential flow targets based on entity type and domain
    const targets: EntityNode[] = [];

    entities.forEach(targetEntity => {
      if (targetEntity.id !== entity.id && this.hasFlowRelationship(entity, targetEntity)) {
        targets.push(targetEntity);
      }
    });

    return targets;
  }

  private hasFlowRelationship(source: EntityNode, target: EntityNode): boolean {
    // Define flow patterns
    const flowPatterns = [
      { sourceType: 'application', targetType: 'database' },
      { sourceType: 'service', targetType: 'service' },
      { sourceType: 'application', targetType: 'api' },
      { sourceDomain: DomainType.BUSINESS, targetDomain: DomainType.APPLICATION },
      { sourceDomain: DomainType.APPLICATION, targetDomain: DomainType.DATA },
    ];

    return flowPatterns.some(pattern => {
      return (
        (pattern.sourceType && source.type.toLowerCase().includes(pattern.sourceType) &&
         pattern.targetType && target.type.toLowerCase().includes(pattern.targetType)) ||
        (pattern.sourceDomain && source.domain === pattern.sourceDomain &&
         pattern.targetDomain && target.domain === pattern.targetDomain)
      );
    });
  }

  private determineFlowType(source: EntityNode, target: EntityNode): string {
    if (source.domain === DomainType.DATA || target.domain === DomainType.DATA) return 'data_flow';
    if (source.domain === DomainType.PROCESS || target.domain === DomainType.PROCESS) return 'process_flow';
    if (source.type.includes('api') || target.type.includes('api')) return 'api_flow';
    return 'information_flow';
  }

  private estimateFlowFrequency(source: EntityNode, target: EntityNode): string {
    const sourceCriticality = this.getCriticalityScore(source.metadata.criticality);
    if (sourceCriticality >= 0.8) return 'high_frequency';
    if (sourceCriticality >= 0.6) return 'medium_frequency';
    return 'low_frequency';
  }

  private estimateDataVolume(source: EntityNode, target: EntityNode): string {
    if (source.domain === DomainType.DATA || target.domain === DomainType.DATA) return 'high_volume';
    if (source.domain === DomainType.ANALYTICS || target.domain === DomainType.ANALYTICS) return 'high_volume';
    return 'medium_volume';
  }

  private estimateLatency(source: EntityNode, target: EntityNode): string {
    if (source.metadata.criticality === 'CRITICAL' || target.metadata.criticality === 'CRITICAL') {
      return 'low_latency';
    }
    return 'medium_latency';
  }

  private inferProtocol(source: EntityNode, target: EntityNode): string {
    if (source.type.includes('api') || target.type.includes('api')) return 'REST/HTTP';
    if (source.domain === DomainType.DATA || target.domain === DomainType.DATA) return 'SQL/JDBC';
    if (source.type.includes('service') || target.type.includes('service')) return 'gRPC/HTTP2';
    return 'HTTP/HTTPS';
  }

  private assessBusinessValue(source: EntityNode, target: EntityNode): string {
    const avgCriticality = (
      this.getCriticalityScore(source.metadata.criticality) +
      this.getCriticalityScore(target.metadata.criticality)
    ) / 2;

    if (avgCriticality >= 0.8) return 'high_value';
    if (avgCriticality >= 0.6) return 'medium_value';
    return 'low_value';
  }

  private assessTechnicalComplexity(source: EntityNode, target: EntityNode): string {
    // Assess based on complexity and cross-domain nature
    if (source.domain !== target.domain && source.layer !== target.layer) return 'high_complexity';
    if (source.domain !== target.domain || source.layer !== target.layer) return 'medium_complexity';
    return 'low_complexity';
  }

  private assessRiskLevel(source: EntityNode, target: EntityNode): string {
    const sourceCriticality = this.getCriticalityScore(source.metadata.criticality);
    const targetCriticality = this.getCriticalityScore(target.metadata.criticality);
    
    if (sourceCriticality >= 0.8 || targetCriticality >= 0.8) return 'high_risk';
    if (sourceCriticality >= 0.6 || targetCriticality >= 0.6) return 'medium_risk';
    return 'low_risk';
  }

  private deduplicateRelationships(relationships: EnhancedRelationship[]): EnhancedRelationship[] {
    const uniqueRelationships = new Map<string, EnhancedRelationship>();

    relationships.forEach(rel => {
      const key = `${rel.sourceId}_${rel.targetId}_${rel.category}_${rel.type}`;
      if (!uniqueRelationships.has(key)) {
        uniqueRelationships.set(key, rel);
      }
    });

    return Array.from(uniqueRelationships.values());
  }

  private calculateTreeMetrics(node: TreeNode): void {
    // Calculate child count
    node.metrics.childCount = node.children.length;

    // Calculate descendant count recursively
    node.metrics.descendantCount = node.children.reduce((total, child) => {
      this.calculateTreeMetrics(child);
      return total + 1 + child.metrics.descendantCount;
    }, 0);

    // Calculate depth and path
    if (node.parent) {
      node.depth = node.parent.depth + 1;
      node.path = [...node.parent.path, node.entity.id];
    } else {
      node.depth = 0;
      node.path = [node.entity.id];
    }

    // Calculate complexity score
    node.metrics.complexityScore = this.calculateComplexityScore(node);

    // Calculate criticality score
    node.metrics.criticalityScore = this.getCriticalityScore(node.entity.metadata.criticality);
  }

  private calculateComplexityScore(node: TreeNode): number {
    const baseComplexity = this.getCriticalityScore(node.entity.metadata.criticality);
    const childComplexity = node.children.length * 0.1;
    const descendantComplexity = node.metrics.descendantCount * 0.05;
    const relationshipComplexity = node.relationships.length * 0.03;

    return Math.min(baseComplexity + childComplexity + descendantComplexity + relationshipComplexity, 1.0);
  }

  private optimizeDataStructures(trees: TreeNode[], adjacencyList: AdjacencyList): void {
    // Sort children by complexity for better traversal
    const sortChildren = (node: TreeNode) => {
      node.children.sort((a, b) => b.metrics.complexityScore - a.metrics.complexityScore);
      node.children.forEach(sortChildren);
    };

    trees.forEach(sortChildren);

    // Optimize adjacency list by sorting relationships by weight
    Object.values(adjacencyList).forEach(nodeData => {
      nodeData.outgoing.sort((a, b) => b.weight - a.weight);
      nodeData.incoming.sort((a, b) => b.weight - a.weight);
    });
  }

  private calculateMetrics(
    entities: EntityNode[],
    relationships: EnhancedRelationship[],
    trees: TreeNode[],
    crossDomainRelationships: CrossDomainRelationship[],
    processingTime: number
  ): MappingResult['metrics'] {
    const orphanCount = entities.filter(e => !e.parentId && !entities.some(p => p.parentId === e.id)).length;
    const cyclicalRelationships = this.detectCycles(relationships);
    const crossDomainCount = relationships.filter(r => r.crossDomain).length;
    const crossLayerCount = relationships.filter(r => r.crossLayer).length;

    const depths = trees.map(tree => this.getMaxDepth(tree));
    const averageDepth = depths.length > 0 ? depths.reduce((sum, d) => sum + d, 0) / depths.length : 0;
    const maxDepth = depths.length > 0 ? Math.max(...depths) : 0;

    const complexityScore = this.calculateOverallComplexity(entities, relationships, trees);

    return {
      totalEntities: entities.length,
      totalRelationships: relationships.length,
      treeCount: trees.length,
      orphanCount,
      cyclicalRelationships,
      crossDomainCount,
      crossLayerCount,
      averageDepth,
      maxDepth,
      complexityScore,
      processingTime,
    };
  }

  private detectCycles(relationships: EnhancedRelationship[]): number {
    // Simple cycle detection using DFS
    const visited = new Set<string>();
    const recursionStack = new Set<string>();
    const adjacency = new Map<string, string[]>();

    // Build adjacency map
    relationships.forEach(rel => {
      if (!adjacency.has(rel.sourceId)) {
        adjacency.set(rel.sourceId, []);
      }
      adjacency.get(rel.sourceId)!.push(rel.targetId);
    });

    let cycleCount = 0;

    const dfs = (node: string): boolean => {
      visited.add(node);
      recursionStack.add(node);

      const neighbors = adjacency.get(node) || [];
      for (const neighbor of neighbors) {
        if (recursionStack.has(neighbor)) {
          cycleCount++;
          return true;
        }
        if (!visited.has(neighbor) && dfs(neighbor)) {
          return true;
        }
      }

      recursionStack.delete(node);
      return false;
    };

    adjacency.forEach((_, node) => {
      if (!visited.has(node)) {
        dfs(node);
      }
    });

    return cycleCount;
  }

  private getMaxDepth(node: TreeNode): number {
    if (node.children.length === 0) {
      return node.depth;
    }
    return Math.max(...node.children.map(child => this.getMaxDepth(child)));
  }

  private calculateOverallComplexity(
    entities: EntityNode[],
    relationships: EnhancedRelationship[],
    trees: TreeNode[]
  ): number {
    const entityComplexity = entities.length / 1000; // Normalize by expected max
    const relationshipComplexity = relationships.length / 5000; // Normalize by expected max
    const treeComplexity = trees.reduce((sum, tree) => sum + tree.metrics.complexityScore, 0) / trees.length;
    const crossDomainComplexity = relationships.filter(r => r.crossDomain).length / relationships.length;

    return Math.min(
      (entityComplexity + relationshipComplexity + treeComplexity + crossDomainComplexity) / 4,
      1.0
    );
  }

  private validateResults(trees: TreeNode[], relationships: EnhancedRelationship[]): { warnings: string[], errors: string[] } {
    const warnings: string[] = [];
    const errors: string[] = [];

    // Check for orphaned nodes
    const orphanCount = trees.filter(tree => tree.children.length === 0 && tree.depth === 0).length;
    if (orphanCount > 0) {
      warnings.push(`Found ${orphanCount} orphaned entities without parent or children`);
    }

    // Check for cyclical relationships
    const cycles = this.detectCycles(relationships);
    if (cycles > 0) {
      if (this.config.cyclicalRelationshipHandling === 'error') {
        errors.push(`Found ${cycles} cyclical relationships`);
      } else {
        warnings.push(`Found ${cycles} cyclical relationships`);
      }
    }

    // Check for excessive depth
    const maxDepth = Math.max(...trees.map(tree => this.getMaxDepth(tree)));
    if (maxDepth > this.config.maxDepth) {
      warnings.push(`Maximum depth (${maxDepth}) exceeds configured limit (${this.config.maxDepth})`);
    }

    return { warnings, errors };
  }

  private updateProgress(
    progress: MappingProgress,
    percent: number,
    message: string,
    stage?: MappingProgress['stage']
  ): void {
    progress.progress = Math.min(percent, 100);
    progress.message = message;
    if (stage) progress.stage = stage;

    if (this.progressCallback) {
      this.progressCallback({ ...progress });
    }
  }
}

// Utility functions for external use
export const relationshipMapperUtils = {
  // Find shortest path between two entities
  findShortestPath: (
    sourceId: string,
    targetId: string,
    adjacencyList: AdjacencyList
  ): string[] => {
    const queue: Array<{ id: string; path: string[] }> = [{ id: sourceId, path: [sourceId] }];
    const visited = new Set<string>();

    while (queue.length > 0) {
      const { id, path } = queue.shift()!;
      
      if (id === targetId) {
        return path;
      }

      if (visited.has(id)) {
        continue;
      }
      visited.add(id);

      const neighbors = adjacencyList[id]?.neighbors || [];
      neighbors.forEach(neighborId => {
        if (!visited.has(neighborId)) {
          queue.push({ id: neighborId, path: [...path, neighborId] });
        }
      });
    }

    return []; // No path found
  },

  // Get all entities within N degrees of separation
  getEntitiesWithinDegrees: (
    entityId: string,
    degrees: number,
    adjacencyList: AdjacencyList
  ): string[] => {
    const result = new Set<string>();
    const queue: Array<{ id: string; distance: number }> = [{ id: entityId, distance: 0 }];
    const visited = new Set<string>();

    while (queue.length > 0) {
      const { id, distance } = queue.shift()!;
      
      if (visited.has(id) || distance > degrees) {
        continue;
      }
      
      visited.add(id);
      result.add(id);

      if (distance < degrees) {
        const neighbors = adjacencyList[id]?.neighbors || [];
        neighbors.forEach(neighborId => {
          if (!visited.has(neighborId)) {
            queue.push({ id: neighborId, distance: distance + 1 });
          }
        });
      }
    }

    result.delete(entityId); // Remove the starting entity
    return Array.from(result);
  },

  // Calculate centrality measures
  calculateCentrality: (adjacencyList: AdjacencyList): Record<string, number> => {
    const centrality: Record<string, number> = {};
    const totalNodes = Object.keys(adjacencyList).length;

    Object.entries(adjacencyList).forEach(([entityId, nodeData]) => {
      // Degree centrality (normalized)
      centrality[entityId] = nodeData.degree / (totalNodes - 1);
    });

    return centrality;
  },
};

// Export default instance
export const relationshipMapper = new RelationshipMapper(); 