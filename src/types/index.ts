// Core Architecture Types
export interface ArchitectureComponent {
  id: string;
  name: string;
  type: ComponentType;
  description?: string;
  status: ComponentStatus;
  dependencies: string[];
  metadata: Record<string, any>;
  position?: Position;
}

export interface Position {
  x: number;
  y: number;
}

export type ComponentType = 
  | 'service'
  | 'database'
  | 'api'
  | 'frontend'
  | 'backend'
  | 'external'
  | 'integration'
  | 'queue';

export type ComponentStatus = 
  | 'active'
  | 'inactive'
  | 'deprecated'
  | 'planned'
  | 'maintenance';

// Enhanced Attribute Interface for PK/FK Detection
export interface Attribute {
  name: string;
  displayName: string; // name without (PK)/(FK) suffix
  type: 'pk' | 'fk' | 'regular';
  isPrimaryKey: boolean;
  isForeignKey: boolean;
  targetEntity?: string; // for FK attributes
  targetField?: string; // for FK attributes
  dataType?: string;
  isRequired?: boolean;
  isUnique?: boolean;
  defaultValue?: any;
  sampleValue?: any;
  description?: string;
}

// Enhanced Relationship Interface
export interface Relationship {
  id: string;
  sourceEntity: string;
  sourceField: string;
  targetEntity: string;
  targetField: string;
  type: 'one-to-many' | 'many-to-one' | 'one-to-one';
  lineThickness: number; // 1-3 for different thicknesses
  color: string;
  description?: string;
  strength?: 'strong' | 'medium' | 'weak';
  direction?: 'unidirectional' | 'bidirectional';
}

// Data Import Types
export interface ImportedData {
  components: ArchitectureComponent[];
  connections: Connection[];
  metadata: ImportMetadata;
}

export interface Connection {
  id: string;
  sourceId: string;
  targetId: string;
  type: ConnectionType;
  description?: string;
}

export type ConnectionType = 
  | 'api_call'
  | 'data_flow'
  | 'dependency'
  | 'integration'
  | 'message_queue';

export interface ImportMetadata {
  source: string;
  timestamp: Date;
  version: string;
}

// Visualization Types
export interface DiagramNode {
  id: string;
  type: string;
  data: {
    label: string;
    component: ArchitectureComponent;
  };
  position: Position;
  style?: Record<string, any>;
}

export interface DiagramEdge {
  id: string;
  source: string;
  target: string;
  type?: string;
  data?: {
    connection: Connection;
  };
  style?: Record<string, any>;
}

// Analytics Types
export interface ArchitectureMetrics {
  totalComponents: number;
  activeServices: number;
  dataSources: number;
  dependencies: number;
  healthScore: number;
}

export interface ComponentMetric {
  componentId: string;
  name: string;
  dependencies: number;
  dependents: number;
  complexity: number;
  lastUpdated: Date;
}

// === NEW COMPREHENSIVE ENTERPRISE ARCHITECTURE TYPES ===

// Enterprise Architecture Layer Types
export enum LevelType {
  STRATEGIC = 'STRATEGIC',
  TACTICAL = 'TACTICAL', 
  OPERATIONAL = 'OPERATIONAL',
  CROSS_CUTTING = 'CROSS_CUTTING'
}

// Keep LayerType for backward compatibility
export enum LayerType {
  STRATEGIC = 'STRATEGIC',
  TACTICAL = 'TACTICAL', 
  OPERATIONAL = 'OPERATIONAL',
  CROSS_CUTTING = 'CROSS_CUTTING'
}

// Enterprise Domain Types
export enum DomainType {
  BUSINESS = 'BUSINESS',
  TECHNOLOGY = 'TECHNOLOGY',
  DATA = 'DATA',
  SECURITY = 'SECURITY',
  APPLICATION = 'APPLICATION',
  INFRASTRUCTURE = 'INFRASTRUCTURE',
  INFORMATION = 'INFORMATION',
  PROCESS = 'PROCESS',
  SERVICE = 'SERVICE',
  INTEGRATION = 'INTEGRATION',
  CLOUD = 'CLOUD',
  NETWORK = 'NETWORK',
  GOVERNANCE = 'GOVERNANCE',
  RISK = 'RISK',
  COMPLIANCE = 'COMPLIANCE',
  FINANCE = 'FINANCE',
  HUMAN_RESOURCES = 'HUMAN_RESOURCES',
  OPERATIONS = 'OPERATIONS',
  STRATEGY = 'STRATEGY',
  ANALYTICS = 'ANALYTICS',
  // Added missing values for visualization
  PROJECT_MANAGEMENT = 'PROJECT_MANAGEMENT',
  VENDOR_MANAGEMENT = 'VENDOR_MANAGEMENT',
  LEGAL = 'LEGAL',
  MARKETING = 'MARKETING',
  SALES = 'SALES',
  CUSTOMER_SERVICE = 'CUSTOMER_SERVICE',
  SUPPLY_CHAIN = 'SUPPLY_CHAIN',
  QUALITY_ASSURANCE = 'QUALITY_ASSURANCE',
  RESEARCH_DEVELOPMENT = 'RESEARCH_DEVELOPMENT',
}

