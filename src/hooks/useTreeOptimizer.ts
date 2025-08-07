import { useCallback, useState, useEffect, useMemo } from 'react';
import { TreeOptimizer, treeOptimizerUtils } from '@/services/treeOptimizer';
import { EntityNode } from '@/types';
import type { 
  OptimizedNode, 
  LayoutAlgorithm, 
  OptimizationConfig, 
  ViewportConfig, 
  OptimizationResult, 
  OptimizationProgress 
} from '@/types';

interface UseTreeOptimizerReturn {
  // State
  optimizationResult: OptimizationResult | null;
  isOptimizing: boolean;
  optimizationProgress: OptimizationProgress | null;
  error: string | null;
  viewport: ViewportConfig;
  
  // Optimization methods
  optimizeTree: (entities: EntityNode[], rootIds?: string[], config?: Partial<OptimizationConfig>) => Promise<void>;
  clearOptimization: () => void;
  reoptimize: () => Promise<void>;
  
  // Layout algorithm methods
  setLayoutAlgorithm: (algorithm: LayoutAlgorithm) => Promise<void>;
  getAvailableAlgorithms: () => LayoutAlgorithm[];
  getOptimalAlgorithm: (nodeCount: number, hasHierarchy: boolean) => LayoutAlgorithm;
  
  // Viewport management
  updateViewport: (viewportUpdate: Partial<ViewportConfig>) => void;
  fitToContent: (padding?: number) => void;
  zoomToNodes: (nodeIds: string[], padding?: number) => void;
  centerOnNode: (nodeId: string) => void;
  
  // Performance optimization
  enableVirtualization: (enabled: boolean) => void;
  setPerformanceMode: (mode: 'quality' | 'balanced' | 'performance') => Promise<void>;
  updateLodThresholds: (thresholds: { high: number; medium: number; low: number }) => void;
  
  // Collision and edge crossing
  resolveCollisions: () => Promise<void>;
  minimizeEdgeCrossings: () => Promise<void>;
  
  // Node visibility and virtualization
  getVisibleNodes: () => OptimizedNode[];
  getVirtualizedNodes: () => OptimizedNode[];
  getNodesInViewport: () => OptimizedNode[];
  updateNodeVisibility: (nodeIds: string[], visible: boolean) => void;
  
  // Analytics and metrics
  getOptimizationMetrics: () => OptimizationResult['optimizationMetrics'] | null;
  getPerformanceMetrics: () => OptimizationResult['performance'] | null;
  getLayoutQuality: () => number;
  getPerformanceRecommendations: () => string[];
  
  // Export and visualization
  exportOptimizedLayout: () => any;
  toVisualizationFormat: () => any;
  
  // Configuration management
  updateConfiguration: (config: Partial<OptimizationConfig>) => void;
  resetConfiguration: () => void;
  getOptimalConfiguration: (nodeCount: number) => Partial<OptimizationConfig>;
  
  // Computed values
  totalNodes: number;
  visibleNodes: number;
  virtualizedNodes: number;
  layoutDimensions: { width: number; height: number } | null;
  recommendedZoom: number;
}

