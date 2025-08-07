import { useState, useCallback, useEffect } from 'react';
import { EntityNode } from '@/types';
import { 
  relationshipMapper,
  RelationshipMapper,
  relationshipMapperUtils,
  MappingResult,
  MappingProgress,
  MappingConfig
} from '@/services';

interface UseRelationshipMappingReturn {
  mappingResult: MappingResult | null;
  isMapping: boolean;
  mappingProgress: MappingProgress | null;
  error: string | null;
  mapRelationships: (entities: EntityNode[], config?: Partial<MappingConfig>) => Promise<void>;
  clearMapping: () => void;
  getMostConnectedEntities: (limit?: number) => Array<{ entityId: string; connections: number }>;
  getCrossDomainConnections: () => Array<{ source: string; target: string; count: number }>;
  findShortestPath: (sourceId: string, targetId: string) => string[];
  getEntityNeighbors: (entityId: string, degrees?: number) => string[];
  getTreeRoots: () => EntityNode[];
  getOrphanedEntities: () => EntityNode[];
}

export const useRelationshipMapping = (): UseRelationshipMappingReturn => {
  const [mappingResult, setMappingResult] = useState<MappingResult | null>(null);
  const [isMapping, setIsMapping] = useState(false);
  const [mappingProgress, setMappingProgress] = useState<MappingProgress | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [mapper, setMapper] = useState<RelationshipMapper | null>(null);

  // Initialize mapper
  useEffect(() => {
    const defaultMapper = new RelationshipMapper({
      enableCaching: true,
      enableParallelProcessing: true,
      enableMetrics: true,
    });
    setMapper(defaultMapper);
  }, []);

  // Map relationships from entities (FK Integration only)
  const mapRelationships = useCallback(async (
    entities: EntityNode[], 
    config?: Partial<MappingConfig>
  ) => {
    if (!mapper) {
      setError('Relationship mapper not initialized');
      return;
    }

    setIsMapping(true);
    setError(null);
    setMappingProgress(null);

    try {
      console.log('🔍 [FK Integration Only] Starting relationship mapping with FK Integration relationships only');
      
      // Create a simplified result with only FK Integration relationships
      const fkIntegrationRelationships: any[] = [];
      const entityMap = new Map(entities.map(e => [e.id, e]));
      
      // Process only FK Integration relationships from entity relationships arrays
      for (const entity of entities) {
        if (entity.relationships && Array.isArray(entity.relationships)) {
          console.log(`🔍 [FK Integration Only] Processing entity "${entity.name}" with ${entity.relationships.length} FK Integration relationships`);
          
          for (const rel of entity.relationships) {
            const targetEntity = entities.find(e => 
              e.name === rel.targetEntity || e.id === rel.targetEntity
            );
            
            if (targetEntity) {
              console.log(`✅ [FK Integration Only] Found FK Integration relationship: ${entity.name} -> ${targetEntity.name}`);
              fkIntegrationRelationships.push({
                id: rel.id,
                sourceId: entity.id,
                targetId: targetEntity.id,
                category: 'ASSOCIATION',
                type: rel.type || 'many-to-one',
                direction: 'UNIDIRECTIONAL',
                strength: 'MEDIUM',
                weight: 0.5,
                metadata: {
                  description: rel.description || `References ${targetEntity.name}`,
                  tags: ['fk-integration'],
                  properties: {
                    sourceField: rel.sourceField,
                    targetField: rel.targetField,
                    lineThickness: rel.lineThickness,
                    color: rel.color,
                    strength: rel.strength,
                    direction: rel.direction
                  }
                },
                crossDomain: entity.domain !== targetEntity.domain,
                crossLayer: entity.layer !== targetEntity.layer,
                createdAt: new Date(),
                lastModified: new Date()
              });
            }
          }
        }
      }
      
      // Create simplified mapping result with only FK Integration relationships
      const result: MappingResult = {
        trees: [], // No hierarchical trees for FK Integration only
        flatEntities: entities,
        relationships: fkIntegrationRelationships,
        adjacencyList: {}, // Will be built from FK Integration relationships only
        crossDomainRelationships: [],
        reverseLookups: {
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
          influenceGraph: new Map()
        },
        metrics: {
          totalEntities: entities.length,
          totalRelationships: fkIntegrationRelationships.length,
          treeCount: 0,
          orphanCount: entities.length,
          cyclicalRelationships: 0,
          crossDomainCount: fkIntegrationRelationships.filter(r => r.crossDomain).length,
          crossLayerCount: fkIntegrationRelationships.filter(r => r.crossLayer).length,
          averageDepth: 0,
          maxDepth: 0,
          complexityScore: 0,
          processingTime: 0
        },
        warnings: [],
        errors: []
      };
      
      setMappingResult(result);
      
      // Log summary for debugging
      console.log('🔍 [FK Integration Only] Relationship mapping completed:', {
        totalEntities: result.metrics.totalEntities,
        totalRelationships: result.metrics.totalRelationships,
        fkIntegrationCount: fkIntegrationRelationships.length,
        crossDomainCount: result.metrics.crossDomainCount,
      });

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown mapping error';
      setError(errorMessage);
      console.error('FK Integration relationship mapping failed:', err);
    } finally {
      setIsMapping(false);
      setMappingProgress(null);
    }
  }, [mapper]);

  // Clear mapping results
  const clearMapping = useCallback(() => {
    setMappingResult(null);
    setError(null);
    setMappingProgress(null);
  }, []);

  // Get most connected entities (highest degree)
  const getMostConnectedEntities = useCallback((limit: number = 10) => {
    if (!mappingResult) return [];

    return Object.entries(mappingResult.adjacencyList)
      .map(([entityId, nodeData]) => ({
        entityId,
        connections: nodeData.degree,
      }))
      .sort((a, b) => b.connections - a.connections)
      .slice(0, limit);
  }, [mappingResult]);

  // Get cross-domain connections summary
  const getCrossDomainConnections = useCallback(() => {
    if (!mappingResult) return [];

    return mappingResult.crossDomainRelationships.map(crossDomain => ({
      source: crossDomain.sourceDomain,
      target: crossDomain.targetDomain,
      count: crossDomain.count,
    }));
  }, [mappingResult]);

  // Find shortest path between entities
  const findShortestPath = useCallback((sourceId: string, targetId: string): string[] => {
    if (!mappingResult) return [];

    return relationshipMapperUtils.findShortestPath(
      sourceId,
      targetId,
      mappingResult.adjacencyList
    );
  }, [mappingResult]);

  // Get entity neighbors within specified degrees
  const getEntityNeighbors = useCallback((entityId: string, degrees: number = 1): string[] => {
    if (!mappingResult) return [];

    return relationshipMapperUtils.getEntitiesWithinDegrees(
      entityId,
      degrees,
      mappingResult.adjacencyList
    );
  }, [mappingResult]);

  // Get root entities (entities without parents)
  const getTreeRoots = useCallback((): EntityNode[] => {
    if (!mappingResult) return [];

    return mappingResult.trees.map(tree => tree.entity);
  }, [mappingResult]);

  // Get orphaned entities (no parents, no children)
  const getOrphanedEntities = useCallback((): EntityNode[] => {
    if (!mappingResult) return [];

    const entitiesWithRelationships = new Set<string>();
    
    // Collect all entities that have any relationships
    mappingResult.relationships.forEach(rel => {
      entitiesWithRelationships.add(rel.sourceId);
      entitiesWithRelationships.add(rel.targetId);
    });

    // Find entities without any relationships
    return mappingResult.flatEntities.filter(entity => 
      !entitiesWithRelationships.has(entity.id)
    );
  }, [mappingResult]);

  return {
    mappingResult,
    isMapping,
    mappingProgress,
    error,
    mapRelationships,
    clearMapping,
    getMostConnectedEntities,
    getCrossDomainConnections,
    findShortestPath,
    getEntityNeighbors,
    getTreeRoots,
    getOrphanedEntities,
  };
}; 

export default useRelationshipMapping; 