// Enhanced EntityNode Interface with PK/FK Support
export interface EntityNode {
  id: string;
  name: string;
  type: string;
  level: LevelType;
  layer?: LayerType; // Keep for backward compatibility
  domain: DomainType;
  parentId?: string;
  children: string[];
  metadata: EntityMetadata;
  position?: Position;
  collapsed?: boolean;
  // Enhanced properties for PK/FK and relationships
  attributes: Attribute[];
  relationships: Relationship[];
  primaryKey?: string;
  foreignKeys: string[];
  color: string; // based on entity type/level
}

// Entity Metadata
export interface EntityMetadata {
  description?: string;
  owner?: string;
  status: EntityStatus;
  criticality: CriticalityLevel;
  lastModified: Date;
  version: string;
  tags: string[];
  properties: Record<string, any>;
  stakeholders: Stakeholder[];
  lifecycle: LifecycleStage;
  cost?: number;
  complexity: ComplexityLevel;
  // Added for node components
  programs?: string[];
  processes?: string[];
  tasks?: string[];
  vision?: string;
  strategy?: string;
  pillars?: string[];
  executive?: string;
  dependencies?: string[];
  services?: string[];
  objectives?: string[];
  initiatives?: string[];
  okrs?: string[];
  // Added for database schema parsing
  customFields?: Record<string, any>;
}

// Entity Status
export type EntityStatus = 
  | 'ACTIVE'
  | 'INACTIVE'
  | 'PLANNED'
  | 'DEPRECATED'
  | 'RETIRED'
  | 'UNDER_REVIEW'
  | 'MAINTENANCE';

// Criticality Levels
export type CriticalityLevel = 
  | 'CRITICAL'
  | 'HIGH'
  | 'MEDIUM'
  | 'LOW'
  | 'NONE';

// Complexity Levels
export type ComplexityLevel = 
  | 'VERY_HIGH'
  | 'HIGH'
  | 'MEDIUM'
  | 'LOW'
  | 'VERY_LOW';

// Lifecycle Stages
export type LifecycleStage = 
  | 'CONCEPT'
  | 'DESIGN'
  | 'DEVELOPMENT'
  | 'TESTING'
  | 'DEPLOYMENT'
  | 'OPERATION'
  | 'MAINTENANCE'
  | 'RETIREMENT';

// Stakeholder Information
export interface Stakeholder {
  id: string;
  name: string;
  role: StakeholderRole;
  department: string;
  email?: string;
  responsibilities: string[];
}

export type StakeholderRole = 
  | 'OWNER'
  | 'SPONSOR'
  | 'ARCHITECT'
  | 'DEVELOPER'
  | 'OPERATOR'
  | 'USER'
  | 'REVIEWER'
  | 'APPROVER';

// Relationship Types for Entity Connections
export interface RelationshipType {
  id: string;
  sourceId: string;
  targetId: string;
  relationshipType: RelationshipCategory;
  strength: RelationshipStrength;
  direction: RelationshipDirection;
  description?: string;
  metadata: RelationshipMetadata;
  // Added for panel components
  type?: string;
  targetName?: string;
  sourceName?: string;
}

export type RelationshipCategory = 
  | 'DEPENDENCY'
  | 'COMPOSITION'
  | 'AGGREGATION'
  | 'ASSOCIATION'
  | 'INHERITANCE'
  | 'REALIZATION'
  | 'USAGE'
  | 'COMMUNICATION'
  | 'DATA_FLOW'
  | 'CONTROL_FLOW'
  | 'TRIGGERS'
  | 'SERVES'
  | 'ACCESSES'
  | 'INFLUENCES';

export type RelationshipStrength = 
  | 'STRONG'
  | 'MEDIUM'
  | 'WEAK'
  | 'CRITICAL';

