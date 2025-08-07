import { EntityNode, Position, LayerType } from '@/types';

// Tree node for optimization
export interface OptimizedNode {
  id: string;
  entity: EntityNode;
  position: Position;
  originalPosition: Position;
  parent?: OptimizedNode;
  children: OptimizedNode[];
  level: number;
  depth: number;
  
  // Layout properties
  layoutProperties: {
    width: number;
    height: number;
    radius: number; // For radial layouts
    angle: number; // For radial layouts
    subtreeWidth: number;
    subtreeHeight: number;
    boundingBox: {
      x: number;
      y: number;
      width: number;
      height: number;
    };
  };
  
  // Visual properties
  visualProperties: {
    scale: number; // For zoom optimization
    opacity: number; // For virtualization
    isVisible: boolean; // Viewport visibility
    isColliding: boolean; // Collision detection
    priority: number; // Layout priority (0-1)
    importance: number; // Visual importance (0-1)
  };
  
  // Performance properties
  performanceProperties: {
    isVirtualized: boolean; // Performance virtualization
    lodLevel: number; // Level of detail (0-3)
    renderComplexity: number; // Rendering complexity score
    lastUpdate: number; // Last optimization timestamp
  };
  
  // Force-directed properties
  forceProperties: {
    velocity: { x: number; y: number };
    force: { x: number; y: number };
    mass: number;
    charge: number;
  };
  
  // Collision properties
  collisionProperties: {
    collisionRadius: number;
    collisionStrength: number;
    avoidanceVector: { x: number; y: number };
    separationDistance: number;
  };
}

// Layout algorithm types
export type LayoutAlgorithm = 
  | 'hierarchical-top-down'
  | 'hierarchical-bottom-up'
  | 'hierarchical-left-right'
  | 'hierarchical-right-left'
  | 'radial-standard'
  | 'radial-layered'
  | 'radial-spiral'
  | 'force-directed-standard'
  | 'force-directed-hierarchical'
  | 'force-directed-layered'
  | 'compact-rectangular'
  | 'compact-circular'
  | 'organic-flow'
  | 'timeline-horizontal'
  | 'timeline-vertical';

// Optimization configuration
export interface OptimizationConfig {
  layout: {
    algorithm: LayoutAlgorithm;
    nodeSpacing: {
      horizontal: number;
      vertical: number;
      radial: number;
      minimum: number;
    };
    edgeRouting: {
      style: 'straight' | 'curved' | 'orthogonal' | 'organic';
      curvature: number; // 0-1
      smoothing: number; // 0-1
    };
    padding: {
      top: number;
      bottom: number;
      left: number;
      right: number;
    };
  };
  
  optimization: {
    enableCollisionDetection: boolean;
    enableEdgeCrossingMinimization: boolean;
    enableNodeDistribution: boolean;
    enableForceSimulation: boolean;
    maxIterations: number;
    convergenceThreshold: number;
    performanceMode: 'quality' | 'balanced' | 'performance';
  };
  
  virtualization: {
    enabled: boolean;
    viewportBuffer: number; // Pixels beyond viewport
    lodThresholds: {
      high: number; // Zoom level for high detail
      medium: number; // Zoom level for medium detail
      low: number; // Zoom level for low detail
    };
    maxVisibleNodes: number; // Maximum nodes to render
    priorityBased: boolean; // Use importance for visibility
  };
  
  zoom: {
    enableDynamicCalculation: boolean;
    minZoom: number;
    maxZoom: number;
    fitPadding: number;
    animationDuration: number; // ms
    smoothing: boolean;
  };
  
  collision: {
    enabled: boolean;
    detectionRadius: number;
    resolutionStrength: number; // 0-1
    separationDistance: number;
    maxResolutionIterations: number;
  };
  
  performance: {
    enableBatching: boolean;
    batchSize: number;
    enableCaching: boolean;
    cacheSize: number;
    enableWebWorkers: boolean;
    frameRateTarget: number; // FPS
  };
}

// Viewport configuration
export interface ViewportConfig {
  x: number;
  y: number;
  width: number;
  height: number;
  zoom: number;
  centerX: number;
  centerY: number;
}

// Optimization result
export interface OptimizationResult {
  optimizedNodes: OptimizedNode[];
  layoutDimensions: {
    width: number;
    height: number;
    centerX: number;
    centerY: number;
    boundingBox: {
      minX: number;
      maxX: number;
      minY: number;
      maxY: number;
    };
  };
  
  optimizationMetrics: {
    totalNodes: number;
    visibleNodes: number;
    virtualizedNodes: number;
    collisionCount: number;
    edgeCrossings: number;
    distributionScore: number; // 0-1
    performanceScore: number; // 0-1
    iterations: number;
    processingTime: number; // ms
  };
  
  zoomConfiguration: {
    recommendedZoom: number;
    fitZoom: number;
    minZoom: number;
    maxZoom: number;
    optimalCenter: Position;
  };
  
  performance: {
    frameRate: number;
    memoryUsage: number; // MB
    renderComplexity: number;
    lodDistribution: Record<number, number>; // LOD level -> node count
  };
}

// Edge crossing analysis
export interface EdgeCrossing {
  edge1: { source: string; target: string };
  edge2: { source: string; target: string };
  crossingPoint: Position;
  severity: number; // 0-1
}

// Collision detection result
export interface CollisionInfo {
  node1: OptimizedNode;
  node2: OptimizedNode;
  distance: number;
  overlap: number;
  resolution: { x: number; y: number };
}

// Optimization progress tracking
export interface OptimizationProgress {
  stage: 'initializing' | 'layout' | 'collision' | 'crossing' | 'distribution' | 'finalization' | 'completed';
  progress: number; // 0-100
  message: string;
  iteration: number;
  maxIterations: number;
  nodesProcessed: number;
  totalNodes: number;
  currentMetrics: {
    collisions: number;
    crossings: number;
    distribution: number;
    performance: number;
  };
}

