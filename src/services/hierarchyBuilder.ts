import { 
  EntityNode, 
  LayerType, 
  DomainType,
  Position 
} from '@/types';

// Hierarchy node interface with positioning and layout information
export interface HierarchyNode {
  id: string;
  entity: EntityNode;
  parent?: HierarchyNode;
  children: HierarchyNode[];
  level: number;
  depth: number;
  layer: LayerType;
  position: Position;
  layoutMetrics: {
    width: number;
    height: number;
    subtreeWidth: number;
    subtreeHeight: number;
    centerX: number;
    centerY: number;
    boundingBox: {
      minX: number;
      maxX: number;
      minY: number;
      maxY: number;
    };
  };
  visualProperties: {
    nodeSize: 'small' | 'medium' | 'large';
    importance: number; // 0-1 scale
    complexity: number; // 0-1 scale
    visibility: boolean;
    collapsed: boolean;
    highlighted: boolean;
    selected: boolean;
  };
  crossCuttingConcerns: string[]; // IDs of entities this spans across
  metadata: {
    isRoot: boolean;
    isLeaf: boolean;
    isCrossCutting: boolean;
    siblingIndex: number;
    siblingCount: number;
    pathFromRoot: string[];
    treeId: string;
  };
}

// Layer-based hierarchy structure
export interface LayerHierarchy {
  layer: LayerType;
  nodes: HierarchyNode[];
  rootNodes: HierarchyNode[];
  depth: number;
  metrics: {
    totalNodes: number;
    leafNodes: number;
    averageBranching: number;
    maxWidth: number;
    balance: number; // 0-1, 1 being perfectly balanced
  };
  layout: {
    startY: number;
    endY: number;
    height: number;
    spacing: number;
  };
}

// Complete hierarchy structure
export interface HierarchyStructure {
  layers: Map<LayerType, LayerHierarchy>;
  allNodes: Map<string, HierarchyNode>;
  rootNodes: HierarchyNode[];
  crossCuttingNodes: HierarchyNode[];
  forestMetrics: {
    totalNodes: number;
    totalTrees: number;
    maxDepth: number;
    averageDepth: number;
    totalLayers: number;
    crossCuttingCount: number;
    overallBalance: number;
    complexity: number;
  };
  layoutDimensions: {
    totalWidth: number;
    totalHeight: number;
    layerSpacing: number;
    nodeSpacing: number;
    margins: {
      top: number;
      bottom: number;
      left: number;
      right: number;
    };
  };
}

// Layout configuration
export interface LayoutConfig {
  algorithm: 'tidyTree' | 'force' | 'layered' | 'radial' | 'compact';
  nodeSize: {
    width: number;
    height: number;
    padding: number;
  };
  spacing: {
    horizontal: number;
    vertical: number;
    layer: number;
    sibling: number;
  };
  margins: {
    top: number;
    bottom: number;
    left: number;
    right: number;
  };
  layerOrder: LayerType[];
  crossCuttingHandling: 'duplicate' | 'reference' | 'bridge';
  balancing: {
    enabled: boolean;
    maxImbalance: number;
    rebalanceThreshold: number;
  };
  optimization: {
    enableCompression: boolean;
    minimizeCrossings: boolean;
    centerAlignment: boolean;
    dynamicSpacing: boolean;
  };
}

// Hierarchy builder configuration
export interface HierarchyConfig {
  layout: LayoutConfig;
  layerStrategy: 'strict' | 'flexible' | 'mixed';
  crossCuttingStrategy: 'include' | 'exclude' | 'separate';
  maxDepth: number;
  maxWidth: number;
  enableCaching: boolean;
  enableOptimization: boolean;
  memoryLimit: number; // MB
  batchSize: number;
}

// Traversal options
export interface TraversalOptions {
  order: 'depth-first' | 'breadth-first' | 'layer-first';
  direction: 'top-down' | 'bottom-up';
  includeMetadata: boolean;
  filter?: (node: HierarchyNode) => boolean;
  transform?: (node: HierarchyNode) => any;
  visitLimit?: number;
  layerFilter?: LayerType[];
}

// Restructuring operation
export interface RestructureOperation {
  type: 'move' | 'delete' | 'add' | 'merge' | 'split';
  nodeId: string;
  targetParentId?: string;
  newPosition?: Position;
  data?: any;
}

// Progress tracking for hierarchy building
export interface HierarchyProgress {
  stage: 'analyzing' | 'structuring' | 'positioning' | 'optimizing' | 'validating' | 'completed';
  progress: number;
  message: string;
  nodesProcessed: number;
  layersCompleted: number;
  currentLayer?: LayerType;
  memoryUsage: number;
}

// Default configuration
const DEFAULT_LAYOUT_CONFIG: LayoutConfig = {
  algorithm: 'tidyTree',
  nodeSize: {
    width: 120,
    height: 60,
    padding: 10,
  },
  spacing: {
    horizontal: 150,
    vertical: 80,
    layer: 120,
    sibling: 30,
  },
  margins: {
    top: 50,
    bottom: 50,
    left: 50,
    right: 50,
  },
  layerOrder: [
    LayerType.STRATEGIC,
    LayerType.TACTICAL,
    LayerType.OPERATIONAL,
    LayerType.CROSS_CUTTING
  ],
  crossCuttingHandling: 'reference',
  balancing: {
    enabled: true,
    maxImbalance: 0.3,
    rebalanceThreshold: 0.5,
  },
  optimization: {
    enableCompression: true,
    minimizeCrossings: true,
    centerAlignment: true,
    dynamicSpacing: true,
  },
};

const DEFAULT_HIERARCHY_CONFIG: HierarchyConfig = {
  layout: DEFAULT_LAYOUT_CONFIG,
  layerStrategy: 'flexible',
  crossCuttingStrategy: 'include',
  maxDepth: 15,
  maxWidth: 50,
  enableCaching: true,
  enableOptimization: true,
  memoryLimit: 512, // 512MB
  batchSize: 1000,
};