export type RelationshipDirection = 
  | 'UNIDIRECTIONAL'
  | 'BIDIRECTIONAL'
  | 'NONE';

export interface RelationshipMetadata {
  frequency?: FrequencyType;
  protocol?: string;
  interface?: string;
  dataVolume?: DataVolumeType;
  security?: SecurityLevel;
  performance?: PerformanceLevel;
  availability?: AvailabilityLevel;
}

export type FrequencyType = 
  | 'REAL_TIME'
  | 'HIGH'
  | 'MEDIUM'
  | 'LOW'
  | 'BATCH'
  | 'ON_DEMAND';

export type DataVolumeType = 
  | 'VERY_HIGH'
  | 'HIGH'
  | 'MEDIUM'
  | 'LOW'
  | 'MINIMAL';

export type SecurityLevel = 
  | 'TOP_SECRET'
  | 'SECRET'
  | 'CONFIDENTIAL'
  | 'INTERNAL'
  | 'PUBLIC';

export type PerformanceLevel = 
  | 'CRITICAL'
  | 'HIGH'
  | 'MEDIUM'
  | 'LOW'
  | 'BEST_EFFORT';

export type AvailabilityLevel = 
  | 'MISSION_CRITICAL'
  | 'BUSINESS_CRITICAL'
  | 'IMPORTANT'
  | 'STANDARD'
  | 'LOW';

// Hierarchy Data Structure
export interface HierarchyData {
  rootNodes: EntityNode[];
  allNodes: Map<string, EntityNode>;
  relationships: RelationshipType[];
  layers: LayerHierarchy;
  domains: DomainHierarchy;
  maxDepth: number;
  statistics: HierarchyStatistics;
}

export interface LayerHierarchy {
  [LayerType.STRATEGIC]: EntityNode[];
  [LayerType.TACTICAL]: EntityNode[];
  [LayerType.OPERATIONAL]: EntityNode[];
  [LayerType.CROSS_CUTTING]: EntityNode[];
}

export type DomainHierarchy = {
  [key in DomainType]: {
    entities: EntityNode[];
    subdomains: string[];
    owner?: Stakeholder;
    budget?: number;
  };
}

export interface HierarchyStatistics {
  totalEntities: number;
  entitiesByLayer: Record<LayerType, number>;
  entitiesByDomain: Record<DomainType, number>;
  entitiesByStatus: Record<EntityStatus, number>;
  totalRelationships: number;
  avgChildrenPerNode: number;
  maxDepthInDomain: Record<DomainType, number>;
}

// Excel Data Import Structure
export interface ExcelDataRow {
  // Core fields
  EntityID: string;
  EntityName: string;
  EntityType: string;
  Layer: string;
  Domain: string;
  ParentID?: string;
  Description?: string;
  
  // Status and lifecycle
  Status: string;
  Criticality: string;
  Complexity: string;
  LifecycleStage: string;
  
  // Ownership and governance
  Owner?: string;
  Department?: string;
  Stakeholders?: string; // Comma-separated
  
  // Technical details
  Technology?: string;
  Version?: string;
  LastModified?: string;
  
  // Business details
  BusinessFunction?: string;
  BusinessCapability?: string;
  DataClassification?: string;
  
  // Costs and metrics
  AnnualCost?: number;
  MaintenanceCost?: number;
  ComplexityScore?: number;
  
  // Relationships (comma-separated IDs)
  Dependencies?: string;
  Dependents?: string;
  Interfaces?: string;
  
  // Tags and categories
  Tags?: string; // Comma-separated
  Categories?: string; // Comma-separated
  
  // Position for visualization
  PositionX?: number;
  PositionY?: number;
  
  // Custom fields
  CustomField1?: string;
  CustomField2?: string;
  CustomField3?: string;
  Notes?: string;
}

// Visualization Configuration
export interface VisualizationConfig {
  // Layout settings
  layout: LayoutConfig;
  
  // Display settings
  display: DisplayConfig;
  
  // Filtering and grouping
  filters: FilterConfig;
  
  // Styling and themes
  styling: StylingConfig;
  
  // Interaction settings
  interaction: InteractionConfig;
  
  // Export settings
  export: ExportConfig;
}

export interface LayoutConfig {
  type: LayoutType;
  direction: LayoutDirection;
  spacing: SpacingConfig;
  hierarchical: HierarchicalLayoutConfig;
  force: ForceLayoutConfig;
  grid: GridLayoutConfig;
}