export const useTreeOptimizer = (): UseTreeOptimizerReturn => {
  const [optimizationResult, setOptimizationResult] = useState<OptimizationResult | null>(null);
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [optimizationProgress, setOptimizationProgress] = useState<OptimizationProgress | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [viewport, setViewport] = useState<ViewportConfig>({
    x: 0,
    y: 0,
    width: 1200,
    height: 800,
    zoom: 1.0,
    centerX: 600,
    centerY: 400,
  });
  const [optimizer, setOptimizer] = useState<TreeOptimizer | null>(null);
  const [currentEntities, setCurrentEntities] = useState<EntityNode[]>([]);
  const [currentRootIds, setCurrentRootIds] = useState<string[]>([]);
  const [currentConfig, setCurrentConfig] = useState<Partial<OptimizationConfig>>({});

  // Initialize tree optimizer with error handling
  useEffect(() => {
    try {
      const defaultOptimizer = new TreeOptimizer({
        layout: {
          algorithm: 'hierarchical-top-down' as LayoutAlgorithm,
          nodeSpacing: {
            horizontal: 200,
            vertical: 150,
            radial: 100,
            minimum: 50,
          },
          edgeRouting: {
            style: 'curved' as 'curved',
            curvature: 0.3,
            smoothing: 0.5,
          },
          padding: {
            top: 50,
            bottom: 50,
            left: 50,
            right: 50,
          },
        },
        optimization: {
          enableCollisionDetection: true,
          enableEdgeCrossingMinimization: true,
          enableNodeDistribution: true,
          enableForceSimulation: true,
          maxIterations: 150,
          convergenceThreshold: 0.005,
          performanceMode: 'quality' as 'quality',
        },
        virtualization: {
          enabled: true,
          viewportBuffer: 300,
          lodThresholds: {
            high: 1.0,
            medium: 0.5,
            low: 0.25,
          },
          maxVisibleNodes: 1000,
          priorityBased: true,
        },
        zoom: {
          enableDynamicCalculation: true,
          minZoom: 0.1,
          maxZoom: 5.0,
          fitPadding: 100,
          animationDuration: 500,
          smoothing: true,
        },
        collision: {
          enabled: true,
          detectionRadius: 50,
          resolutionStrength: 0.8,
          separationDistance: 30,
          maxResolutionIterations: 30,
        },
        performance: {
          enableBatching: true,
          batchSize: 100,
          enableCaching: true,
          cacheSize: 1000,
          enableWebWorkers: true,
          frameRateTarget: 60,
        },
      });
      setOptimizer(defaultOptimizer);
    } catch (error) {
      console.error('Failed to initialize TreeOptimizer:', error);
      setError('Failed to initialize tree optimizer');
    }
  }, []);

  // Optimize tree with error handling
  const optimizeTree = useCallback(async (
    entities: EntityNode[],
    rootIds: string[] = [],
    config?: Partial<OptimizationConfig>
  ) => {
    if (!optimizer) {
      setError('Tree optimizer not initialized');
      return;
    }

    setIsOptimizing(true);
    setError(null);
    setOptimizationProgress(null);

    try {
      // Store current parameters for reoptimization
      setCurrentEntities(entities);
      setCurrentRootIds(rootIds);
      if (config) {
        setCurrentConfig(config);
      }

      // Set up progress tracking
      optimizer.setProgressCallback((progress: OptimizationProgress) => {
        setOptimizationProgress(progress);
      });

      // Update optimizer viewport
      optimizer.setViewport(viewport);

      // Optimize tree layout
      const result = await optimizer.optimizeTree(entities, rootIds, config);
      
      setOptimizationResult(result);

      // Update viewport based on optimization result
      if (result.zoomConfiguration.recommendedZoom !== viewport.zoom) {
        setViewport(prev => ({
          ...prev,
          zoom: result.zoomConfiguration.recommendedZoom,
          centerX: result.zoomConfiguration.optimalCenter.x,
          centerY: result.zoomConfiguration.optimalCenter.y,
        }));
      }

      console.log('Tree optimization completed:', {
        totalNodes: result.optimizationMetrics.totalNodes,
        visibleNodes: result.optimizationMetrics.visibleNodes,
        virtualizedNodes: result.optimizationMetrics.virtualizedNodes,
        collisions: result.optimizationMetrics.collisionCount,
        crossings: result.optimizationMetrics.edgeCrossings,
        processingTime: result.optimizationMetrics.processingTime,
        layoutQuality: treeOptimizerUtils.calculateLayoutQuality(result),
      });

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown optimization error';
      setError(errorMessage);
      console.error('Tree optimization failed:', err);
    } finally {
      setIsOptimizing(false);
      setOptimizationProgress(null);
    }
  }, [optimizer, viewport]);

  // Clear optimization
  const clearOptimization = useCallback(() => {
    setOptimizationResult(null);
    setError(null);
    setOptimizationProgress(null);
    setCurrentEntities([]);
    setCurrentRootIds([]);
    setCurrentConfig({});
  }, []);

  // Reoptimize with current parameters
  const reoptimize = useCallback(async () => {
    if (currentEntities.length > 0) {
      await optimizeTree(currentEntities, currentRootIds, currentConfig);
    }
  }, [optimizeTree, currentEntities, currentRootIds, currentConfig]);

  // Set layout algorithm
  const setLayoutAlgorithm = useCallback(async (algorithm: LayoutAlgorithm) => {
    const newConfig = {
      ...currentConfig,
      optimization: {
        enableCollisionDetection: true,
        enableEdgeCrossingMinimization: true,
        enableNodeDistribution: true,
        enableForceSimulation: true,
        maxIterations: 100,
        convergenceThreshold: 0.01,
        performanceMode: 'balanced' as 'balanced',
      },
      virtualization: {
        enabled: true,
        viewportBuffer: 100,
        lodThresholds: { high: 1.0, medium: 0.5, low: 0.1 },
        maxVisibleNodes: 500,
        priorityBased: true,
      },
      layout: {
        algorithm,
        nodeSpacing: {
          horizontal: 50,
          vertical: 50,
          radial: 30,
          minimum: 20,
        },
        edgeRouting: {
          style: 'straight' as 'straight',
          curvature: 0.3,
          smoothing: 0.5,
        },
        padding: {
          top: 20,
          bottom: 20,
          left: 20,
          right: 20,
        },
      },
    };
    setCurrentConfig(newConfig);
    
    if (currentEntities.length > 0) {
      await optimizeTree(currentEntities, currentRootIds, newConfig);
    }
  }, [optimizeTree, currentEntities, currentRootIds, currentConfig]);

  // Get available algorithms
  const getAvailableAlgorithms = useCallback((): LayoutAlgorithm[] => {
    return [
      'hierarchical-top-down',
      'hierarchical-bottom-up',
      'hierarchical-left-right',
      'hierarchical-right-left',
      'radial-standard',
      'radial-layered',
      'radial-spiral',
      'force-directed-standard',
      'force-directed-hierarchical',
      'force-directed-layered',
      'compact-rectangular',
      'compact-circular',
      'organic-flow',
      'timeline-horizontal',
      'timeline-vertical',
    ];
  }, []);

  // Get optimal algorithm
  const getOptimalAlgorithm = useCallback((nodeCount: number, hasHierarchy: boolean): LayoutAlgorithm => {
    try {
      return treeOptimizerUtils.getOptimalAlgorithm(nodeCount, hasHierarchy);
    } catch (error) {
      console.error('Failed to get optimal algorithm:', error);
      return 'hierarchical-top-down';
    }
  }, []);

  // Update viewport
  const updateViewport = useCallback((viewportUpdate: Partial<ViewportConfig>) => {
    const newViewport = { ...viewport, ...viewportUpdate };
    setViewport(newViewport);
    
    if (optimizer) {
      try {
        optimizer.setViewport(newViewport);
      } catch (error) {
        console.error('Failed to update viewport:', error);
      }
    }
  }, [viewport, optimizer]);

  // Fit to content
  const fitToContent = useCallback((padding: number = 50) => {
    if (!optimizationResult) return;

    try {
      const { layoutDimensions } = optimizationResult;
      const scaleX = (viewport.width - padding * 2) / layoutDimensions.width;
      const scaleY = (viewport.height - padding * 2) / layoutDimensions.height;
      const fitZoom = Math.min(scaleX, scaleY, 5.0);

      updateViewport({
        x: layoutDimensions.boundingBox.minX - padding,
        y: layoutDimensions.boundingBox.minY - padding,
        zoom: fitZoom,
        centerX: layoutDimensions.centerX,
        centerY: layoutDimensions.centerY,
      });
    } catch (error) {
      console.error('Failed to fit to content:', error);
    }
  }, [optimizationResult, viewport, updateViewport]);

  // Zoom to specific nodes
  const zoomToNodes = useCallback((nodeIds: string[], padding: number = 50) => {
    if (!optimizationResult) return;

    try {
      const targetNodes = optimizationResult.optimizedNodes.filter(node => 
        nodeIds.includes(node.id)
      );

      if (targetNodes.length === 0) return;

      const bounds = targetNodes.reduce((acc, node) => ({
        minX: Math.min(acc.minX, node.position.x),
        maxX: Math.max(acc.maxX, node.position.x + node.layoutProperties.width),
        minY: Math.min(acc.minY, node.position.y),
        maxY: Math.max(acc.maxY, node.position.y + node.layoutProperties.height),
      }), {
        minX: targetNodes[0].position.x,
        maxX: targetNodes[0].position.x + targetNodes[0].layoutProperties.width,
        minY: targetNodes[0].position.y,
        maxY: targetNodes[0].position.y + targetNodes[0].layoutProperties.height,
      });

      const width = bounds.maxX - bounds.minX;
      const height = bounds.maxY - bounds.minY;
      const scaleX = (viewport.width - padding * 2) / width;
      const scaleY = (viewport.height - padding * 2) / height;
      const fitZoom = Math.min(scaleX, scaleY, 5.0);

      updateViewport({
        x: bounds.minX - padding,
        y: bounds.minY - padding,
        zoom: fitZoom,
        centerX: bounds.minX + width / 2,
        centerY: bounds.minY + height / 2,
      });
    } catch (error) {
      console.error('Failed to zoom to nodes:', error);
    }
  }, [optimizationResult, viewport, updateViewport]);

  // Center on specific node
  const centerOnNode = useCallback((nodeId: string) => {
    if (!optimizationResult) return;

    try {
      const node = optimizationResult.optimizedNodes.find(n => n.id === nodeId);
      if (!node) return;

      updateViewport({
        centerX: node.position.x + node.layoutProperties.width / 2,
        centerY: node.position.y + node.layoutProperties.height / 2,
      });
    } catch (error) {
      console.error('Failed to center on node:', error);
    }
  }, [optimizationResult, updateViewport]);

  // Enable/disable virtualization
  const enableVirtualization = useCallback((enabled: boolean) => {
    const newConfig = {
      ...currentConfig,
      optimization: {
        enableCollisionDetection: true,
        enableEdgeCrossingMinimization: true,
        enableNodeDistribution: true,
        enableForceSimulation: true,
        maxIterations: 100,
        convergenceThreshold: 0.01,
        performanceMode: 'balanced' as 'balanced',
      },
      virtualization: {
        enabled,
        viewportBuffer: 100,
        lodThresholds: { high: 1.0, medium: 0.5, low: 0.1 },
        maxVisibleNodes: 500,
        priorityBased: true,
      },
    };
    setCurrentConfig(newConfig);
  }, [currentConfig]);

  // Set performance mode
  const setPerformanceMode = useCallback(async (mode: 'quality' | 'balanced' | 'performance') => {
    const newConfig = {
      ...currentConfig,
      optimization: {
        enableCollisionDetection: true,
        enableEdgeCrossingMinimization: true,
        enableNodeDistribution: true,
        enableForceSimulation: true,
        maxIterations: mode === 'performance' ? 50 : mode === 'balanced' ? 100 : 200,
        convergenceThreshold: 0.01,
        performanceMode: mode as 'quality' | 'balanced' | 'performance',
      },
      virtualization: {
        enabled: mode !== 'quality',
        viewportBuffer: 100,
        lodThresholds: { high: 1.0, medium: 0.5, low: 0.1 },
        maxVisibleNodes: mode === 'performance' ? 500 : mode === 'balanced' ? 1000 : 2000,
        priorityBased: true,
      },
    };
    setCurrentConfig(newConfig);
    
    if (currentEntities.length > 0) {
      await optimizeTree(currentEntities, currentRootIds, newConfig);
    }
  }, [optimizeTree, currentEntities, currentRootIds, currentConfig]);

  // Update LOD thresholds
  const updateLodThresholds = useCallback((thresholds: { high: number; medium: number; low: number }) => {
    const newConfig = {
      ...currentConfig,
      optimization: {
        enableCollisionDetection: true,
        enableEdgeCrossingMinimization: true,
        enableNodeDistribution: true,
        enableForceSimulation: true,
        maxIterations: 100,
        convergenceThreshold: 0.01,
        performanceMode: 'balanced' as 'balanced',
      },
      virtualization: {
        enabled: true,
        viewportBuffer: 100,
        lodThresholds: thresholds,
        maxVisibleNodes: 500,
        priorityBased: true,
      },
    };
    setCurrentConfig(newConfig);
  }, [currentConfig]);

  // Resolve collisions
  const resolveCollisions = useCallback(async () => {
    if (!optimizationResult || !optimizer) return;

    setIsOptimizing(true);
    try {
      // Re-run optimization with collision resolution focus
      const collisionConfig = {
        ...currentConfig,
        optimization: {
          enableCollisionDetection: true,
          enableEdgeCrossingMinimization: true,
          enableNodeDistribution: true,
          enableForceSimulation: true,
          maxIterations: 50,
          convergenceThreshold: 0.01,
          performanceMode: 'balanced' as 'balanced',
        },
      };

      await optimizeTree(currentEntities, currentRootIds, collisionConfig);
    } catch (error) {
      console.error('Failed to resolve collisions:', error);
    } finally {
      setIsOptimizing(false);
    }
  }, [optimizationResult, optimizer, optimizeTree, currentEntities, currentRootIds, currentConfig]);

  // Minimize edge crossings
  const minimizeEdgeCrossings = useCallback(async () => {
    if (!optimizationResult || !optimizer) return;

    setIsOptimizing(true);
    try {
      // Re-run optimization with edge crossing minimization focus
      const crossingConfig = {
        ...currentConfig,
        optimization: {
          enableCollisionDetection: true,
          enableEdgeCrossingMinimization: true,
          enableNodeDistribution: true,
          enableForceSimulation: true,
          maxIterations: 50,
          convergenceThreshold: 0.01,
          performanceMode: 'balanced' as 'balanced',
        },
      };

      await optimizeTree(currentEntities, currentRootIds, crossingConfig);
    } catch (error) {
      console.error('Failed to minimize edge crossings:', error);
    } finally {
      setIsOptimizing(false);
    }
  }, [optimizationResult, optimizer, optimizeTree, currentEntities, currentRootIds, currentConfig]);

  // Get visible nodes
  const getVisibleNodes = useCallback((): OptimizedNode[] => {
    if (!optimizationResult || !optimizationResult.optimizedNodes) return [];
    return optimizationResult.optimizedNodes.filter(node => {
      return node && node.visualProperties && node.visualProperties.isVisible !== undefined 
        ? node.visualProperties.isVisible 
        : true; // Default to visible if property is missing
    });
  }, [optimizationResult]);

  // Get virtualized nodes
  const getVirtualizedNodes = useCallback((): OptimizedNode[] => {
    if (!optimizationResult || !optimizationResult.optimizedNodes) return [];
    return optimizationResult.optimizedNodes.filter(node => {
      return node && node.performanceProperties && node.performanceProperties.isVirtualized !== undefined 
        ? node.performanceProperties.isVirtualized 
        : false; // Default to not virtualized if property is missing
    });
  }, [optimizationResult]);

  // Get nodes in current viewport
  const getNodesInViewport = useCallback((): OptimizedNode[] => {
    if (!optimizationResult || !optimizationResult.optimizedNodes) return [];
    
    try {
      const viewportBounds = {
        left: viewport.x,
        right: viewport.x + viewport.width,
        top: viewport.y,
        bottom: viewport.y + viewport.height,
      };

      return optimizationResult.optimizedNodes.filter(node => {
        if (!node || !node.layoutProperties || !node.layoutProperties.boundingBox) {
          return false; // Skip nodes without proper layout properties
        }
        
        const nodeBounds = node.layoutProperties.boundingBox;
        return !(
          nodeBounds.x + nodeBounds.width < viewportBounds.left ||
          nodeBounds.x > viewportBounds.right ||
          nodeBounds.y + nodeBounds.height < viewportBounds.top ||
          nodeBounds.y > viewportBounds.bottom
        );
      });
    } catch (error) {
      console.error('Failed to get nodes in viewport:', error);
      return [];
    }
  }, [optimizationResult, viewport]);

  // Update node visibility
  const updateNodeVisibility = useCallback((nodeIds: string[], visible: boolean) => {
    if (!optimizationResult || !optimizationResult.optimizedNodes) return;

    try {
      const updatedNodes = optimizationResult.optimizedNodes.map(node => {
        if (!node || !node.visualProperties) {
          return node; // Skip nodes without visual properties
        }
        
        if (nodeIds.includes(node.id)) {
          return {
            ...node,
            visualProperties: {
              ...node.visualProperties,
              isVisible: visible,
            },
          };
        }
        return node;
      });

      setOptimizationResult({
        ...optimizationResult,
        optimizedNodes: updatedNodes,
      });
    } catch (error) {
      console.error('Failed to update node visibility:', error);
    }
  }, [optimizationResult]);

  // Get optimization metrics
  const getOptimizationMetrics = useCallback(() => {
    return optimizationResult?.optimizationMetrics || null;
  }, [optimizationResult]);

  // Get performance metrics
  const getPerformanceMetrics = useCallback(() => {
    return optimizationResult?.performance || null;
  }, [optimizationResult]);

  // Get layout quality score
  const getLayoutQuality = useCallback((): number => {
    if (!optimizationResult) return 0;
    try {
      return treeOptimizerUtils.calculateLayoutQuality(optimizationResult);
    } catch (error) {
      console.error('Failed to calculate layout quality:', error);
      return 0;
    }
  }, [optimizationResult]);

  // Get performance recommendations
  const getPerformanceRecommendations = useCallback((): string[] => {
    if (!optimizationResult) return [];
    try {
      return treeOptimizerUtils.getPerformanceRecommendations(optimizationResult);
    } catch (error) {
      console.error('Failed to get performance recommendations:', error);
      return [];
    }
  }, [optimizationResult]);

  // Export optimized layout
  const exportOptimizedLayout = useCallback(() => {
    if (!optimizationResult) return null;

    try {
      return {
        nodes: optimizationResult.optimizedNodes.map(node => ({
          id: node.id,
          position: node.position,
          layoutProperties: node.layoutProperties,
          visualProperties: node.visualProperties,
          performanceProperties: node.performanceProperties,
        })),
        layoutDimensions: optimizationResult.layoutDimensions,
        optimizationMetrics: optimizationResult.optimizationMetrics,
        zoomConfiguration: optimizationResult.zoomConfiguration,
        viewport,
        exportDate: new Date().toISOString(),
      };
    } catch (error) {
      console.error('Failed to export optimized layout:', error);
      return null;
    }
  }, [optimizationResult, viewport]);

  // Convert to visualization format
  const toVisualizationFormat = useCallback(() => {
    if (!optimizationResult) return null;
    try {
      return treeOptimizerUtils.toVisualizationFormat(optimizationResult);
    } catch (error) {
      console.error('Failed to convert to visualization format:', error);
      return null;
    }
  }, [optimizationResult]);

  // Update configuration
  const updateConfiguration = useCallback((config: Partial<OptimizationConfig>) => {
    setCurrentConfig(prev => ({ ...prev, ...config }));
  }, []);

  // Reset configuration
  const resetConfiguration = useCallback(() => {
    setCurrentConfig({});
  }, []);

  // Get optimal configuration
  const getOptimalConfiguration = useCallback((nodeCount: number): Partial<OptimizationConfig> => {
    if (nodeCount < 100) {
      return {
        optimization: {
          enableCollisionDetection: true,
          enableEdgeCrossingMinimization: true,
          enableNodeDistribution: true,
          enableForceSimulation: true,
          maxIterations: 200,
          convergenceThreshold: 0.01,
          performanceMode: 'quality' as 'quality',
        },
        virtualization: {
          enabled: false,
          viewportBuffer: 100,
          lodThresholds: {
            high: 1.0,
            medium: 0.5,
            low: 0.1,
          },
          maxVisibleNodes: 1000,
          priorityBased: true,
        },
      };
    } else if (nodeCount < 500) {
      return {
        optimization: {
          enableCollisionDetection: true,
          enableEdgeCrossingMinimization: true,
          enableNodeDistribution: true,
          enableForceSimulation: true,
          maxIterations: 100,
          convergenceThreshold: 0.01,
          performanceMode: 'balanced' as 'balanced',
        },
        virtualization: {
          enabled: true,
          viewportBuffer: 100,
          lodThresholds: {
            high: 1.0,
            medium: 0.5,
            low: 0.1,
          },
          maxVisibleNodes: 500,
          priorityBased: true,
        },
      };
    } else {
      return {
        optimization: {
          enableCollisionDetection: true,
          enableEdgeCrossingMinimization: true,
          enableNodeDistribution: true,
          enableForceSimulation: true,
          maxIterations: 50,
          convergenceThreshold: 0.01,
          performanceMode: 'performance' as 'performance',
        },
        virtualization: {
          enabled: true,
          viewportBuffer: 100,
          lodThresholds: {
            high: 1.0,
            medium: 0.5,
            low: 0.1,
          },
          maxVisibleNodes: 300,
          priorityBased: true,
        },
      };
    }
  }, []);

  // Computed values
  const computedValues = useMemo(() => {
    const totalNodes = optimizationResult?.optimizationMetrics.totalNodes || 0;
    const visibleNodes = optimizationResult?.optimizationMetrics.visibleNodes || 0;
    const virtualizedNodes = optimizationResult?.optimizationMetrics.virtualizedNodes || 0;
    const layoutDimensions = optimizationResult?.layoutDimensions || null;
    const recommendedZoom = optimizationResult?.zoomConfiguration.recommendedZoom || 1.0;

    return {
      totalNodes,
      visibleNodes,
      virtualizedNodes,
      layoutDimensions,
      recommendedZoom,
    };
  }, [optimizationResult]);

  return {
    // State
    optimizationResult,
    isOptimizing,
    optimizationProgress,
    error,
    viewport,
    
    // Optimization methods
    optimizeTree,
    clearOptimization,
    reoptimize,
    
    // Layout algorithm methods
    setLayoutAlgorithm,
    getAvailableAlgorithms,
    getOptimalAlgorithm,
    
    // Viewport management
    updateViewport,
    fitToContent,
    zoomToNodes,
    centerOnNode,
    
    // Performance optimization
    enableVirtualization,
    setPerformanceMode,
    updateLodThresholds,
    
    // Collision and edge crossing
    resolveCollisions,
    minimizeEdgeCrossings,
    
    // Node visibility and virtualization
    getVisibleNodes,
    getVirtualizedNodes,
    getNodesInViewport,
    updateNodeVisibility,
    
    // Analytics and metrics
    getOptimizationMetrics,
    getPerformanceMetrics,
    getLayoutQuality,
    getPerformanceRecommendations,
    
    // Export and visualization
    exportOptimizedLayout,
    toVisualizationFormat,
    
    // Configuration management
    updateConfiguration,
    resetConfiguration,
    getOptimalConfiguration,
    
    // Computed values
    ...computedValues,
  };
}; 

export default useTreeOptimizer; 