// Layout algorithm interface
export interface LayoutAlgorithmInterface {
  name: string;
  description: string;
  apply(nodes: OptimizedNode[], config: OptimizationConfig): OptimizedNode[];
  isApplicable(nodeCount: number, structure: 'tree' | 'forest' | 'graph'): boolean;
  getOptimalConfig(nodeCount: number): Partial<OptimizationConfig>;
}

// Default configuration
const DEFAULT_CONFIG: OptimizationConfig = {
  layout: {
    algorithm: 'hierarchical-top-down',
    nodeSpacing: {
      horizontal: 150,
      vertical: 100,
      radial: 120,
      minimum: 50,
    },
    edgeRouting: {
      style: 'curved',
      curvature: 0.3,
      smoothing: 0.8,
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
    enableForceSimulation: false,
    maxIterations: 100,
    convergenceThreshold: 0.01,
    performanceMode: 'balanced',
  },
  
  virtualization: {
    enabled: true,
    viewportBuffer: 200,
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
    fitPadding: 50,
    animationDuration: 500,
    smoothing: true,
  },
  
  collision: {
    enabled: true,
    detectionRadius: 30,
    resolutionStrength: 0.5,
    separationDistance: 10,
    maxResolutionIterations: 20,
  },
  
  performance: {
    enableBatching: true,
    batchSize: 100,
    enableCaching: true,
    cacheSize: 1000,
    enableWebWorkers: false, // Would require worker setup
    frameRateTarget: 60,
  },
};

// Main tree optimizer service
export class TreeOptimizer {
  private config: OptimizationConfig;
  private progressCallback?: (progress: OptimizationProgress) => void;
  private layoutAlgorithms: Map<LayoutAlgorithm, LayoutAlgorithmInterface>;
  private cache: Map<string, OptimizationResult>;
  private viewport: ViewportConfig;

  constructor(config: Partial<OptimizationConfig> = {}) {
    this.config = this.mergeConfig(DEFAULT_CONFIG, config);
    this.layoutAlgorithms = new Map();
    this.cache = new Map();
    this.viewport = {
      x: 0,
      y: 0,
      width: 1200,
      height: 800,
      zoom: 1.0,
      centerX: 600,
      centerY: 400,
    };
    
    this.initializeLayoutAlgorithms();
  }

  // Set progress callback
  setProgressCallback(callback: (progress: OptimizationProgress) => void): void {
    this.progressCallback = callback;
  }

  // Set viewport configuration
  setViewport(viewport: Partial<ViewportConfig>): void {
    this.viewport = { ...this.viewport, ...viewport };
  }

  // Main optimization method
  async optimizeTree(
    entities: EntityNode[],
    rootIds: string[] = [],
    customConfig?: Partial<OptimizationConfig>
  ): Promise<OptimizationResult> {
    const startTime = Date.now();
    const activeConfig = customConfig 
      ? this.mergeConfig(this.config, customConfig)
      : this.config;

    const progress: OptimizationProgress = {
      stage: 'initializing',
      progress: 0,
      message: 'Initializing tree optimization...',
      iteration: 0,
      maxIterations: activeConfig.optimization.maxIterations,
      nodesProcessed: 0,
      totalNodes: entities.length,
      currentMetrics: {
        collisions: 0,
        crossings: 0,
        distribution: 0,
        performance: 0,
      },
    };

    try {
      this.updateProgress(progress, 5, 'Converting entities to optimized nodes...', 'initializing');
      
      // Convert entities to optimized nodes
      const nodes = this.convertEntitiesToNodes(entities, rootIds);
      
      this.updateProgress(progress, 15, 'Applying layout algorithm...', 'layout');
      
      // Apply layout algorithm
      const layoutAlgorithm = this.layoutAlgorithms.get(activeConfig.layout.algorithm);
      if (!layoutAlgorithm) {
        throw new Error(`Unknown layout algorithm: ${activeConfig.layout.algorithm}`);
      }
      
      let optimizedNodes = layoutAlgorithm.apply(nodes, activeConfig);
      
      // Optimization phases
      if (activeConfig.optimization.enableCollisionDetection) {
        this.updateProgress(progress, 35, 'Resolving collisions...', 'collision');
        optimizedNodes = await this.resolveCollisions(optimizedNodes, activeConfig);
      }
      
      if (activeConfig.optimization.enableEdgeCrossingMinimization) {
        this.updateProgress(progress, 55, 'Minimizing edge crossings...', 'crossing');
        optimizedNodes = await this.minimizeEdgeCrossings(optimizedNodes, activeConfig);
      }
      
      if (activeConfig.optimization.enableNodeDistribution) {
        this.updateProgress(progress, 75, 'Optimizing node distribution...', 'distribution');
        optimizedNodes = await this.optimizeNodeDistribution(optimizedNodes, activeConfig);
      }
      
      this.updateProgress(progress, 90, 'Calculating viewport and zoom...', 'finalization');
      
      // Calculate optimization metrics and zoom configuration
      const result = this.calculateOptimizationResult(
        optimizedNodes,
        activeConfig,
        Date.now() - startTime
      );
      
      // Apply virtualization
      if (activeConfig.virtualization.enabled) {
        this.applyVirtualization(result.optimizedNodes, activeConfig);
      }
      
      this.updateProgress(progress, 100, 'Optimization completed!', 'completed');
      
      return result;

    } catch (error) {
      throw new Error(`Tree optimization failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  // Convert entities to optimized nodes
  private convertEntitiesToNodes(entities: EntityNode[], rootIds: string[]): OptimizedNode[] {
    const nodeMap = new Map<string, OptimizedNode>();
    
    // Create nodes
    entities.forEach((entity, index) => {
      const node: OptimizedNode = {
        id: entity.id,
        entity,
        position: entity.position || { x: 0, y: 0 },
        originalPosition: entity.position || { x: 0, y: 0 },
        children: [],
        level: 0,
        depth: 0,
        
        layoutProperties: {
          width: 120,
          height: 60,
          radius: 60,
          angle: 0,
          subtreeWidth: 120,
          subtreeHeight: 60,
          boundingBox: { x: 0, y: 0, width: 120, height: 60 },
        },
        
        visualProperties: {
          scale: 1.0,
          opacity: 1.0,
          isVisible: true,
          isColliding: false,
          priority: 0.5,
          importance: this.calculateImportance(entity),
        },
        
        performanceProperties: {
          isVirtualized: false,
          lodLevel: 0,
          renderComplexity: this.calculateRenderComplexity(entity),
          lastUpdate: Date.now(),
        },
        
        forceProperties: {
          velocity: { x: 0, y: 0 },
          force: { x: 0, y: 0 },
          mass: 1.0,
          charge: -100,
        },
        
        collisionProperties: {
          collisionRadius: 70,
          collisionStrength: 0.5,
          avoidanceVector: { x: 0, y: 0 },
          separationDistance: 10,
        },
      };
      
      nodeMap.set(entity.id, node);
    });
    
    // Build parent-child relationships
    entities.forEach(entity => {
      const node = nodeMap.get(entity.id)!;
      
      if (entity.parentId && nodeMap.has(entity.parentId)) {
        const parent = nodeMap.get(entity.parentId)!;
        node.parent = parent;
        parent.children.push(node);
      }
    });
    
    // Calculate levels and depths
    const rootNodes = rootIds.length > 0 
      ? rootIds.map(id => nodeMap.get(id)!).filter(Boolean)
      : Array.from(nodeMap.values()).filter(node => !node.parent);
    
    this.calculateLevelsAndDepths(rootNodes);
    
    return Array.from(nodeMap.values());
  }

  // Calculate node levels and depths
  private calculateLevelsAndDepths(rootNodes: OptimizedNode[]): void {
    const calculateRecursive = (node: OptimizedNode, level: number, depth: number) => {
      node.level = level;
      node.depth = depth;
      
      node.children.forEach(child => {
        calculateRecursive(child, level + 1, depth + 1);
      });
    };
    
    rootNodes.forEach(root => {
      calculateRecursive(root, 0, 0);
    });
  }

  // Initialize layout algorithms
  private initializeLayoutAlgorithms(): void {
    // Hierarchical Top-Down
    this.layoutAlgorithms.set('hierarchical-top-down', {
      name: 'Hierarchical Top-Down',
      description: 'Traditional top-down tree layout',
      apply: (nodes, config) => this.applyHierarchicalTopDown(nodes, config),
      isApplicable: (nodeCount, structure) => structure === 'tree' || structure === 'forest',
      getOptimalConfig: (nodeCount) => ({
        layout: {
          algorithm: 'hierarchical-top-down',
          nodeSpacing: {
            horizontal: Math.max(100, Math.min(200, 300 - nodeCount * 0.1)),
            vertical: Math.max(80, Math.min(150, 200 - nodeCount * 0.05)),
            radial: 120,
            minimum: 50,
          },
          edgeRouting: {
            style: 'straight',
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
      }),
    });

    // Radial Standard
    this.layoutAlgorithms.set('radial-standard', {
      name: 'Radial Standard',
      description: 'Radial tree layout with equal angular distribution',
      apply: (nodes, config) => this.applyRadialStandard(nodes, config),
      isApplicable: (nodeCount, structure) => nodeCount < 500,
      getOptimalConfig: (nodeCount) => ({
        layout: {
          algorithm: 'radial-standard',
          nodeSpacing: {
            radial: Math.max(80, 150 - nodeCount * 0.1),
            horizontal: 150,
            vertical: 100,
            minimum: 50,
          },
          edgeRouting: {
            style: 'curved',
            curvature: 0.5,
            smoothing: 0.7,
          },
          padding: {
            top: 20,
            bottom: 20,
            left: 20,
            right: 20,
          },
        },
      }),
    });

    // Force-Directed Standard
    this.layoutAlgorithms.set('force-directed-standard', {
      name: 'Force-Directed Standard',
      description: 'Physics-based force-directed layout',
      apply: (nodes, config) => this.applyForceDirectedStandard(nodes, config),
      isApplicable: (nodeCount, structure) => nodeCount < 1000,
      getOptimalConfig: (nodeCount) => ({
        optimization: {
          enableCollisionDetection: true,
          enableEdgeCrossingMinimization: true,
          enableNodeDistribution: true,
          enableForceSimulation: true,
          maxIterations: Math.min(200, Math.max(50, 300 - nodeCount * 0.2)),
          convergenceThreshold: 0.01,
          performanceMode: 'balanced',
        },
      }),
    });

    // Compact Rectangular
    this.layoutAlgorithms.set('compact-rectangular', {
      name: 'Compact Rectangular',
      description: 'Space-efficient rectangular packing',
      apply: (nodes, config) => this.applyCompactRectangular(nodes, config),
      isApplicable: (nodeCount, structure) => true,
      getOptimalConfig: (nodeCount) => ({
        layout: {
          algorithm: 'compact-rectangular',
          nodeSpacing: {
            horizontal: Math.max(20, 100 - nodeCount * 0.02),
            vertical: Math.max(20, 80 - nodeCount * 0.015),
            radial: 120,
            minimum: 20,
          },
          edgeRouting: {
            style: 'orthogonal',
            curvature: 0.2,
            smoothing: 0.4,
          },
          padding: {
            top: 10,
            bottom: 10,
            left: 10,
            right: 10,
          },
        },
      }),
    });

    // Add more algorithms as needed
  }

  // Hierarchical top-down layout
  private applyHierarchicalTopDown(nodes: OptimizedNode[], config: OptimizationConfig): OptimizedNode[] {
    const rootNodes = nodes.filter(node => !node.parent);
    let currentY = config.layout.padding.top;
    
    // Calculate subtree widths
    this.calculateSubtreeWidths(rootNodes, config);
    
    // Position root nodes horizontally
    let currentX = config.layout.padding.left;
    rootNodes.forEach(root => {
      this.positionSubtreeHierarchical(root, currentX, currentY, config);
      currentX += root.layoutProperties.subtreeWidth + config.layout.nodeSpacing.horizontal;
    });
    
    return nodes;
  }

  // Radial standard layout
  private applyRadialStandard(nodes: OptimizedNode[], config: OptimizationConfig): OptimizedNode[] {
    const rootNodes = nodes.filter(node => !node.parent);
    const centerX = this.viewport.width / 2;
    const centerY = this.viewport.height / 2;
    
    rootNodes.forEach((root, index) => {
      const angle = (2 * Math.PI * index) / rootNodes.length;
      const radius = Math.min(this.viewport.width, this.viewport.height) * 0.1;
      
      this.positionSubtreeRadial(root, centerX, centerY, radius, angle, config);
    });
    
    return nodes;
  }

  // Force-directed standard layout
  private applyForceDirectedStandard(nodes: OptimizedNode[], config: OptimizationConfig): OptimizedNode[] {
    // Initialize random positions if not set
    nodes.forEach(node => {
      if (node.position.x === 0 && node.position.y === 0) {
        node.position.x = Math.random() * this.viewport.width;
        node.position.y = Math.random() * this.viewport.height;
      }
    });
    
    // Run force simulation
    for (let i = 0; i < config.optimization.maxIterations; i++) {
      this.applyForces(nodes, config);
      this.updatePositions(nodes, config);
      
      // Check convergence
      const totalMovement = nodes.reduce((sum, node) => {
        return sum + Math.sqrt(
          node.forceProperties.velocity.x ** 2 + 
          node.forceProperties.velocity.y ** 2
        );
      }, 0);
      
      if (totalMovement < config.optimization.convergenceThreshold) {
        break;
      }
    }
    
    return nodes;
  }

  // Compact rectangular layout
  private applyCompactRectangular(nodes: OptimizedNode[], config: OptimizationConfig): OptimizedNode[] {
    // Sort nodes by importance
    const sortedNodes = [...nodes].sort((a, b) => 
      b.visualProperties.importance - a.visualProperties.importance
    );
    
    let currentX = config.layout.padding.left;
    let currentY = config.layout.padding.top;
    let rowHeight = 0;
    const maxWidth = this.viewport.width - config.layout.padding.left - config.layout.padding.right;
    
    sortedNodes.forEach(node => {
      const nodeWidth = node.layoutProperties.width + config.layout.nodeSpacing.horizontal;
      const nodeHeight = node.layoutProperties.height + config.layout.nodeSpacing.vertical;
      
      // Check if we need to move to next row
      if (currentX + nodeWidth > maxWidth) {
        currentX = config.layout.padding.left;
        currentY += rowHeight;
        rowHeight = 0;
      }
      
      node.position.x = currentX;
      node.position.y = currentY;
      
      currentX += nodeWidth;
      rowHeight = Math.max(rowHeight, nodeHeight);
    });
    
    return nodes;
  }

  // Calculate subtree widths for hierarchical layout
  private calculateSubtreeWidths(nodes: OptimizedNode[], config: OptimizationConfig): void {
    const calculateRecursive = (node: OptimizedNode): number => {
      if (node.children.length === 0) {
        node.layoutProperties.subtreeWidth = node.layoutProperties.width;
        return node.layoutProperties.subtreeWidth;
      }
      
      let totalChildWidth = 0;
      node.children.forEach(child => {
        totalChildWidth += calculateRecursive(child);
      });
      
      // Add spacing between children
      const spacing = (node.children.length - 1) * config.layout.nodeSpacing.horizontal;
      node.layoutProperties.subtreeWidth = Math.max(
        node.layoutProperties.width,
        totalChildWidth + spacing
      );
      
      return node.layoutProperties.subtreeWidth;
    };
    
    nodes.forEach(calculateRecursive);
  }

  // Position subtree in hierarchical layout
  private positionSubtreeHierarchical(
    node: OptimizedNode,
    x: number,
    y: number,
    config: OptimizationConfig
  ): void {
    // Position current node
    node.position.x = x + node.layoutProperties.subtreeWidth / 2 - node.layoutProperties.width / 2;
    node.position.y = y;
    
    // Position children
    if (node.children.length > 0) {
      let childX = x;
      const childY = y + node.layoutProperties.height + config.layout.nodeSpacing.vertical;
      
      node.children.forEach(child => {
        this.positionSubtreeHierarchical(child, childX, childY, config);
        childX += child.layoutProperties.subtreeWidth + config.layout.nodeSpacing.horizontal;
      });
    }
  }

  // Position subtree in radial layout
  private positionSubtreeRadial(
    node: OptimizedNode,
    centerX: number,
    centerY: number,
    radius: number,
    angle: number,
    config: OptimizationConfig
  ): void {
    const x = centerX + radius * Math.cos(angle);
    const y = centerY + radius * Math.sin(angle);
    
    node.position.x = x;
    node.position.y = y;
    node.layoutProperties.angle = angle;
    node.layoutProperties.radius = radius;
    
    // Position children in a circle around this node
    if (node.children.length > 0) {
      const childRadius = radius + config.layout.nodeSpacing.radial;
      const angleIncrement = (2 * Math.PI) / Math.max(node.children.length, 3);
      
      node.children.forEach((child, index) => {
        const childAngle = angle + (index * angleIncrement) - Math.PI;
        this.positionSubtreeRadial(child, x, y, childRadius, childAngle, config);
      });
    }
  }

  // Apply forces for force-directed layout
  private applyForces(nodes: OptimizedNode[], config: OptimizationConfig): void {
    // Reset forces
    nodes.forEach(node => {
      node.forceProperties.force.x = 0;
      node.forceProperties.force.y = 0;
    });
    
    // Repulsive forces between all nodes
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const node1 = nodes[i];
        const node2 = nodes[j];
        
        const dx = node2.position.x - node1.position.x;
        const dy = node2.position.y - node1.position.y;
        const distance = Math.sqrt(dx * dx + dy * dy) || 1;
        
        const force = (node1.forceProperties.charge * node2.forceProperties.charge) / (distance * distance);
        const fx = (dx / distance) * force;
        const fy = (dy / distance) * force;
        
        node1.forceProperties.force.x -= fx;
        node1.forceProperties.force.y -= fy;
        node2.forceProperties.force.x += fx;
        node2.forceProperties.force.y += fy;
      }
    }
    
    // Attractive forces between connected nodes
    nodes.forEach(node => {
      node.children.forEach(child => {
        const dx = child.position.x - node.position.x;
        const dy = child.position.y - node.position.y;
        const distance = Math.sqrt(dx * dx + dy * dy) || 1;
        
        const idealDistance = config.layout.nodeSpacing.vertical;
        const force = (distance - idealDistance) * 0.1;
        const fx = (dx / distance) * force;
        const fy = (dy / distance) * force;
        
        node.forceProperties.force.x += fx;
        node.forceProperties.force.y += fy;
        child.forceProperties.force.x -= fx;
        child.forceProperties.force.y -= fy;
      });
    });
  }

  // Update positions based on forces
  private updatePositions(nodes: OptimizedNode[], config: OptimizationConfig): void {
    const damping = 0.9;
    const timeStep = 0.1;
    
    nodes.forEach(node => {
      // Update velocity
      node.forceProperties.velocity.x = 
        (node.forceProperties.velocity.x + node.forceProperties.force.x * timeStep) * damping;
      node.forceProperties.velocity.y = 
        (node.forceProperties.velocity.y + node.forceProperties.force.y * timeStep) * damping;
      
      // Update position
      node.position.x += node.forceProperties.velocity.x * timeStep;
      node.position.y += node.forceProperties.velocity.y * timeStep;
      
      // Keep nodes within viewport
      node.position.x = Math.max(50, Math.min(this.viewport.width - 50, node.position.x));
      node.position.y = Math.max(50, Math.min(this.viewport.height - 50, node.position.y));
    });
  }

  // Resolve collisions between nodes
  private async resolveCollisions(
    nodes: OptimizedNode[],
    config: OptimizationConfig
  ): Promise<OptimizedNode[]> {
    if (!config.collision.enabled) return nodes;
    
    for (let iteration = 0; iteration < config.collision.maxResolutionIterations; iteration++) {
      const collisions = this.detectCollisions(nodes, config);
      
      if (collisions.length === 0) break;
      
      // Resolve collisions
      collisions.forEach(collision => {
        const { node1, node2, resolution } = collision;
        
        // Apply resolution forces
        const strength = config.collision.resolutionStrength;
        node1.position.x -= resolution.x * strength;
        node1.position.y -= resolution.y * strength;
        node2.position.x += resolution.x * strength;
        node2.position.y += resolution.y * strength;
        
        // Mark nodes as colliding
        node1.visualProperties.isColliding = true;
        node2.visualProperties.isColliding = true;
      });
    }
    
    // Clear collision flags
    nodes.forEach(node => {
      node.visualProperties.isColliding = false;
    });
    
    return nodes;
  }

  // Detect collisions between nodes
  private detectCollisions(nodes: OptimizedNode[], config: OptimizationConfig): CollisionInfo[] {
    const collisions: CollisionInfo[] = [];
    
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const node1 = nodes[i];
        const node2 = nodes[j];
        
        const dx = node2.position.x - node1.position.x;
        const dy = node2.position.y - node1.position.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        const minDistance = node1.collisionProperties.collisionRadius + 
                           node2.collisionProperties.collisionRadius;
        
        if (distance < minDistance) {
          const overlap = minDistance - distance;
          const resolution = {
            x: (dx / distance) * overlap * 0.5,
            y: (dy / distance) * overlap * 0.5,
          };
          
          collisions.push({
            node1,
            node2,
            distance,
            overlap,
            resolution,
          });
        }
      }
    }
    
    return collisions;
  }

  // Minimize edge crossings
  private async minimizeEdgeCrossings(
    nodes: OptimizedNode[],
    config: OptimizationConfig
  ): Promise<OptimizedNode[]> {
    const crossings = this.detectEdgeCrossings(nodes);
    
    if (crossings.length === 0) return nodes;
    
    // Apply crossing reduction techniques
    for (let iteration = 0; iteration < 10; iteration++) {
      const currentCrossings = this.detectEdgeCrossings(nodes);
      
      if (currentCrossings.length === 0) break;
      
      // Try to reduce crossings by adjusting node positions
      this.reduceCrossings(nodes, currentCrossings, config);
    }
    
    return nodes;
  }

  // Detect edge crossings
  private detectEdgeCrossings(nodes: OptimizedNode[]): EdgeCrossing[] {
    const crossings: EdgeCrossing[] = [];
    const edges: Array<{ source: OptimizedNode; target: OptimizedNode }> = [];
    
    // Collect all edges
    nodes.forEach(node => {
      node.children.forEach(child => {
        edges.push({ source: node, target: child });
      });
    });
    
    // Check for crossings
    for (let i = 0; i < edges.length; i++) {
      for (let j = i + 1; j < edges.length; j++) {
        const edge1 = edges[i];
        const edge2 = edges[j];
        
        const crossing = this.getLineCrossing(
          edge1.source.position,
          edge1.target.position,
          edge2.source.position,
          edge2.target.position
        );
        
        if (crossing) {
          crossings.push({
            edge1: { source: edge1.source.id, target: edge1.target.id },
            edge2: { source: edge2.source.id, target: edge2.target.id },
            crossingPoint: crossing,
            severity: 1.0, // Could be calculated based on angle, etc.
          });
        }
      }
    }
    
    return crossings;
  }

  // Get line crossing point
  private getLineCrossing(
    p1: Position,
    p2: Position,
    p3: Position,
    p4: Position
  ): Position | null {
    const denom = (p1.x - p2.x) * (p3.y - p4.y) - (p1.y - p2.y) * (p3.x - p4.x);
    
    if (Math.abs(denom) < 1e-10) return null; // Lines are parallel
    
    const t = ((p1.x - p3.x) * (p3.y - p4.y) - (p1.y - p3.y) * (p3.x - p4.x)) / denom;
    const u = -((p1.x - p2.x) * (p1.y - p3.y) - (p1.y - p2.y) * (p1.x - p3.x)) / denom;
    
    if (t >= 0 && t <= 1 && u >= 0 && u <= 1) {
      return {
        x: p1.x + t * (p2.x - p1.x),
        y: p1.y + t * (p2.y - p1.y),
      };
    }
    
    return null;
  }

  // Reduce crossings by adjusting positions
  private reduceCrossings(
    nodes: OptimizedNode[],
    crossings: EdgeCrossing[],
    config: OptimizationConfig
  ): void {
    // Simple heuristic: move nodes slightly to reduce crossings
    const adjustment = 5;
    
    crossings.forEach(crossing => {
      const node1 = nodes.find(n => n.id === crossing.edge1.source);
      const node2 = nodes.find(n => n.id === crossing.edge2.source);
      
      if (node1 && node2) {
        // Small random adjustment
        node1.position.x += (Math.random() - 0.5) * adjustment;
        node1.position.y += (Math.random() - 0.5) * adjustment;
        node2.position.x += (Math.random() - 0.5) * adjustment;
        node2.position.y += (Math.random() - 0.5) * adjustment;
      }
    });
  }

  // Optimize node distribution
  private async optimizeNodeDistribution(
    nodes: OptimizedNode[],
    config: OptimizationConfig
  ): Promise<OptimizedNode[]> {
    // Calculate available space
    const bounds = this.calculateBounds(nodes);
    const availableWidth = this.viewport.width - config.layout.padding.left - config.layout.padding.right;
    const availableHeight = this.viewport.height - config.layout.padding.top - config.layout.padding.bottom;
    
    // Calculate density and adjust spacing if needed
    const density = nodes.length / (availableWidth * availableHeight);
    
    if (density > 0.001) { // Too dense
      // Increase spacing between nodes
      this.redistributeNodes(nodes, config, 1.2);
    } else if (density < 0.0001) { // Too sparse
      // Decrease spacing between nodes
      this.redistributeNodes(nodes, config, 0.8);
    }
    
    return nodes;
  }

  // Redistribute nodes with scaling factor
  private redistributeNodes(
    nodes: OptimizedNode[],
    config: OptimizationConfig,
    scaleFactor: number
  ): void {
    const center = this.calculateCenter(nodes);
    
    nodes.forEach(node => {
      const dx = node.position.x - center.x;
      const dy = node.position.y - center.y;
      
      node.position.x = center.x + dx * scaleFactor;
      node.position.y = center.y + dy * scaleFactor;
    });
  }

  // Apply virtualization for performance
  private applyVirtualization(nodes: OptimizedNode[], config: OptimizationConfig): void {
    if (!config.virtualization.enabled) return;
    
    // Calculate viewport bounds with buffer
    const viewportBounds = {
      left: this.viewport.x - config.virtualization.viewportBuffer,
      right: this.viewport.x + this.viewport.width + config.virtualization.viewportBuffer,
      top: this.viewport.y - config.virtualization.viewportBuffer,
      bottom: this.viewport.y + this.viewport.height + config.virtualization.viewportBuffer,
    };
    
    // Determine visibility and LOD level
    nodes.forEach(node => {
      const inViewport = this.isNodeInViewport(node, viewportBounds);
      
      if (inViewport) {
        node.visualProperties.isVisible = true;
        node.performanceProperties.isVirtualized = false;
        
        // Determine LOD level based on zoom
        if (this.viewport.zoom >= config.virtualization.lodThresholds.high) {
          node.performanceProperties.lodLevel = 0; // High detail
        } else if (this.viewport.zoom >= config.virtualization.lodThresholds.medium) {
          node.performanceProperties.lodLevel = 1; // Medium detail
        } else if (this.viewport.zoom >= config.virtualization.lodThresholds.low) {
          node.performanceProperties.lodLevel = 2; // Low detail
        } else {
          node.performanceProperties.lodLevel = 3; // Very low detail
        }
      } else {
        node.visualProperties.isVisible = false;
        node.performanceProperties.isVirtualized = true;
        node.performanceProperties.lodLevel = 3;
      }
    });
    
    // Priority-based visibility if enabled
    if (config.virtualization.priorityBased) {
      this.applyPriorityBasedVisibility(nodes, config);
    }
  }

  // Check if node is in viewport
  private isNodeInViewport(
    node: OptimizedNode,
    viewportBounds: { left: number; right: number; top: number; bottom: number }
  ): boolean {
    const nodeBounds = node.layoutProperties.boundingBox;
    
    return !(
      nodeBounds.x + nodeBounds.width < viewportBounds.left ||
      nodeBounds.x > viewportBounds.right ||
      nodeBounds.y + nodeBounds.height < viewportBounds.top ||
      nodeBounds.y > viewportBounds.bottom
    );
  }

  // Apply priority-based visibility
  private applyPriorityBasedVisibility(nodes: OptimizedNode[], config: OptimizationConfig): void {
    const visibleNodes = nodes.filter(node => node.visualProperties.isVisible);
    
    if (visibleNodes.length <= config.virtualization.maxVisibleNodes) return;
    
    // Sort by importance and select top nodes
    visibleNodes.sort((a, b) => b.visualProperties.importance - a.visualProperties.importance);
    
    visibleNodes.forEach((node, index) => {
      if (index >= config.virtualization.maxVisibleNodes) {
        node.visualProperties.isVisible = false;
        node.performanceProperties.isVirtualized = true;
      }
    });
  }

  // Calculate optimization result
  private calculateOptimizationResult(
    nodes: OptimizedNode[],
    config: OptimizationConfig,
    processingTime: number
  ): OptimizationResult {
    const bounds = this.calculateBounds(nodes);
    const visibleNodes = nodes.filter(node => node.visualProperties.isVisible);
    const virtualizedNodes = nodes.filter(node => node.performanceProperties.isVirtualized);
    const collisions = this.detectCollisions(nodes, config);
    const crossings = this.detectEdgeCrossings(nodes);
    
    // Calculate distribution score
    const distributionScore = this.calculateDistributionScore(nodes);
    
    // Calculate performance score
    const performanceScore = this.calculatePerformanceScore(nodes, processingTime);
    
    // Calculate zoom configuration
    const zoomConfig = this.calculateZoomConfiguration(bounds, config);
    
    return {
      optimizedNodes: nodes,
      layoutDimensions: {
        width: bounds.maxX - bounds.minX,
        height: bounds.maxY - bounds.minY,
        centerX: (bounds.minX + bounds.maxX) / 2,
        centerY: (bounds.minY + bounds.maxY) / 2,
        boundingBox: bounds,
      },
      
      optimizationMetrics: {
        totalNodes: nodes.length,
        visibleNodes: visibleNodes.length,
        virtualizedNodes: virtualizedNodes.length,
        collisionCount: collisions.length,
        edgeCrossings: crossings.length,
        distributionScore,
        performanceScore,
        iterations: config.optimization.maxIterations,
        processingTime,
      },
      
      zoomConfiguration: zoomConfig,
      
      performance: {
        frameRate: config.performance.frameRateTarget,
        memoryUsage: nodes.length * 0.001, // Simplified calculation
        renderComplexity: nodes.reduce((sum, node) => sum + node.performanceProperties.renderComplexity, 0),
        lodDistribution: this.calculateLodDistribution(nodes),
      },
    };
  }

  // Calculate zoom configuration
  private calculateZoomConfiguration(
    bounds: { minX: number; maxX: number; minY: number; maxY: number },
    config: OptimizationConfig
  ): OptimizationResult['zoomConfiguration'] {
    const contentWidth = bounds.maxX - bounds.minX;
    const contentHeight = bounds.maxY - bounds.minY;
    
    const scaleX = (this.viewport.width - config.zoom.fitPadding * 2) / contentWidth;
    const scaleY = (this.viewport.height - config.zoom.fitPadding * 2) / contentHeight;
    
    const fitZoom = Math.min(scaleX, scaleY, config.zoom.maxZoom);
    const recommendedZoom = Math.max(fitZoom * 0.9, config.zoom.minZoom);
    
    return {
      recommendedZoom,
      fitZoom,
      minZoom: config.zoom.minZoom,
      maxZoom: config.zoom.maxZoom,
      optimalCenter: {
        x: (bounds.minX + bounds.maxX) / 2,
        y: (bounds.minY + bounds.maxY) / 2,
      },
    };
  }

  // Helper methods
  private calculateImportance(entity: EntityNode): number {
    // Calculate importance based on entity properties
    let importance = 0.5; // Base importance
    
    // Layer importance
    const layerScores = {
      [LayerType.STRATEGIC]: 1.0,
      [LayerType.TACTICAL]: 0.8,
      [LayerType.OPERATIONAL]: 0.6,
      [LayerType.CROSS_CUTTING]: 0.4,
    };
    importance += layerScores[entity.layer] * 0.3;
    
    // Criticality importance
    const criticalityScores: Record<string, number> = {
      'CRITICAL': 1.0,
      'HIGH': 0.8,
      'MEDIUM': 0.6,
      'LOW': 0.4,
      'NONE': 0.2,
    };
    importance += (criticalityScores[entity.metadata.criticality] || 0.5) * 0.4;
    
    // Complexity (inverse - simpler is more important for layout)
    if (entity.metadata.complexity) {
      const complexityScores: Record<string, number> = {
        'VERY_LOW': 1.0,
        'LOW': 0.8,
        'MEDIUM': 0.6,
        'HIGH': 0.4,
        'VERY_HIGH': 0.2,
      };
      importance += (complexityScores[entity.metadata.complexity] || 0.5) * 0.3;
    }
    
    return Math.min(importance, 1.0);
  }

  private calculateRenderComplexity(entity: EntityNode): number {
    // Base complexity
    let complexity = 1.0;
    
    // Text length affects complexity
    complexity += (entity.name.length / 50) * 0.5;
    
    // Metadata affects complexity
    if (entity.metadata.description) {
      complexity += (entity.metadata.description.length / 200) * 0.3;
    }
    
    // Children count affects complexity
    complexity += entity.children.length * 0.1;
    
    return Math.min(complexity, 5.0);
  }

  private calculateBounds(nodes: OptimizedNode[]): { minX: number; maxX: number; minY: number; maxY: number } {
    if (nodes.length === 0) {
      return { minX: 0, maxX: 0, minY: 0, maxY: 0 };
    }
    
    let minX = nodes[0].position.x;
    let maxX = nodes[0].position.x + nodes[0].layoutProperties.width;
    let minY = nodes[0].position.y;
    let maxY = nodes[0].position.y + nodes[0].layoutProperties.height;
    
    nodes.forEach(node => {
      minX = Math.min(minX, node.position.x);
      maxX = Math.max(maxX, node.position.x + node.layoutProperties.width);
      minY = Math.min(minY, node.position.y);
      maxY = Math.max(maxY, node.position.y + node.layoutProperties.height);
    });
    
    return { minX, maxX, minY, maxY };
  }

  private calculateCenter(nodes: OptimizedNode[]): Position {
    if (nodes.length === 0) return { x: 0, y: 0 };
    
    const totalX = nodes.reduce((sum, node) => sum + node.position.x, 0);
    const totalY = nodes.reduce((sum, node) => sum + node.position.y, 0);
    
    return {
      x: totalX / nodes.length,
      y: totalY / nodes.length,
    };
  }

  private calculateDistributionScore(nodes: OptimizedNode[]): number {
    // Calculate how evenly distributed the nodes are
    if (nodes.length < 2) return 1.0;
    
    const bounds = this.calculateBounds(nodes);
    const area = (bounds.maxX - bounds.minX) * (bounds.maxY - bounds.minY);
    const density = nodes.length / area;
    
    // Calculate spacing variance
    let totalSpacing = 0;
    let spacingCount = 0;
    
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const dx = nodes[j].position.x - nodes[i].position.x;
        const dy = nodes[j].position.y - nodes[i].position.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        totalSpacing += distance;
        spacingCount++;
      }
    }
    
    const averageSpacing = totalSpacing / spacingCount;
    
    // Calculate variance
    let variance = 0;
    spacingCount = 0;
    
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const dx = nodes[j].position.x - nodes[i].position.x;
        const dy = nodes[j].position.y - nodes[i].position.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        variance += Math.pow(distance - averageSpacing, 2);
        spacingCount++;
      }
    }
    
    variance /= spacingCount;
    const standardDeviation = Math.sqrt(variance);
    
    // Lower standard deviation = better distribution
    const normalizedVariance = Math.min(standardDeviation / averageSpacing, 1.0);
    return 1.0 - normalizedVariance;
  }

  private calculatePerformanceScore(nodes: OptimizedNode[], processingTime: number): number {
    // Performance score based on processing time and complexity
    const targetTime = 1000; // Target 1 second
    const timeScore = Math.max(0, 1 - processingTime / targetTime);
    
    const averageComplexity = nodes.reduce((sum, node) => 
      sum + node.performanceProperties.renderComplexity, 0) / nodes.length;
    const complexityScore = Math.max(0, 1 - averageComplexity / 5.0);
    
    return (timeScore + complexityScore) / 2;
  }

  private calculateLodDistribution(nodes: OptimizedNode[]): Record<number, number> {
    const distribution: Record<number, number> = { 0: 0, 1: 0, 2: 0, 3: 0 };
    
    nodes.forEach(node => {
      distribution[node.performanceProperties.lodLevel]++;
    });
    
    return distribution;
  }

  private mergeConfig(base: OptimizationConfig, override: Partial<OptimizationConfig>): OptimizationConfig {
    return {
      layout: { ...base.layout, ...override.layout },
      optimization: { ...base.optimization, ...override.optimization },
      virtualization: { ...base.virtualization, ...override.virtualization },
      zoom: { ...base.zoom, ...override.zoom },
      collision: { ...base.collision, ...override.collision },
      performance: { ...base.performance, ...override.performance },
    };
  }

  private updateProgress(
    progress: OptimizationProgress,
    percent: number,
    message: string,
    stage?: OptimizationProgress['stage']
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
export const treeOptimizerUtils = {
  // Calculate optimal viewport for nodes
  calculateOptimalViewport: (nodes: OptimizedNode[]): ViewportConfig => {
    if (nodes.length === 0) {
      return { x: 0, y: 0, width: 1200, height: 800, zoom: 1.0, centerX: 600, centerY: 400 };
    }
    
    const bounds = nodes.reduce((acc, node) => ({
      minX: Math.min(acc.minX, node.position.x),
      maxX: Math.max(acc.maxX, node.position.x + node.layoutProperties.width),
      minY: Math.min(acc.minY, node.position.y),
      maxY: Math.max(acc.maxY, node.position.y + node.layoutProperties.height),
    }), { minX: Infinity, maxX: -Infinity, minY: Infinity, maxY: -Infinity });
    
    const width = bounds.maxX - bounds.minX;
    const height = bounds.maxY - bounds.minY;
    const centerX = bounds.minX + width / 2;
    const centerY = bounds.minY + height / 2;
    
    return {
      x: bounds.minX - 50,
      y: bounds.minY - 50,
      width: width + 100,
      height: height + 100,
      zoom: 1.0,
      centerX,
      centerY,
    };
  },

  // Get performance recommendations
  getPerformanceRecommendations: (result: OptimizationResult): string[] => {
    const recommendations: string[] = [];
    
    if (result.optimizationMetrics.collisionCount > 0) {
      recommendations.push(`${result.optimizationMetrics.collisionCount} collisions detected - consider increasing node spacing`);
    }
    
    if (result.optimizationMetrics.edgeCrossings > 10) {
      recommendations.push(`${result.optimizationMetrics.edgeCrossings} edge crossings - consider using hierarchical layout`);
    }
    
    if (result.optimizationMetrics.virtualizedNodes > result.optimizationMetrics.totalNodes * 0.8) {
      recommendations.push('High virtualization rate - consider increasing viewport or zoom level');
    }
    
    if (result.performance.renderComplexity > result.optimizationMetrics.totalNodes * 2) {
      recommendations.push('High render complexity - consider reducing node detail or using LOD');
    }
    
    if (result.optimizationMetrics.processingTime > 2000) {
      recommendations.push('Slow processing time - consider enabling performance mode or reducing iterations');
    }
    
    return recommendations;
  },

  // Calculate layout quality score
  calculateLayoutQuality: (result: OptimizationResult): number => {
    const distributionWeight = 0.3;
    const performanceWeight = 0.2;
    const collisionWeight = 0.2;
    const crossingWeight = 0.3;
    
    const collisionScore = Math.max(0, 1 - result.optimizationMetrics.collisionCount / result.optimizationMetrics.totalNodes);
    const crossingScore = Math.max(0, 1 - result.optimizationMetrics.edgeCrossings / (result.optimizationMetrics.totalNodes * 2));
    
    return (
      result.optimizationMetrics.distributionScore * distributionWeight +
      result.optimizationMetrics.performanceScore * performanceWeight +
      collisionScore * collisionWeight +
      crossingScore * crossingWeight
    );
  },

  // Get optimal algorithm for node count and structure
  getOptimalAlgorithm: (nodeCount: number, hasHierarchy: boolean): LayoutAlgorithm => {
    if (nodeCount < 50) {
      return hasHierarchy ? 'hierarchical-top-down' : 'force-directed-standard';
    } else if (nodeCount < 200) {
      return hasHierarchy ? 'hierarchical-top-down' : 'radial-standard';
    } else if (nodeCount < 1000) {
      return hasHierarchy ? 'compact-rectangular' : 'force-directed-standard';
    } else {
      return 'compact-rectangular';
    }
  },

  // Convert optimization result to visualization format
  toVisualizationFormat: (result: OptimizationResult) => {
    return {
      nodes: result.optimizedNodes
        .filter(node => node.visualProperties.isVisible)
        .map(node => ({
          id: node.id,
          data: node.entity,
          position: node.position,
          style: {
            width: node.layoutProperties.width,
            height: node.layoutProperties.height,
            opacity: node.visualProperties.opacity,
            transform: `scale(${node.visualProperties.scale})`,
          },
        })),
      edges: result.optimizedNodes
        .flatMap(node => 
          node.children.map(child => ({
            id: `${node.id}-${child.id}`,
            source: node.id,
            target: child.id,
            style: {
              opacity: node.visualProperties.isVisible && child.visualProperties.isVisible ? 1 : 0,
            },
          }))
        ),
      viewport: result.zoomConfiguration,
    };
  },
};

// Export default instance
export const treeOptimizer = new TreeOptimizer(); 