export type LayoutType = 
  | 'HIERARCHICAL'
  | 'FORCE_DIRECTED'
  | 'GRID'
  | 'CIRCULAR'
  | 'LAYERED'
  | 'ORGANIC'
  | 'MANUAL';

export type LayoutDirection = 
  | 'TOP_TO_BOTTOM'
  | 'BOTTOM_TO_TOP'
  | 'LEFT_TO_RIGHT'
  | 'RIGHT_TO_LEFT';

export interface SpacingConfig {
  nodeSpacing: number;
  layerSpacing: number;
  minimumEdgeLength: number;
  padding: number;
}

export interface HierarchicalLayoutConfig {
  layerSpacing: number;
  nodeSpacing: number;
  direction: LayoutDirection;
  alignment: 'START' | 'CENTER' | 'END';
}

export interface ForceLayoutConfig {
  repulsion: number;
  attraction: number;
  gravity: number;
  iterations: number;
  stabilization: boolean;
}

export interface GridLayoutConfig {
  columns: number;
  rows: number;
  cellWidth: number;
  cellHeight: number;
}

export interface DisplayConfig {
  showLabels: boolean;
  showIcons: boolean;
  showRelationshipLabels: boolean;
  showTooltips: boolean;
  showMinimap: boolean;
  showLegend: boolean;
  showStats: boolean;
  nodeSize: NodeSizeConfig;
  edgeStyle: EdgeStyleConfig;
  animation: AnimationConfig;
}

export interface NodeSizeConfig {
  minSize: number;
  maxSize: number;
  sizeByMetric?: 'COMPLEXITY' | 'COST' | 'DEPENDENCIES' | 'CHILDREN_COUNT';
  scaleFactor: number;
}

export interface EdgeStyleConfig {
  thickness: number;
  style: 'SOLID' | 'DASHED' | 'DOTTED';
  curvature: number;
  arrows: boolean;
  colorByType: boolean;
}

export interface AnimationConfig {
  enabled: boolean;
  duration: number;
  easing: 'LINEAR' | 'EASE_IN' | 'EASE_OUT' | 'EASE_IN_OUT';
  stagger: boolean;
}

export interface FilterConfig {
  layers: LayerType[];
  domains: DomainType[];
  statuses: EntityStatus[];
  criticality: CriticalityLevel[];
  complexity: ComplexityLevel[];
  lifecycle: LifecycleStage[];
  customFilters: CustomFilter[];
  searchQuery: string;
  dateRange?: DateRange;
}

export interface CustomFilter {
  id: string;
  name: string;
  field: string;
  operator: FilterOperator;
  value: any;
  active: boolean;
}

export type FilterOperator = 
  | 'EQUALS'
  | 'NOT_EQUALS'
  | 'CONTAINS'
  | 'NOT_CONTAINS'
  | 'STARTS_WITH'
  | 'ENDS_WITH'
  | 'GREATER_THAN'
  | 'LESS_THAN'
  | 'BETWEEN'
  | 'IN'
  | 'NOT_IN';

export interface DateRange {
  start: Date;
  end: Date;
}

export interface StylingConfig {
  theme: ThemeType;
  colorScheme: ColorScheme;
  nodeStyles: NodeStyleMapping;
  edgeStyles: EdgeStyleMapping;
  customCSS?: string;
}

export type ThemeType = 
  | 'LIGHT'
  | 'DARK'
  | 'HIGH_CONTRAST'
  | 'COLORBLIND_FRIENDLY'
  | 'CORPORATE'
  | 'CUSTOM';

export interface ColorScheme {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  surface: string;
  text: string;
  error: string;
  warning: string;
  success: string;
  info: string;
}

export interface NodeStyleMapping {
  [key: string]: NodeStyle;
}

export interface EdgeStyleMapping {
  [key: string]: EdgeStyle;
}

export interface NodeStyle {
  backgroundColor: string;
  borderColor: string;
  borderWidth: number;
  borderStyle: string;
  borderRadius: number;
  textColor: string;
  fontSize: number;
  fontWeight: string;
  padding: number;
  shadow: boolean;
  gradient?: string[];
}

export interface EdgeStyle {
  color: string;
  width: number;
  style: string;
  opacity: number;
  pattern?: string;
  arrowColor?: string;
  arrowSize?: number;
}

export interface InteractionConfig {
  enableZoom: boolean;
  enablePan: boolean;
  enableSelect: boolean;
  enableMultiSelect: boolean;
  enableDrag: boolean;
  enableEdit: boolean;
  doubleClickAction: 'EXPAND' | 'COLLAPSE' | 'EDIT' | 'NONE';
  rightClickMenu: boolean;
  keyboardShortcuts: boolean;
  touchGestures: boolean;
}