// Main hierarchy builder service
export class HierarchyBuilder {
  private config: HierarchyConfig;
  private cache: Map<string, any>;
  private progressCallback?: (progress: HierarchyProgress) => void;

  constructor(config: Partial<HierarchyConfig> = {}) {
    this.config = { ...DEFAULT_HIERARCHY_CONFIG, ...config };
    this.cache = new Map();
  }

  // Set progress callback
  setProgressCallback(callback: (progress: HierarchyProgress) => void): void {
    this.progressCallback = callback;
  }

  // Main hierarchy building method
  async buildHierarchy(entities: EntityNode[]): Promise<HierarchyStructure> {
    const startTime = Date.now();
    const progress: HierarchyProgress = {
      stage: 'analyzing',
      progress: 0,
      message: 'Analyzing entity structure...',
      nodesProcessed: 0,
      layersCompleted: 0,
      memoryUsage: 0,
    };

    try {
      this.updateProgress(progress, 5, 'Validating entities...');
      
      // Step 1: Validate and prepare entities
      const validatedEntities = this.validateEntities(entities);
      
      this.updateProgress(progress, 15, 'Analyzing layer distribution...', 'structuring');
      
      // Step 2: Analyze layer distribution
      const layerDistribution = this.analyzeLayerDistribution(validatedEntities);
      
      this.updateProgress(progress, 25, 'Building base hierarchy structures...');
      
      // Step 3: Build base hierarchy structures
      const baseHierarchy = await this.buildBaseHierarchy(validatedEntities, layerDistribution);
      
      this.updateProgress(progress, 40, 'Handling cross-cutting concerns...');
      
      // Step 4: Handle cross-cutting concerns
      const enhancedHierarchy = await this.handleCrossCuttingConcerns(baseHierarchy, validatedEntities);
      
      this.updateProgress(progress, 55, 'Calculating positions...', 'positioning');
      
      // Step 5: Calculate node positions using layout algorithm
      const positionedHierarchy = await this.calculatePositions(enhancedHierarchy);
      
      this.updateProgress(progress, 70, 'Optimizing layout...', 'optimizing');
      
      // Step 6: Optimize layout
      const optimizedHierarchy = this.config.enableOptimization 
        ? await this.optimizeLayout(positionedHierarchy)
        : positionedHierarchy;
      
      this.updateProgress(progress, 85, 'Calculating metrics...', 'validating');
      
      // Step 7: Calculate comprehensive metrics
      const finalHierarchy = this.calculateHierarchyMetrics(optimizedHierarchy);
      
      this.updateProgress(progress, 95, 'Validating hierarchy structure...');
      
      // Step 8: Validate structure
      this.validateHierarchyStructure(finalHierarchy);
      
      this.updateProgress(progress, 100, 'Hierarchy generation completed!', 'completed');
      
      return finalHierarchy;

    } catch (error) {
      throw new Error(`Hierarchy building failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  // Validate entities for hierarchy building
  private validateEntities(entities: EntityNode[]): EntityNode[] {
    const validatedEntities: EntityNode[] = [];
    const seenIds = new Set<string>();

    for (const entity of entities) {
      // Check for duplicates
      if (seenIds.has(entity.id)) {
        console.warn(`Duplicate entity ID: ${entity.id}`);
        continue;
      }

      // Validate required fields
      if (!entity.id || !entity.name || !entity.layer) {
        console.warn(`Entity missing required fields: ${entity.id}`);
        continue;
      }

      // Check for circular references
      if (entity.parentId === entity.id) {
        console.warn(`Entity ${entity.id} references itself as parent`);
        entity.parentId = undefined;
      }

      seenIds.add(entity.id);
      validatedEntities.push(entity);
    }

    return validatedEntities;
  }

  // Analyze layer distribution for optimal hierarchy building
  private analyzeLayerDistribution(entities: EntityNode[]): Map<LayerType, EntityNode[]> {
    const distribution = new Map<LayerType, EntityNode[]>();

    // Initialize layer maps
    this.config.layout.layerOrder.forEach(layer => {
      distribution.set(layer, []);
    });

    // Distribute entities by layer
    entities.forEach(entity => {
      const layerEntities = distribution.get(entity.layer) || [];
      layerEntities.push(entity);
      distribution.set(entity.layer, layerEntities);
    });

    return distribution;
  }

  // Build base hierarchy structure
  private async buildBaseHierarchy(
    entities: EntityNode[],
    layerDistribution: Map<LayerType, EntityNode[]>
  ): Promise<Partial<HierarchyStructure>> {
    const allNodes = new Map<string, HierarchyNode>();
    const layers = new Map<LayerType, LayerHierarchy>();
    const rootNodes: HierarchyNode[] = [];

    // Create hierarchy nodes for all entities
    entities.forEach((entity, index) => {
      const hierarchyNode = this.createHierarchyNode(entity, index);
      allNodes.set(entity.id, hierarchyNode);
    });

    // Build parent-child relationships
    entities.forEach(entity => {
      const node = allNodes.get(entity.id)!;
      
      if (entity.parentId && allNodes.has(entity.parentId)) {
        const parentNode = allNodes.get(entity.parentId)!;
        node.parent = parentNode;
        parentNode.children.push(node);
        node.metadata.pathFromRoot = [...parentNode.metadata.pathFromRoot, entity.id];
      } else {
        // Root node
        node.metadata.isRoot = true;
        node.metadata.pathFromRoot = [entity.id];
        rootNodes.push(node);
      }
    });

    // Calculate levels and depths
    this.calculateNodeLevelsAndDepths(rootNodes);

    // Build layer hierarchies
    for (const [layer, layerEntities] of layerDistribution) {
      const layerNodes = layerEntities.map(entity => allNodes.get(entity.id)!);
      const layerRootNodes = layerNodes.filter(node => node.metadata.isRoot);
      
      const layerHierarchy: LayerHierarchy = {
        layer,
        nodes: layerNodes,
        rootNodes: layerRootNodes,
        depth: this.calculateLayerDepth(layerNodes),
        metrics: this.calculateLayerMetrics(layerNodes),
        layout: {
          startY: 0,
          endY: 0,
          height: 0,
          spacing: this.config.layout.spacing.layer,
        },
      };

      layers.set(layer, layerHierarchy);
    }

    return {
      layers,
      allNodes,
      rootNodes,
    };
  }

  // Create hierarchy node from entity
  private createHierarchyNode(entity: EntityNode, index: number): HierarchyNode {
    const nodeSize = this.determineNodeSize(entity);
    const importance = this.calculateImportance(entity);
    const complexity = this.calculateComplexity(entity);

    return {
      id: entity.id,
      entity,
      children: [],
      level: 0,
      depth: 0,
      layer: entity.layer,
      position: entity.position || { x: 0, y: 0 },
      layoutMetrics: {
        width: this.config.layout.nodeSize.width,
        height: this.config.layout.nodeSize.height,
        subtreeWidth: 0,
        subtreeHeight: 0,
        centerX: 0,
        centerY: 0,
        boundingBox: {
          minX: 0,
          maxX: 0,
          minY: 0,
          maxY: 0,
        },
      },
      visualProperties: {
        nodeSize,
        importance,
        complexity,
        visibility: true,
        collapsed: false,
        highlighted: false,
        selected: false,
      },
      crossCuttingConcerns: [],
      metadata: {
        isRoot: false,
        isLeaf: true,
        isCrossCutting: false,
        siblingIndex: 0,
        siblingCount: 0,
        pathFromRoot: [],
        treeId: `tree-${index}`,
      },
    };
  }

  // Handle cross-cutting concerns that span multiple layers
  private async handleCrossCuttingConcerns(
    hierarchy: Partial<HierarchyStructure>,
    entities: EntityNode[]
  ): Promise<Partial<HierarchyStructure>> {
    const crossCuttingNodes: HierarchyNode[] = [];

    if (this.config.crossCuttingStrategy === 'exclude') {
      return { ...hierarchy, crossCuttingNodes };
    }

    // Identify cross-cutting concerns
    for (const [nodeId, node] of hierarchy.allNodes!) {
      const crossCuttingIds = this.identifyCrossCuttingConcerns(node, entities);
      
      if (crossCuttingIds.length > 0) {
        node.crossCuttingConcerns = crossCuttingIds;
        node.metadata.isCrossCutting = true;
        crossCuttingNodes.push(node);

        // Handle based on strategy
        if (this.config.crossCuttingStrategy === 'duplicate') {
          await this.duplicateCrossCuttingNode(node, hierarchy);
        } else if (this.config.crossCuttingStrategy === 'reference') {
          await this.createCrossCuttingReferences(node, hierarchy);
        }
      }
    }

    return { ...hierarchy, crossCuttingNodes };
  }

  // Calculate node positions using selected layout algorithm
  private async calculatePositions(hierarchy: Partial<HierarchyStructure>): Promise<Partial<HierarchyStructure>> {
    const algorithm = this.config.layout.algorithm;

    switch (algorithm) {
      case 'tidyTree':
        return this.calculateTidyTreeLayout(hierarchy);
      case 'force':
        return this.calculateForceDirectedLayout(hierarchy);
      case 'layered':
        return this.calculateLayeredLayout(hierarchy);
      case 'radial':
        return this.calculateRadialLayout(hierarchy);
      case 'compact':
        return this.calculateCompactLayout(hierarchy);
      default:
        return this.calculateTidyTreeLayout(hierarchy);
    }
  }

  // Tidy tree layout algorithm (Reingold-Tilford)
  private calculateTidyTreeLayout(hierarchy: Partial<HierarchyStructure>): Partial<HierarchyStructure> {
    const { layers, allNodes, rootNodes } = hierarchy;
    let currentY = this.config.layout.margins.top;

    // Position nodes layer by layer
    for (const layer of this.config.layout.layerOrder) {
      if (!layers!.has(layer)) continue;

      const layerHierarchy = layers!.get(layer)!;
      const layerRootNodes = layerHierarchy.rootNodes;

      // Calculate layer height
      const layerHeight = this.calculateLayerHeight(layerHierarchy);
      layerHierarchy.layout.startY = currentY;
      layerHierarchy.layout.height = layerHeight;
      layerHierarchy.layout.endY = currentY + layerHeight;

      // Position root nodes in this layer
      let currentX = this.config.layout.margins.left;
      
      for (const rootNode of layerRootNodes) {
        const subtreeWidth = this.calculateSubtreeWidth(rootNode);
        this.positionSubtree(rootNode, currentX, currentY, subtreeWidth);
        currentX += subtreeWidth + this.config.layout.spacing.horizontal;
      }

      currentY += layerHeight + this.config.layout.spacing.layer;
    }

    // Update layout dimensions
    const layoutDimensions = this.calculateLayoutDimensions(hierarchy);

    return { ...hierarchy, layoutDimensions };
  }

  // Force-directed layout algorithm
  private calculateForceDirectedLayout(hierarchy: Partial<HierarchyStructure>): Partial<HierarchyStructure> {
    const { allNodes } = hierarchy;
    const nodes = Array.from(allNodes!.values());
    
    // Initialize positions randomly if not set
    nodes.forEach(node => {
      if (!node.position.x || !node.position.y) {
        node.position.x = Math.random() * 1000;
        node.position.y = Math.random() * 800;
      }
    });

    // Run force simulation
    const iterations = 300;
    const cooling = 0.99;
    let temperature = 1.0;

    for (let i = 0; i < iterations; i++) {
      // Apply forces
      this.applyRepulsiveForces(nodes, temperature);
      this.applyAttractiveForces(nodes, temperature);
      this.applyLayerConstraints(nodes, temperature);
      
      temperature *= cooling;
    }

    // Update layout metrics
    this.updateLayoutMetrics(nodes);

    return hierarchy;
  }

  // Layered layout algorithm (Sugiyama-style)
  private calculateLayeredLayout(hierarchy: Partial<HierarchyStructure>): Partial<HierarchyStructure> {
    const { layers } = hierarchy;
    let currentY = this.config.layout.margins.top;

    // Position each layer
    for (const layer of this.config.layout.layerOrder) {
      if (!layers!.has(layer)) continue;

      const layerHierarchy = layers!.get(layer)!;
      const layerNodes = layerHierarchy.nodes;

      // Sort nodes by some criteria (e.g., number of connections, importance)
      layerNodes.sort((a, b) => b.visualProperties.importance - a.visualProperties.importance);

      // Position nodes in layer
      let currentX = this.config.layout.margins.left;
      layerNodes.forEach(node => {
        node.position.x = currentX;
        node.position.y = currentY;
        currentX += this.config.layout.nodeSize.width + this.config.layout.spacing.horizontal;
      });

      currentY += this.config.layout.nodeSize.height + this.config.layout.spacing.layer;
    }

    return hierarchy;
  }

  // Radial layout algorithm
  private calculateRadialLayout(hierarchy: Partial<HierarchyStructure>): Partial<HierarchyStructure> {
    const { rootNodes, allNodes } = hierarchy;
    const centerX = 500; // Center of the layout
    const centerY = 400;
    const baseRadius = 150;

    rootNodes!.forEach((rootNode, index) => {
      const angle = (2 * Math.PI * index) / rootNodes!.length;
      this.positionRadialSubtree(rootNode, centerX, centerY, baseRadius, angle, 0);
    });

    return hierarchy;
  }

  // Compact layout algorithm
  private calculateCompactLayout(hierarchy: Partial<HierarchyStructure>): Partial<HierarchyStructure> {
    // Implement a space-efficient layout
    const { allNodes } = hierarchy;
    const nodes = Array.from(allNodes!.values());

    // Use a bin-packing approach for compact layout
    this.packNodesCompactly(nodes);

    return hierarchy;
  }

  // Optimize layout for better visualization
  private async optimizeLayout(hierarchy: Partial<HierarchyStructure>): Promise<Partial<HierarchyStructure>> {
    if (!this.config.layout.optimization.enableCompression) {
      return hierarchy;
    }

    // Edge crossing minimization
    if (this.config.layout.optimization.minimizeCrossings) {
      this.minimizeEdgeCrossings(hierarchy);
    }

    // Center alignment
    if (this.config.layout.optimization.centerAlignment) {
      this.applyCenterAlignment(hierarchy);
    }

    // Dynamic spacing
    if (this.config.layout.optimization.dynamicSpacing) {
      this.applyDynamicSpacing(hierarchy);
    }

    return hierarchy;
  }

  // Calculate comprehensive hierarchy metrics
  private calculateHierarchyMetrics(hierarchy: Partial<HierarchyStructure>): HierarchyStructure {
    const { layers, allNodes, rootNodes, crossCuttingNodes } = hierarchy;

    const forestMetrics = {
      totalNodes: allNodes!.size,
      totalTrees: rootNodes!.length,
      maxDepth: Math.max(...Array.from(allNodes!.values()).map(node => node.depth)),
      averageDepth: Array.from(allNodes!.values()).reduce((sum, node) => sum + node.depth, 0) / allNodes!.size,
      totalLayers: layers!.size,
      crossCuttingCount: crossCuttingNodes!.length,
      overallBalance: this.calculateOverallBalance(hierarchy),
      complexity: this.calculateOverallComplexity(hierarchy),
    };

    const layoutDimensions = this.calculateLayoutDimensions(hierarchy);

    return {
      layers: layers!,
      allNodes: allNodes!,
      rootNodes: rootNodes!,
      crossCuttingNodes: crossCuttingNodes!,
      forestMetrics,
      layoutDimensions,
    };
  }

  // Memory-efficient tree traversal methods
  traverseHierarchy(
    hierarchy: HierarchyStructure,
    options: TraversalOptions,
    callback: (node: HierarchyNode, context: any) => void
  ): void {
    const { order, direction, includeMetadata, filter, visitLimit, layerFilter } = options;
    let visitCount = 0;

    const traverse = (node: HierarchyNode, context: any) => {
      if (visitLimit && visitCount >= visitLimit) return;
      if (filter && !filter(node)) return;
      if (layerFilter && !layerFilter.includes(node.layer)) return;

      const nodeContext = includeMetadata 
        ? { ...context, metadata: node.metadata, path: node.metadata.pathFromRoot }
        : context;

      callback(node, nodeContext);
      visitCount++;

      // Traverse children based on order and direction
      const children = direction === 'bottom-up' 
        ? [...node.children].reverse() 
        : node.children;

      if (order === 'breadth-first') {
        // For breadth-first, we need a queue
        const queue = children.map(child => ({ node: child, context: { ...nodeContext, level: node.level + 1 } }));
        
        while (queue.length > 0 && (!visitLimit || visitCount < visitLimit)) {
          const { node: childNode, context: childContext } = queue.shift()!;
          traverse(childNode, childContext);
        }
      } else {
        // Depth-first traversal
        children.forEach(child => {
          traverse(child, { ...nodeContext, level: node.level + 1 });
        });
      }
    };

    // Start traversal from root nodes
    const roots = order === 'layer-first' 
      ? this.getNodesByLayerOrder(hierarchy)
      : hierarchy.rootNodes;

    roots.forEach(rootNode => {
      traverse(rootNode, { level: 0 });
    });
  }

  // Dynamic hierarchy restructuring
  async restructureHierarchy(
    hierarchy: HierarchyStructure,
    operations: RestructureOperation[]
  ): Promise<HierarchyStructure> {
    const updatedHierarchy = { ...hierarchy };

    for (const operation of operations) {
      switch (operation.type) {
        case 'move':
          await this.moveNode(updatedHierarchy, operation);
          break;
        case 'delete':
          await this.deleteNode(updatedHierarchy, operation);
          break;
        case 'add':
          await this.addNode(updatedHierarchy, operation);
          break;
        case 'merge':
          await this.mergeNodes(updatedHierarchy, operation);
          break;
        case 'split':
          await this.splitNode(updatedHierarchy, operation);
          break;
      }
    }

    // Recalculate positions and metrics after restructuring
    const repositionedHierarchy = await this.calculatePositions(updatedHierarchy);
    return this.calculateHierarchyMetrics(repositionedHierarchy);
  }

  // Helper methods for layout calculations
  private calculateSubtreeWidth(node: HierarchyNode): number {
    if (node.children.length === 0) {
      return this.config.layout.nodeSize.width;
    }

    let totalWidth = 0;
    node.children.forEach(child => {
      totalWidth += this.calculateSubtreeWidth(child);
    });

    return Math.max(totalWidth, this.config.layout.nodeSize.width);
  }

  private positionSubtree(node: HierarchyNode, x: number, y: number, subtreeWidth: number): void {
    // Position current node
    node.position.x = x + subtreeWidth / 2 - this.config.layout.nodeSize.width / 2;
    node.position.y = y;

    // Update layout metrics
    node.layoutMetrics.centerX = x + subtreeWidth / 2;
    node.layoutMetrics.centerY = y + this.config.layout.nodeSize.height / 2;
    node.layoutMetrics.subtreeWidth = subtreeWidth;

    // Position children
    if (node.children.length > 0) {
      let currentX = x;
      const childY = y + this.config.layout.nodeSize.height + this.config.layout.spacing.vertical;

      node.children.forEach(child => {
        const childSubtreeWidth = this.calculateSubtreeWidth(child);
        this.positionSubtree(child, currentX, childY, childSubtreeWidth);
        currentX += childSubtreeWidth + this.config.layout.spacing.sibling;
      });
    }

    // Update metadata
    node.metadata.isLeaf = node.children.length === 0;
  }

  private positionRadialSubtree(
    node: HierarchyNode,
    centerX: number,
    centerY: number,
    radius: number,
    angle: number,
    depth: number
  ): void {
    const x = centerX + radius * Math.cos(angle);
    const y = centerY + radius * Math.sin(angle);

    node.position.x = x;
    node.position.y = y;
    node.layoutMetrics.centerX = x;
    node.layoutMetrics.centerY = y;

    // Position children in a circle around this node
    if (node.children.length > 0) {
      const childRadius = radius * 0.7; // Smaller radius for children
      const angleIncrement = (2 * Math.PI) / node.children.length;

      node.children.forEach((child, index) => {
        const childAngle = angle + (index * angleIncrement);
        this.positionRadialSubtree(child, x, y, childRadius, childAngle, depth + 1);
      });
    }
  }

  private packNodesCompactly(nodes: HierarchyNode[]): void {
    // Simple bin-packing algorithm for compact layout
    nodes.sort((a, b) => b.visualProperties.importance - a.visualProperties.importance);

    let currentX = this.config.layout.margins.left;
    let currentY = this.config.layout.margins.top;
    let rowHeight = 0;
    const maxWidth = 1200; // Maximum row width

    nodes.forEach(node => {
      if (currentX + this.config.layout.nodeSize.width > maxWidth) {
        // Move to next row
        currentX = this.config.layout.margins.left;
        currentY += rowHeight + this.config.layout.spacing.vertical;
        rowHeight = 0;
      }

      node.position.x = currentX;
      node.position.y = currentY;

      currentX += this.config.layout.nodeSize.width + this.config.layout.spacing.horizontal;
      rowHeight = Math.max(rowHeight, this.config.layout.nodeSize.height);
    });
  }

  // Helper methods for calculations
  private calculateNodeLevelsAndDepths(rootNodes: HierarchyNode[]): void {
    const calculateRecursive = (node: HierarchyNode, level: number, depth: number) => {
      node.level = level;
      node.depth = depth;

      node.children.forEach((child, index) => {
        child.metadata.siblingIndex = index;
        child.metadata.siblingCount = node.children.length;
        calculateRecursive(child, level + 1, depth + 1);
      });
    };

    rootNodes.forEach(rootNode => {
      calculateRecursive(rootNode, 0, 0);
    });
  }

  private calculateLayerDepth(nodes: HierarchyNode[]): number {
    return Math.max(...nodes.map(node => node.depth), 0);
  }

  private calculateLayerMetrics(nodes: HierarchyNode[]): LayerHierarchy['metrics'] {
    const leafNodes = nodes.filter(node => node.metadata.isLeaf);
    const totalBranching = nodes.reduce((sum, node) => sum + node.children.length, 0);
    const averageBranching = totalBranching / Math.max(nodes.length - leafNodes.length, 1);

    // Calculate max width (max nodes at any level)
    const levelCounts = new Map<number, number>();
    nodes.forEach(node => {
      levelCounts.set(node.level, (levelCounts.get(node.level) || 0) + 1);
    });
    const maxWidth = Math.max(...levelCounts.values(), 0);

    // Calculate balance (simplified measure)
    const balance = this.calculateLayerBalance(nodes);

    return {
      totalNodes: nodes.length,
      leafNodes: leafNodes.length,
      averageBranching,
      maxWidth,
      balance,
    };
  }

  private calculateLayerHeight(layerHierarchy: LayerHierarchy): number {
    const baseHeight = this.config.layout.nodeSize.height;
    const levels = layerHierarchy.depth + 1;
    return baseHeight * levels + this.config.layout.spacing.vertical * (levels - 1);
  }

  private calculateLayoutDimensions(hierarchy: Partial<HierarchyStructure>): HierarchyStructure['layoutDimensions'] {
    const nodes = Array.from(hierarchy.allNodes!.values());
    
    if (nodes.length === 0) {
      return {
        totalWidth: 0,
        totalHeight: 0,
        layerSpacing: this.config.layout.spacing.layer,
        nodeSpacing: this.config.layout.spacing.horizontal,
        margins: this.config.layout.margins,
      };
    }

    const minX = Math.min(...nodes.map(node => node.position.x));
    const maxX = Math.max(...nodes.map(node => node.position.x + this.config.layout.nodeSize.width));
    const minY = Math.min(...nodes.map(node => node.position.y));
    const maxY = Math.max(...nodes.map(node => node.position.y + this.config.layout.nodeSize.height));

    return {
      totalWidth: maxX - minX + this.config.layout.margins.left + this.config.layout.margins.right,
      totalHeight: maxY - minY + this.config.layout.margins.top + this.config.layout.margins.bottom,
      layerSpacing: this.config.layout.spacing.layer,
      nodeSpacing: this.config.layout.spacing.horizontal,
      margins: this.config.layout.margins,
    };
  }

  private determineNodeSize(entity: EntityNode): 'small' | 'medium' | 'large' {
    const importance = this.calculateImportance(entity);
    
    if (importance >= 0.8) return 'large';
    if (importance >= 0.6) return 'medium';
    return 'small';
  }

  private calculateImportance(entity: EntityNode): number {
    let importance = 0;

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

    // Number of children (if any)
    importance += Math.min(entity.children.length * 0.1, 0.3);

    return Math.min(importance, 1.0);
  }

  private calculateComplexity(entity: EntityNode): number {
    // Simplified complexity calculation
    let complexity = 0;

    // Base complexity from metadata
    if (entity.metadata.complexity) {
      const complexityScores: Record<string, number> = {
        'VERY_HIGH': 1.0,
        'HIGH': 0.8,
        'MEDIUM': 0.6,
        'LOW': 0.4,
        'VERY_LOW': 0.2,
      };
      complexity = complexityScores[entity.metadata.complexity] || 0.5;
    }

    return complexity;
  }

  private identifyCrossCuttingConcerns(node: HierarchyNode, entities: EntityNode[]): string[] {
    // Identify entities that this node might span across
    const concerns: string[] = [];

    // Check for entities in different layers with same domain
    entities.forEach(entity => {
      if (entity.id !== node.id && 
          entity.layer !== node.layer && 
          entity.domain === node.entity.domain) {
        concerns.push(entity.id);
      }
    });

    return concerns;
  }

  private async duplicateCrossCuttingNode(
    node: HierarchyNode, 
    hierarchy: Partial<HierarchyStructure>
  ): Promise<void> {
    // Create duplicate nodes in other layers
    // Implementation would create copies in relevant layers
  }

  private async createCrossCuttingReferences(
    node: HierarchyNode,
    hierarchy: Partial<HierarchyStructure>
  ): Promise<void> {
    // Create reference connections to other layers
    // Implementation would create visual references
  }

  private applyRepulsiveForces(nodes: HierarchyNode[], temperature: number): void {
    const repulsionStrength = 1000 * temperature;

    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const node1 = nodes[i];
        const node2 = nodes[j];

        const dx = node2.position.x - node1.position.x;
        const dy = node2.position.y - node1.position.y;
        const distance = Math.sqrt(dx * dx + dy * dy) || 1;

        const force = repulsionStrength / (distance * distance);
        const fx = (dx / distance) * force;
        const fy = (dy / distance) * force;

        node1.position.x -= fx;
        node1.position.y -= fy;
        node2.position.x += fx;
        node2.position.y += fy;
      }
    }
  }

  private applyAttractiveForces(nodes: HierarchyNode[], temperature: number): void {
    const attractionStrength = 0.1 * temperature;

    nodes.forEach(node => {
      node.children.forEach(child => {
        const dx = child.position.x - node.position.x;
        const dy = child.position.y - node.position.y;
        const distance = Math.sqrt(dx * dx + dy * dy) || 1;

        const force = attractionStrength * distance;
        const fx = (dx / distance) * force;
        const fy = (dy / distance) * force;

        node.position.x += fx * 0.5;
        node.position.y += fy * 0.5;
        child.position.x -= fx * 0.5;
        child.position.y -= fy * 0.5;
      });
    });
  }

  private applyLayerConstraints(nodes: HierarchyNode[], temperature: number): void {
    // Apply constraints to keep nodes within their layer boundaries
    const layerPositions = new Map<LayerType, number>();
    
    this.config.layout.layerOrder.forEach((layer, index) => {
      layerPositions.set(layer, index * this.config.layout.spacing.layer);
    });

    nodes.forEach(node => {
      const targetY = layerPositions.get(node.layer) || 0;
      const dy = targetY - node.position.y;
      node.position.y += dy * 0.1 * temperature;
    });
  }

  private updateLayoutMetrics(nodes: HierarchyNode[]): void {
    nodes.forEach(node => {
      node.layoutMetrics.centerX = node.position.x + this.config.layout.nodeSize.width / 2;
      node.layoutMetrics.centerY = node.position.y + this.config.layout.nodeSize.height / 2;
      
      node.layoutMetrics.boundingBox = {
        minX: node.position.x,
        maxX: node.position.x + this.config.layout.nodeSize.width,
        minY: node.position.y,
        maxY: node.position.y + this.config.layout.nodeSize.height,
      };
    });
  }

  private minimizeEdgeCrossings(hierarchy: Partial<HierarchyStructure>): void {
    // Implement edge crossing minimization algorithm
    // This would use techniques like layer-by-layer sweeping
  }

  private applyCenterAlignment(hierarchy: Partial<HierarchyStructure>): void {
    // Center-align subtrees and layers
    const { layers } = hierarchy;
    
    layers!.forEach(layerHierarchy => {
      // Center-align nodes within each layer
      const nodes = layerHierarchy.nodes;
      if (nodes.length === 0) return;

      const totalWidth = nodes.reduce((sum, node) => sum + this.config.layout.nodeSize.width, 0);
      const spacing = (nodes.length - 1) * this.config.layout.spacing.horizontal;
      const layerWidth = totalWidth + spacing;
      
      let startX = (this.calculateLayoutDimensions(hierarchy).totalWidth - layerWidth) / 2;
      
      nodes.forEach(node => {
        node.position.x = startX;
        startX += this.config.layout.nodeSize.width + this.config.layout.spacing.horizontal;
      });
    });
  }

  private applyDynamicSpacing(hierarchy: Partial<HierarchyStructure>): void {
    // Adjust spacing based on node importance and complexity
    const nodes = Array.from(hierarchy.allNodes!.values());
    
    nodes.forEach(node => {
      const spacingMultiplier = 1 + (node.visualProperties.importance * 0.5);
      // Adjust spacing for this node's children
      node.children.forEach((child, index) => {
        if (index > 0) {
          child.position.x += this.config.layout.spacing.sibling * spacingMultiplier * index;
        }
      });
    });
  }

  private calculateOverallBalance(hierarchy: Partial<HierarchyStructure>): number {
    // Calculate overall hierarchy balance
    const trees = hierarchy.rootNodes!;
    if (trees.length === 0) return 1.0;

    let totalBalance = 0;
    trees.forEach(tree => {
      totalBalance += this.calculateTreeBalance(tree);
    });

    return totalBalance / trees.length;
  }

  private calculateTreeBalance(node: HierarchyNode): number {
    if (node.children.length === 0) return 1.0;

    // Calculate balance based on subtree sizes
    const childSizes = node.children.map(child => this.getSubtreeSize(child));
    const maxSize = Math.max(...childSizes);
    const minSize = Math.min(...childSizes);

    const balance = minSize / maxSize;
    
    // Recursively calculate balance for children
    let childBalance = 0;
    node.children.forEach(child => {
      childBalance += this.calculateTreeBalance(child);
    });
    childBalance /= node.children.length;

    return (balance + childBalance) / 2;
  }

  private getSubtreeSize(node: HierarchyNode): number {
    let size = 1;
    node.children.forEach(child => {
      size += this.getSubtreeSize(child);
    });
    return size;
  }

  private calculateOverallComplexity(hierarchy: Partial<HierarchyStructure>): number {
    const nodes = Array.from(hierarchy.allNodes!.values());
    const totalComplexity = nodes.reduce((sum, node) => sum + node.visualProperties.complexity, 0);
    return totalComplexity / nodes.length;
  }

  private calculateLayerBalance(nodes: HierarchyNode[]): number {
    if (nodes.length === 0) return 1.0;

    // Calculate balance based on distribution across levels
    const levelCounts = new Map<number, number>();
    nodes.forEach(node => {
      levelCounts.set(node.level, (levelCounts.get(node.level) || 0) + 1);
    });

    const counts = Array.from(levelCounts.values());
    const maxCount = Math.max(...counts);
    const minCount = Math.min(...counts);

    return minCount / maxCount;
  }

  private getNodesByLayerOrder(hierarchy: HierarchyStructure): HierarchyNode[] {
    const nodesByLayer: HierarchyNode[] = [];
    
    this.config.layout.layerOrder.forEach(layer => {
      if (hierarchy.layers.has(layer)) {
        nodesByLayer.push(...hierarchy.layers.get(layer)!.rootNodes);
      }
    });

    return nodesByLayer;
  }

  private validateHierarchyStructure(hierarchy: HierarchyStructure): void {
    // Validate the hierarchy structure for consistency
    const errors: string[] = [];

    // Check for orphaned nodes
    hierarchy.allNodes.forEach((node, id) => {
      if (node.parent && !hierarchy.allNodes.has(node.parent.id)) {
        errors.push(`Node ${id} has invalid parent reference`);
      }
    });

    // Check for cycles
    const visited = new Set<string>();
    const detectCycle = (node: HierarchyNode, path: Set<string>): boolean => {
      if (path.has(node.id)) return true;
      if (visited.has(node.id)) return false;

      visited.add(node.id);
      path.add(node.id);

      for (const child of node.children) {
        if (detectCycle(child, path)) return true;
      }

      path.delete(node.id);
      return false;
    };

    hierarchy.rootNodes.forEach(root => {
      if (detectCycle(root, new Set())) {
        errors.push(`Cycle detected in tree starting from ${root.id}`);
      }
    });

    if (errors.length > 0) {
      console.warn('Hierarchy validation errors:', errors);
    }
  }

  // Restructuring operations
  private async moveNode(hierarchy: HierarchyStructure, operation: RestructureOperation): Promise<void> {
    const node = hierarchy.allNodes.get(operation.nodeId);
    const targetParent = operation.targetParentId ? hierarchy.allNodes.get(operation.targetParentId) : null;

    if (!node) throw new Error(`Node ${operation.nodeId} not found`);

    // Remove from current parent
    if (node.parent) {
      node.parent.children = node.parent.children.filter(child => child.id !== node.id);
    } else {
      hierarchy.rootNodes = hierarchy.rootNodes.filter(root => root.id !== node.id);
    }

    // Add to new parent
    if (targetParent) {
      node.parent = targetParent;
      targetParent.children.push(node);
      targetParent.metadata.isLeaf = false;
    } else {
      node.parent = undefined;
      hierarchy.rootNodes.push(node);
      node.metadata.isRoot = true;
    }

    // Update position if provided
    if (operation.newPosition) {
      node.position = operation.newPosition;
    }
  }

  private async deleteNode(hierarchy: HierarchyStructure, operation: RestructureOperation): Promise<void> {
    const node = hierarchy.allNodes.get(operation.nodeId);
    if (!node) throw new Error(`Node ${operation.nodeId} not found`);

    // Remove from parent
    if (node.parent) {
      node.parent.children = node.parent.children.filter(child => child.id !== node.id);
    } else {
      hierarchy.rootNodes = hierarchy.rootNodes.filter(root => root.id !== node.id);
    }

    // Handle children (promote them to the deleted node's level)
    node.children.forEach(child => {
      if (node.parent) {
        child.parent = node.parent;
        node.parent.children.push(child);
      } else {
        child.parent = undefined;
        hierarchy.rootNodes.push(child);
        child.metadata.isRoot = true;
      }
    });

    // Remove from all collections
    hierarchy.allNodes.delete(operation.nodeId);
  }

  private async addNode(hierarchy: HierarchyStructure, operation: RestructureOperation): Promise<void> {
    // Implementation for adding new nodes
    const newEntity = operation.data as EntityNode;
    const newNode = this.createHierarchyNode(newEntity, hierarchy.allNodes.size);
    
    hierarchy.allNodes.set(newNode.id, newNode);

    // Add to parent if specified
    if (operation.targetParentId) {
      const parent = hierarchy.allNodes.get(operation.targetParentId);
      if (parent) {
        newNode.parent = parent;
        parent.children.push(newNode);
        parent.metadata.isLeaf = false;
      }
    } else {
      hierarchy.rootNodes.push(newNode);
      newNode.metadata.isRoot = true;
    }
  }

  private async mergeNodes(hierarchy: HierarchyStructure, operation: RestructureOperation): Promise<void> {
    // Implementation for merging nodes
    // This would combine multiple nodes into a single node
  }

  private async splitNode(hierarchy: HierarchyStructure, operation: RestructureOperation): Promise<void> {
    // Implementation for splitting a node into multiple nodes
    // This would break a node into constituent parts
  }

  private updateProgress(
    progress: HierarchyProgress,
    percent: number,
    message: string,
    stage?: HierarchyProgress['stage']
  ): void {
    progress.progress = Math.min(percent, 100);
    progress.message = message;
    if (stage) progress.stage = stage;

    // Calculate memory usage (simplified)
    if (typeof process !== 'undefined' && process.memoryUsage) {
      const memUsage = process.memoryUsage();
      progress.memoryUsage = memUsage.heapUsed / 1024 / 1024; // MB
    }

    if (this.progressCallback) {
      this.progressCallback({ ...progress });
    }
  }
}

// Utility functions for external use
export const hierarchyBuilderUtils = {
  // Find node by ID
  findNode: (hierarchy: HierarchyStructure, nodeId: string): HierarchyNode | undefined => {
    return hierarchy.allNodes.get(nodeId);
  },

  // Get all nodes at a specific level
  getNodesAtLevel: (hierarchy: HierarchyStructure, level: number): HierarchyNode[] => {
    return Array.from(hierarchy.allNodes.values()).filter(node => node.level === level);
  },

  // Get all nodes in a specific layer
  getNodesInLayer: (hierarchy: HierarchyStructure, layer: LayerType): HierarchyNode[] => {
    const layerHierarchy = hierarchy.layers.get(layer);
    return layerHierarchy ? layerHierarchy.nodes : [];
  },

  // Calculate path between two nodes
  findPath: (hierarchy: HierarchyStructure, fromId: string, toId: string): string[] => {
    const fromNode = hierarchy.allNodes.get(fromId);
    const toNode = hierarchy.allNodes.get(toId);
    
    if (!fromNode || !toNode) return [];

    // Find common ancestor and build path
    const fromPath = fromNode.metadata.pathFromRoot;
    const toPath = toNode.metadata.pathFromRoot;
    
    // Find common prefix
    let commonLength = 0;
    while (commonLength < fromPath.length && 
           commonLength < toPath.length && 
           fromPath[commonLength] === toPath[commonLength]) {
      commonLength++;
    }

    // Build path: from -> common ancestor -> to
    const upPath = fromPath.slice(commonLength).reverse();
    const downPath = toPath.slice(commonLength);
    
    return [...upPath, ...downPath];
  },

  // Get subtree as flat array
  getSubtreeNodes: (node: HierarchyNode): HierarchyNode[] => {
    const nodes: HierarchyNode[] = [node];
    node.children.forEach(child => {
      nodes.push(...hierarchyBuilderUtils.getSubtreeNodes(child));
    });
    return nodes;
  },

  // Calculate bounding box for a set of nodes
  calculateBoundingBox: (nodes: HierarchyNode[]) => {
    if (nodes.length === 0) return { minX: 0, maxX: 0, minY: 0, maxY: 0 };

    const minX = Math.min(...nodes.map(node => node.layoutMetrics.boundingBox.minX));
    const maxX = Math.max(...nodes.map(node => node.layoutMetrics.boundingBox.maxX));
    const minY = Math.min(...nodes.map(node => node.layoutMetrics.boundingBox.minY));
    const maxY = Math.max(...nodes.map(node => node.layoutMetrics.boundingBox.maxY));

    return { minX, maxX, minY, maxY };
  },
};

// Export default instance
export const hierarchyBuilder = new HierarchyBuilder(); 