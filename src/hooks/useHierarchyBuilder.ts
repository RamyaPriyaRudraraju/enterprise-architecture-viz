import { useState, useCallback, useEffect } from 'react';
import { EntityNode, LayerType } from '@/types';
import { 
  HierarchyBuilder,
  hierarchyBuilder,
  hierarchyBuilderUtils,
  HierarchyStructure,
  HierarchyProgress,
  HierarchyConfig,
  HierarchyNode,
  LayoutConfig,
  TraversalOptions,
  RestructureOperation
} from '@/services';

interface UseHierarchyBuilderReturn {
  hierarchyStructure: HierarchyStructure | null;
  isBuilding: boolean;
  buildProgress: HierarchyProgress | null;
  error: string | null;
  buildHierarchy: (entities: EntityNode[], config?: Partial<HierarchyConfig>) => Promise<void>;
  restructureHierarchy: (operations: RestructureOperation[]) => Promise<void>;
  clearHierarchy: () => void;
  // Tree navigation methods
  getNodeById: (nodeId: string) => HierarchyNode | undefined;
  getNodesAtLevel: (level: number) => HierarchyNode[];
  getNodesInLayer: (layer: LayerType) => HierarchyNode[];
  getRootNodes: () => HierarchyNode[];
  getLeafNodes: () => HierarchyNode[];
  getCrossCuttingNodes: () => HierarchyNode[];
  // Path and traversal methods
  findPath: (fromId: string, toId: string) => string[];
  getSubtreeNodes: (nodeId: string) => HierarchyNode[];
  traverseHierarchy: (options: TraversalOptions, callback: (node: HierarchyNode, context: any) => void) => void;
  // Layout and positioning methods
  getLayoutDimensions: () => { width: number; height: number } | null;
  getBoundingBox: (nodeIds?: string[]) => { minX: number; maxX: number; minY: number; maxY: number } | null;
  // Metrics and analytics
  getHierarchyMetrics: () => HierarchyStructure['forestMetrics'] | null;
  getLayerMetrics: (layer: LayerType) => any | null;
  // Utility methods
  exportHierarchyData: () => any;
  validateHierarchy: () => string[];
}