export interface ExportConfig {
  formats: ExportFormat[];
  defaultFormat: ExportFormat;
  includeMetadata: boolean;
  includeStyles: boolean;
  resolution: ExportResolution;
  paperSize: PaperSize;
  orientation: 'PORTRAIT' | 'LANDSCAPE';
}

export type ExportFormat = 
  | 'PNG'
  | 'JPG'
  | 'SVG'
  | 'PDF'
  | 'EXCEL'
  | 'JSON'
  | 'CSV'
  | 'VISIO'
  | 'POWERPOINT';

export type ExportResolution = 
  | 'LOW'
  | 'MEDIUM'
  | 'HIGH'
  | 'PRINT_QUALITY';

export type PaperSize = 
  | 'A4'
  | 'A3'
  | 'A2'
  | 'A1'
  | 'LETTER'
  | 'LEGAL'
  | 'TABLOID'
  | 'CUSTOM';

// Analysis and Reporting Types
export interface ArchitectureAnalysis {
  complexity: ComplexityAnalysis;
  dependencies: DependencyAnalysis;
  coverage: CoverageAnalysis;
  risks: RiskAnalysis;
  recommendations: Recommendation[];
  trends: TrendAnalysis;
}

export interface ComplexityAnalysis {
  overall: ComplexityMetric;
  byLayer: Record<LayerType, ComplexityMetric>;
  byDomain: Record<DomainType, ComplexityMetric>;
  hotspots: ComplexityHotspot[];
}

export interface ComplexityMetric {
  score: number;
  factors: ComplexityFactor[];
  trend: 'INCREASING' | 'DECREASING' | 'STABLE';
}

export interface ComplexityFactor {
  name: string;
  weight: number;
  score: number;
  description: string;
}

export interface ComplexityHotspot {
  entityId: string;
  entityName: string;
  score: number;
  reasons: string[];
  recommendations: string[];
}

export interface DependencyAnalysis {
  totalDependencies: number;
  circularDependencies: CircularDependency[];
  criticalPaths: CriticalPath[];
  orphanedEntities: string[];
  highlyConnectedEntities: HighlyConnectedEntity[];
}

export interface CircularDependency {
  cycle: string[];
  impact: 'HIGH' | 'MEDIUM' | 'LOW';
  recommendation: string;
}

export interface CriticalPath {
  path: string[];
  risk: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  description: string;
}

export interface HighlyConnectedEntity {
  entityId: string;
  incomingConnections: number;
  outgoingConnections: number;
  totalConnections: number;
  influence: number;
}

export interface CoverageAnalysis {
  domainCoverage: Record<DomainType, number>;
  layerCoverage: Record<LayerType, number>;
  gaps: CoverageGap[];
  overlaps: CoverageOverlap[];
}

export interface CoverageGap {
  area: string;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  description: string;
  recommendations: string[];
}

export interface CoverageOverlap {
  entities: string[];
  area: string;
  severity: 'HIGH' | 'MEDIUM' | 'LOW';
  description: string;
  recommendations: string[];
}

export interface RiskAnalysis {
  overallRisk: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  risksByCategory: Record<string, RiskMetric>;
  topRisks: Risk[];
  mitigation: MitigationPlan[];
}

export interface RiskMetric {
  probability: number;
  impact: number;
  overallRisk: number;
  trend: 'INCREASING' | 'DECREASING' | 'STABLE';
}

export interface Risk {
  id: string;
  category: string;
  description: string;
  probability: number;
  impact: number;
  overallRisk: number;
  affectedEntities: string[];
  mitigation?: string;
}

export interface MitigationPlan {
  riskId: string;
  actions: MitigationAction[];
  timeline: string;
  owner: string;
  status: 'PLANNED' | 'IN_PROGRESS' | 'COMPLETED' | 'DEFERRED';
}

export interface MitigationAction {
  id: string;
  description: string;
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
  effort: 'LOW' | 'MEDIUM' | 'HIGH';
  timeline: string;
  dependencies: string[];
}

export interface Recommendation {
  id: string;
  category: RecommendationType;
  priority: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  title: string;
  description: string;
  rationale: string;
  implementation: string;
  effort: 'LOW' | 'MEDIUM' | 'HIGH';
  impact: 'LOW' | 'MEDIUM' | 'HIGH';
  timeline: string;
  stakeholders: string[];
}

export type RecommendationType = 
  | 'ARCHITECTURE'
  | 'TECHNOLOGY'
  | 'PROCESS'
  | 'GOVERNANCE'
  | 'SECURITY'
  | 'COST_OPTIMIZATION'
  | 'PERFORMANCE'
  | 'COMPLIANCE'
  | 'MODERNIZATION';

export interface TrendAnalysis {
  timeframe: string;
  metrics: TrendMetric[];
  predictions: Prediction[];
  insights: string[];
}

export interface TrendMetric {
  name: string;
  historical: DataPoint[];
  current: number;
  trend: 'INCREASING' | 'DECREASING' | 'STABLE' | 'VOLATILE';
  seasonality?: boolean;
}

export interface DataPoint {
  date: Date;
  value: number;
}

export interface Prediction {
  metric: string;
  timeframe: string;
  predictedValue: number;
  confidence: number;
  factors: string[];
}

// Tree Optimization Types
export interface OptimizedNode {
  id: string;
  entity: EntityNode;
  position: Position;
  originalPosition: Position;
  parent?: OptimizedNode;
  children: OptimizedNode[];
  level: number;
  depth: number;
  layoutProperties: {
    width: number;
    height: number;
    radius: number;
    angle: number;
    subtreeWidth: number;
    subtreeHeight: number;
    boundingBox: {
      x: number;
      y: number;
      width: number;
      height: number;
    };
  };
  visualProperties: {
    scale: number;
    opacity: number;
    isVisible: boolean;
    isColliding: boolean;
    priority: number;
    importance: number;
  };
  performanceProperties: {
    isVirtualized: boolean;
    lodLevel: number;
    renderComplexity: number;
    lastUpdate: number;
  };
  forceProperties: {
    velocity: { x: number; y: number };
    force: { x: number; y: number };
    mass: number;
    charge: number;
  };
  collisionProperties: {
    collisionRadius: number;
    collisionStrength: number;
    avoidanceVector: { x: number; y: number };
    separationDistance: number;
  };
}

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
      curvature: number;
      smoothing: number;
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
    viewportBuffer: number;
    lodThresholds: {
      high: number;
      medium: number;
      low: number;
    };
    maxVisibleNodes: number;
    priorityBased: boolean;
  };
  zoom: {
    enableDynamicCalculation: boolean;
    minZoom: number;
    maxZoom: number;
    fitPadding: number;
    animationDuration: number;
    smoothing: boolean;
  };
  collision: {
    enabled: boolean;
    detectionRadius: number;
    resolutionStrength: number;
    separationDistance: number;
    maxResolutionIterations: number;
  };
  performance: {
    enableBatching: boolean;
    batchSize: number;
    enableCaching: boolean;
    cacheSize: number;
    enableWebWorkers: boolean;
    frameRateTarget: number;
  };
}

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
    distributionScore: number;
    performanceScore: number;
    iterations: number;
    processingTime: number;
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
    memoryUsage: number;
    renderComplexity: number;
    lodDistribution: Record<number, number>;
  };
}

export interface OptimizationProgress {
  stage: 'initializing' | 'layout' | 'collision' | 'crossing' | 'distribution' | 'finalization' | 'completed';
  progress: number;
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

export interface ViewportConfig {
  x: number;
  y: number;
  width: number;
  height: number;
  zoom: number;
  centerX: number;
  centerY: number;
}

// Color Schemes for ER Diagram Visualization
export const ENTITY_COLORS = {
  strategic: '#3B82F6',    // Blue - matches legend
  tactical: '#8B5CF6',     // Purple - matches legend
  operational: '#10B981',  // Green - matches legend
        crossCutting: '#F59E0B'       // Orange - matches legend
} as const;

export const RELATIONSHIP_COLORS = {
  'one-to-many': '#FF8C42',  // Orange
  'many-to-one': '#8B5CF6',  // Purple
  'one-to-one': '#10B981'    // Emerald
} as const;

export const LINE_THICKNESSES = {
  'one-to-many': 3,
  'many-to-one': 2,
  'one-to-one': 1
} as const;

// Attribute Type Constants
export const ATTRIBUTE_TYPES = {
  PK: 'pk',
  FK: 'fk',
  REGULAR: 'regular'
} as const;

// Relationship Type Constants
export const RELATIONSHIP_TYPES = {
  ONE_TO_MANY: 'one-to-many',
  MANY_TO_ONE: 'many-to-one',
  ONE_TO_ONE: 'one-to-one'
} as const; 