export const useHierarchyBuilder = (): UseHierarchyBuilderReturn => {
  const [hierarchyStructure, setHierarchyStructure] = useState<HierarchyStructure | null>(null);
  const [isBuilding, setIsBuilding] = useState(false);
  const [buildProgress, setBuildProgress] = useState<HierarchyProgress | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [builder, setBuilder] = useState<HierarchyBuilder | null>(null);

  // Initialize hierarchy builder
  useEffect(() => {
    const defaultBuilder = new HierarchyBuilder({
      enableCaching: true,
      enableOptimization: true,
    });
    setBuilder(defaultBuilder);
  }, []);

  // Build hierarchy from entities
  const buildHierarchy = useCallback(async (
    entities: EntityNode[], 
    config?: Partial<HierarchyConfig>
  ) => {
    if (!builder) {
      setError('Hierarchy builder not initialized');
      return;
    }

    setIsBuilding(true);
    setError(null);
    setBuildProgress(null);

    try {
      // Create new builder instance with custom config if provided
      const activeBuilder = config 
        ? new HierarchyBuilder(config)
        : builder;

      // Set up progress tracking
      activeBuilder.setProgressCallback((progress: HierarchyProgress) => {
        setBuildProgress(progress);
      });

      // Build hierarchy structure
      const result = await activeBuilder.buildHierarchy(entities);
      
      setHierarchyStructure(result);
      
      // Log summary for debugging
      console.log('Hierarchy building completed:', {
        totalNodes: result.forestMetrics.totalNodes,
        totalTrees: result.forestMetrics.totalTrees,
        maxDepth: result.forestMetrics.maxDepth,
        totalLayers: result.forestMetrics.totalLayers,
        crossCuttingCount: result.forestMetrics.crossCuttingCount,
        overallBalance: result.forestMetrics.overallBalance,
      });

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown hierarchy building error';
      setError(errorMessage);
      console.error('Hierarchy building failed:', err);
    } finally {
      setIsBuilding(false);
      setBuildProgress(null);
    }
  }, [builder]);

  // Restructure existing hierarchy
  const restructureHierarchy = useCallback(async (operations: RestructureOperation[]) => {
    if (!hierarchyStructure || !builder) {
      setError('No hierarchy structure available for restructuring');
      return;
    }

    setIsBuilding(true);
    setError(null);

    try {
      const updatedStructure = await builder.restructureHierarchy(hierarchyStructure, operations);
      setHierarchyStructure(updatedStructure);
      
      console.log('Hierarchy restructuring completed:', {
        operations: operations.length,
        totalNodes: updatedStructure.forestMetrics.totalNodes,
      });

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown restructuring error';
      setError(errorMessage);
      console.error('Hierarchy restructuring failed:', err);
    } finally {
      setIsBuilding(false);
    }
  }, [hierarchyStructure, builder]);

  // Clear hierarchy structure
  const clearHierarchy = useCallback(() => {
    setHierarchyStructure(null);
    setError(null);
    setBuildProgress(null);
  }, []);

  // Get node by ID
  const getNodeById = useCallback((nodeId: string): HierarchyNode | undefined => {
    if (!hierarchyStructure) return undefined;
    return hierarchyBuilderUtils.findNode(hierarchyStructure, nodeId);
  }, [hierarchyStructure]);

  // Get all nodes at a specific level
  const getNodesAtLevel = useCallback((level: number): HierarchyNode[] => {
    if (!hierarchyStructure) return [];
    return hierarchyBuilderUtils.getNodesAtLevel(hierarchyStructure, level);
  }, [hierarchyStructure]);

  // Get all nodes in a specific layer
  const getNodesInLayer = useCallback((layer: LayerType): HierarchyNode[] => {
    if (!hierarchyStructure) return [];
    return hierarchyBuilderUtils.getNodesInLayer(hierarchyStructure, layer);
  }, [hierarchyStructure]);

  // Get root nodes
  const getRootNodes = useCallback((): HierarchyNode[] => {
    if (!hierarchyStructure) return [];
    return hierarchyStructure.rootNodes;
  }, [hierarchyStructure]);

  // Get leaf nodes
  const getLeafNodes = useCallback((): HierarchyNode[] => {
    if (!hierarchyStructure) return [];
    return Array.from(hierarchyStructure.allNodes.values()).filter((node: HierarchyNode) => node.metadata.isLeaf);
  }, [hierarchyStructure]);

  // Get cross-cutting nodes
  const getCrossCuttingNodes = useCallback((): HierarchyNode[] => {
    if (!hierarchyStructure) return [];
    return hierarchyStructure.crossCuttingNodes;
  }, [hierarchyStructure]);

  // Find path between two nodes
  const findPath = useCallback((fromId: string, toId: string): string[] => {
    if (!hierarchyStructure) return [];
    return hierarchyBuilderUtils.findPath(hierarchyStructure, fromId, toId);
  }, [hierarchyStructure]);

  // Get subtree nodes
  const getSubtreeNodes = useCallback((nodeId: string): HierarchyNode[] => {
    if (!hierarchyStructure) return [];
    const node = hierarchyBuilderUtils.findNode(hierarchyStructure, nodeId);
    if (!node) return [];
    return hierarchyBuilderUtils.getSubtreeNodes(node);
  }, [hierarchyStructure]);

  // Traverse hierarchy
  const traverseHierarchy = useCallback((
    options: TraversalOptions,
    callback: (node: HierarchyNode, context: any) => void
  ) => {
    if (!hierarchyStructure || !builder) return;
    builder.traverseHierarchy(hierarchyStructure, options, callback);
  }, [hierarchyStructure, builder]);

  // Get layout dimensions
  const getLayoutDimensions = useCallback((): { width: number; height: number } | null => {
    if (!hierarchyStructure) return null;
    return {
      width: hierarchyStructure.layoutDimensions.totalWidth,
      height: hierarchyStructure.layoutDimensions.totalHeight,
    };
  }, [hierarchyStructure]);

  // Get bounding box for nodes
  const getBoundingBox = useCallback((nodeIds?: string[]) => {
    if (!hierarchyStructure) return null;

    const nodes = nodeIds
      ? nodeIds.map(id => hierarchyStructure.allNodes.get(id)).filter((node): node is HierarchyNode => node !== undefined)
      : Array.from(hierarchyStructure.allNodes.values());

    if (nodes.length === 0) return null;

    return hierarchyBuilderUtils.calculateBoundingBox(nodes);
  }, [hierarchyStructure]);

  // Get hierarchy metrics
  const getHierarchyMetrics = useCallback((): HierarchyStructure['forestMetrics'] | null => {
    if (!hierarchyStructure) return null;
    return hierarchyStructure.forestMetrics;
  }, [hierarchyStructure]);

  // Get layer metrics
  const getLayerMetrics = useCallback((layer: LayerType): any | null => {
    if (!hierarchyStructure) return null;
    const layerHierarchy = hierarchyStructure.layers.get(layer);
    return layerHierarchy ? layerHierarchy.metrics : null;
  }, [hierarchyStructure]);

  // Export hierarchy data
  const exportHierarchyData = useCallback(() => {
    if (!hierarchyStructure) return null;

    return {
      metadata: {
        totalNodes: hierarchyStructure.forestMetrics.totalNodes,
        totalTrees: hierarchyStructure.forestMetrics.totalTrees,
        exportDate: new Date().toISOString(),
      },
      layers: Array.from(hierarchyStructure.layers.entries()).map(([layer, hierarchy]) => ({
        layer,
        nodeCount: hierarchy.nodes.length,
        rootCount: hierarchy.rootNodes.length,
        depth: hierarchy.depth,
        metrics: hierarchy.metrics,
      })),
      nodes: Array.from(hierarchyStructure.allNodes.values()).map(node => ({
        id: node.id,
        entityName: node.entity.name,
        layer: node.layer,
        level: node.level,
        depth: node.depth,
        position: node.position,
        isRoot: node.metadata.isRoot,
        isLeaf: node.metadata.isLeaf,
        isCrossCutting: node.metadata.isCrossCutting,
        childrenIds: node.children.map(child => child.id),
        parentId: node.parent?.id,
        importance: node.visualProperties.importance,
        complexity: node.visualProperties.complexity,
      })),
      layoutDimensions: hierarchyStructure.layoutDimensions,
      forestMetrics: hierarchyStructure.forestMetrics,
    };
  }, [hierarchyStructure]);

  // Validate hierarchy
  const validateHierarchy = useCallback((): string[] => {
    if (!hierarchyStructure) return ['No hierarchy structure available'];

    const warnings: string[] = [];

    // Check for orphaned nodes
    const orphanedNodes = Array.from(hierarchyStructure.allNodes.values()).filter(
      node => !node.metadata.isRoot && !node.parent
    );
    if (orphanedNodes.length > 0) {
      warnings.push(`Found ${orphanedNodes.length} orphaned nodes`);
    }

    // Check for imbalanced trees
    const imbalancedTrees = hierarchyStructure.rootNodes.filter(tree => {
      // Simple balance check: if any child subtree is more than 3x larger than siblings
      if (tree.children.length < 2) return false;
      
      const childSizes = tree.children.map(child => 
        hierarchyBuilderUtils.getSubtreeNodes(child).length
      );
      const maxSize = Math.max(...childSizes);
      const minSize = Math.min(...childSizes);
      
      return maxSize > minSize * 3;
    });
    if (imbalancedTrees.length > 0) {
      warnings.push(`Found ${imbalancedTrees.length} imbalanced trees`);
    }

    // Check for excessive depth
    if (hierarchyStructure.forestMetrics.maxDepth > 8) {
      warnings.push(`Maximum depth (${hierarchyStructure.forestMetrics.maxDepth}) may affect visualization performance`);
    }

    // Check layer distribution
    const layerCounts = new Map<LayerType, number>();
    hierarchyStructure.allNodes.forEach(node => {
      layerCounts.set(node.layer, (layerCounts.get(node.layer) || 0) + 1);
    });

    const emptylayers = [LayerType.STRATEGIC, LayerType.TACTICAL, LayerType.OPERATIONAL, LayerType.CROSS_CUTTING]
      .filter(layer => !layerCounts.has(layer) || layerCounts.get(layer) === 0);
    if (emptylayers.length > 0) {
      warnings.push(`Empty layers detected: ${emptylayers.join(', ')}`);
    }

    return warnings;
  }, [hierarchyStructure]);

  return {
    hierarchyStructure,
    isBuilding,
    buildProgress,
    error,
    buildHierarchy,
    restructureHierarchy,
    clearHierarchy,
    getNodeById,
    getNodesAtLevel,
    getNodesInLayer,
    getRootNodes,
    getLeafNodes,
    getCrossCuttingNodes,
    findPath,
    getSubtreeNodes,
    traverseHierarchy,
    getLayoutDimensions,
    getBoundingBox,
    getHierarchyMetrics,
    getLayerMetrics,
    exportHierarchyData,
    validateHierarchy,
  };
}; 

export default useHierarchyBuilder; 