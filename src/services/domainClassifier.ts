import { 
  EntityNode, 
  DomainType, 
  LayerType,
  EntityStatus,
  CriticalityLevel 
} from '@/types';

// Domain classification result
export interface DomainClassification {
  entityId: string;
  originalDomain: DomainType;
  suggestedDomain: DomainType;
  confidence: number; // 0-1 confidence score
  reasons: string[]; // Reasons for classification
  isManualOverride: boolean;
  lastModified: Date;
  classifiedBy: 'auto' | 'manual' | 'ml' | 'rule-based';
}

// Domain definition with metadata
export interface DomainDefinition {
  domain: DomainType;
  name: string;
  description: string;
  keywords: string[];
  typePatterns: string[];
  namePatterns: RegExp[];
  parentDomains: DomainType[];
  childDomains: DomainType[];
  relatedDomains: DomainType[];
  styling: {
    primaryColor: string;
    secondaryColor: string;
    backgroundColor: string;
    borderColor: string;
    textColor: string;
    gradients: {
      light: string;
      dark: string;
    };
  };
  iconConfig: {
    primary: string; // Primary icon name
    secondary: string; // Secondary icon name
    unicode: string; // Unicode symbol
    emoji: string; // Emoji representation
    customSvg?: string; // Custom SVG path
  };
  characteristics: {
    businessCriticality: CriticalityLevel;
    technicalComplexity: 'LOW' | 'MEDIUM' | 'HIGH' | 'VERY_HIGH';
    changeFrequency: 'LOW' | 'MEDIUM' | 'HIGH';
    standardization: 'LOW' | 'MEDIUM' | 'HIGH';
    governance: 'LIGHT' | 'MEDIUM' | 'STRICT';
  };
  metrics: {
    idealCoverage: number; // 0-1 ideal percentage of total entities
    maxRecommendedEntities: number;
    qualityThresholds: {
      coverage: { min: number; max: number };
      balance: { min: number; max: number };
      relationships: { min: number; max: number };
    };
  };
}

// Cross-domain relationship analysis
export interface CrossDomainAnalysis {
  sourceDomain: DomainType;
  targetDomain: DomainType;
  relationshipCount: number;
  relationshipStrength: number; // 0-1 strength score
  relationshipTypes: string[];
  entityPairs: Array<{
    sourceEntityId: string;
    targetEntityId: string;
    relationshipType: string;
    strength: number;
  }>;
  analysis: {
    isExpected: boolean; // Whether this relationship is expected
    riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
    recommendedActions: string[];
    integrationComplexity: number; // 0-1 complexity score
  };
}

// Domain health metrics
export interface DomainHealth {
  domain: DomainType;
  entityCount: number;
  coverage: number; // 0-1 percentage of total entities
  balance: number; // 0-1 balance score vs other domains
  averageCriticality: number; // 0-1 average criticality
  averageComplexity: number; // 0-1 average complexity
  layerDistribution: Record<LayerType, number>;
  statusDistribution: Record<EntityStatus, number>;
  relationships: {
    incoming: number;
    outgoing: number;
    internal: number;
    external: number;
  };
  healthScore: number; // 0-1 overall health score
  issues: Array<{
    type: 'COVERAGE' | 'BALANCE' | 'COMPLEXITY' | 'RELATIONSHIPS' | 'QUALITY';
    severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    message: string;
    recommendation: string;
  }>;
  trends: {
    entityGrowth: number; // Percentage growth
    complexityTrend: 'INCREASING' | 'STABLE' | 'DECREASING';
    healthTrend: 'IMPROVING' | 'STABLE' | 'DECLINING';
  };
}

// Domain coverage analysis
export interface DomainCoverage {
  totalEntities: number;
  domainDistribution: Record<DomainType, number>;
  coveragePercentages: Record<DomainType, number>;
  gapAnalysis: {
    underrepresentedDomains: DomainType[];
    overrepresentedDomains: DomainType[];
    missingDomains: DomainType[];
    balanceScore: number; // 0-1 overall balance
  };
  recommendations: Array<{
    domain: DomainType;
    action: 'ADD_ENTITIES' | 'REDISTRIBUTE' | 'REVIEW_CLASSIFICATION' | 'MERGE_DOMAINS';
    priority: 'LOW' | 'MEDIUM' | 'HIGH';
    description: string;
  }>;
}

// Classification rule
export interface ClassificationRule {
  id: string;
  name: string;
  description: string;
  domain: DomainType;
  priority: number; // Higher priority rules are applied first
  conditions: {
    namePatterns?: RegExp[];
    typePatterns?: string[];
    keywordMatches?: string[];
    metadataChecks?: Array<{
      field: string;
      operator: 'equals' | 'contains' | 'startsWith' | 'endsWith' | 'regex';
      value: string;
      weight: number; // 0-1 weight for this condition
    }>;
    layerConstraints?: LayerType[];
    parentDomainConstraints?: DomainType[];
  };
  confidenceWeight: number; // 0-1 how much this rule contributes to confidence
  isActive: boolean;
  isCustom: boolean;
  createdBy: string;
  createdAt: Date;
  lastModified: Date;
}

// Classification configuration
export interface ClassificationConfig {
  autoClassification: {
    enabled: boolean;
    confidenceThreshold: number; // Minimum confidence to auto-classify
    requireMultipleRules: boolean; // Require multiple rules to match
    allowOverrides: boolean; // Allow manual overrides
  };
  customDomains: {
    enabled: boolean;
    maxCustomDomains: number;
    inheritFromParent: boolean;
  };
  validation: {
    enableDuplicateDetection: boolean;
    enableCrossValidation: boolean;
    enableHealthChecks: boolean;
  };
  analysis: {
    enableCrossDomainAnalysis: boolean;
    enableHealthMetrics: boolean;
    enableTrendAnalysis: boolean;
    updateFrequency: 'REAL_TIME' | 'HOURLY' | 'DAILY' | 'WEEKLY';
  };
  ui: {
    showConfidenceScores: boolean;
    showClassificationReasons: boolean;
    enableBulkOperations: boolean;
    enableAdvancedFiltering: boolean;
  };
}

// Progress tracking
export interface ClassificationProgress {
  stage: 'initializing' | 'loading_rules' | 'classifying' | 'analyzing' | 'validating' | 'completed';
  progress: number;
  message: string;
  entitiesProcessed: number;
  entitiesTotal: number;
  domainsAnalyzed: number;
  currentEntity?: string;
  currentDomain?: DomainType;
}

// Default domain definitions
const DEFAULT_DOMAIN_DEFINITIONS: Record<DomainType, DomainDefinition> = {
  [DomainType.BUSINESS]: {
    domain: DomainType.BUSINESS,
    name: 'Business',
    description: 'Business processes, capabilities, and organizational structures',
    keywords: ['business', 'process', 'capability', 'organization', 'strategy', 'customer', 'market', 'revenue'],
    typePatterns: ['business', 'process', 'capability', 'organization', 'department'],
    namePatterns: [/business/i, /process/i, /capability/i, /organization/i, /department/i],
    parentDomains: [],
    childDomains: [DomainType.PROCESS, DomainType.STRATEGY],
    relatedDomains: [DomainType.APPLICATION, DomainType.DATA, DomainType.GOVERNANCE],
    styling: {
      primaryColor: '#2563eb',
      secondaryColor: '#3b82f6',
      backgroundColor: '#eff6ff',
      borderColor: '#2563eb',
      textColor: '#1e40af',
      gradients: {
        light: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)',
        dark: 'linear-gradient(135deg, #1e40af 0%, #2563eb 100%)',
      },
    },
    iconConfig: {
      primary: 'building-2',
      secondary: 'briefcase',
      unicode: '🏢',
      emoji: '🏢',
    },
    characteristics: {
      businessCriticality: 'HIGH',
      technicalComplexity: 'MEDIUM',
      changeFrequency: 'MEDIUM',
      standardization: 'MEDIUM',
      governance: 'MEDIUM',
    },
    metrics: {
      idealCoverage: 0.15,
      maxRecommendedEntities: 200,
      qualityThresholds: {
        coverage: { min: 0.10, max: 0.25 },
        balance: { min: 0.8, max: 1.2 },
        relationships: { min: 5, max: 50 },
      },
    },
  },
  [DomainType.TECHNOLOGY]: {
    domain: DomainType.TECHNOLOGY,
    name: 'Technology',
    description: 'Technology platforms, frameworks, and technical architecture',
    keywords: ['technology', 'platform', 'framework', 'architecture', 'technical', 'system', 'software'],
    typePatterns: ['technology', 'platform', 'framework', 'system', 'software'],
    namePatterns: [/technology/i, /platform/i, /framework/i, /system/i, /software/i],
    parentDomains: [],
    childDomains: [DomainType.APPLICATION, DomainType.INFRASTRUCTURE],
    relatedDomains: [DomainType.DATA, DomainType.SECURITY, DomainType.CLOUD],
    styling: {
      primaryColor: '#dc2626',
      secondaryColor: '#ef4444',
      backgroundColor: '#fef2f2',
      borderColor: '#dc2626',
      textColor: '#b91c1c',
      gradients: {
        light: 'linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%)',
        dark: 'linear-gradient(135deg, #b91c1c 0%, #dc2626 100%)',
      },
    },
    iconConfig: {
      primary: 'cpu',
      secondary: 'server',
      unicode: '💻',
      emoji: '💻',
    },
    characteristics: {
      businessCriticality: 'HIGH',
      technicalComplexity: 'VERY_HIGH',
      changeFrequency: 'HIGH',
      standardization: 'HIGH',
      governance: 'STRICT',
    },
    metrics: {
      idealCoverage: 0.12,
      maxRecommendedEntities: 150,
      qualityThresholds: {
        coverage: { min: 0.08, max: 0.18 },
        balance: { min: 0.7, max: 1.3 },
        relationships: { min: 8, max: 40 },
      },
    },
  },
  [DomainType.DATA]: {
    domain: DomainType.DATA,
    name: 'Data',
    description: 'Data management, storage, and analytics capabilities',
    keywords: ['data', 'database', 'analytics', 'warehouse', 'lake', 'storage', 'information'],
    typePatterns: ['data', 'database', 'analytics', 'warehouse', 'storage'],
    namePatterns: [/data/i, /database/i, /analytics/i, /warehouse/i, /storage/i],
    parentDomains: [DomainType.TECHNOLOGY],
    childDomains: [DomainType.ANALYTICS, DomainType.INFORMATION],
    relatedDomains: [DomainType.APPLICATION, DomainType.BUSINESS, DomainType.GOVERNANCE],
    styling: {
      primaryColor: '#059669',
      secondaryColor: '#10b981',
      backgroundColor: '#f0fdf4',
      borderColor: '#059669',
      textColor: '#047857',
      gradients: {
        light: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)',
        dark: 'linear-gradient(135deg, #047857 0%, #059669 100%)',
      },
    },
    iconConfig: {
      primary: 'database',
      secondary: 'hard-drive',
      unicode: '🗄️',
      emoji: '🗄️',
    },
    characteristics: {
      businessCriticality: 'CRITICAL',
      technicalComplexity: 'HIGH',
      changeFrequency: 'MEDIUM',
      standardization: 'HIGH',
      governance: 'STRICT',
    },
    metrics: {
      idealCoverage: 0.10,
      maxRecommendedEntities: 120,
      qualityThresholds: {
        coverage: { min: 0.06, max: 0.15 },
        balance: { min: 0.8, max: 1.2 },
        relationships: { min: 5, max: 30 },
      },
    },
  },
  [DomainType.SECURITY]: {
    domain: DomainType.SECURITY,
    name: 'Security',
    description: 'Security controls, policies, and risk management',
    keywords: ['security', 'authentication', 'authorization', 'encryption', 'firewall', 'access', 'identity'],
    typePatterns: ['security', 'authentication', 'firewall', 'access', 'identity'],
    namePatterns: [/security/i, /auth/i, /firewall/i, /access/i, /identity/i],
    parentDomains: [],
    childDomains: [],
    relatedDomains: [DomainType.GOVERNANCE, DomainType.RISK, DomainType.COMPLIANCE],
    styling: {
      primaryColor: '#7c3aed',
      secondaryColor: '#8b5cf6',
      backgroundColor: '#faf5ff',
      borderColor: '#7c3aed',
      textColor: '#6d28d9',
      gradients: {
        light: 'linear-gradient(135deg, #faf5ff 0%, #f3e8ff 100%)',
        dark: 'linear-gradient(135deg, #6d28d9 0%, #7c3aed 100%)',
      },
    },
    iconConfig: {
      primary: 'shield',
      secondary: 'lock',
      unicode: '🛡️',
      emoji: '🛡️',
    },
    characteristics: {
      businessCriticality: 'CRITICAL',
      technicalComplexity: 'HIGH',
      changeFrequency: 'LOW',
      standardization: 'HIGH',
      governance: 'STRICT',
    },
    metrics: {
      idealCoverage: 0.08,
      maxRecommendedEntities: 80,
      qualityThresholds: {
        coverage: { min: 0.05, max: 0.12 },
        balance: { min: 0.7, max: 1.3 },
        relationships: { min: 3, max: 25 },
      },
    },
  },
  [DomainType.APPLICATION]: {
    domain: DomainType.APPLICATION,
    name: 'Application',
    description: 'Software applications and user-facing systems',
    keywords: ['application', 'app', 'software', 'system', 'ui', 'interface', 'portal'],
    typePatterns: ['application', 'app', 'software', 'system', 'interface'],
    namePatterns: [/app/i, /application/i, /software/i, /system/i, /portal/i],
    parentDomains: [DomainType.TECHNOLOGY],
    childDomains: [],
    relatedDomains: [DomainType.DATA, DomainType.BUSINESS, DomainType.INTEGRATION],
    styling: {
      primaryColor: '#ea580c',
      secondaryColor: '#f97316',
      backgroundColor: '#fff7ed',
      borderColor: '#ea580c',
      textColor: '#c2410c',
      gradients: {
        light: 'linear-gradient(135deg, #fff7ed 0%, #fed7aa 100%)',
        dark: 'linear-gradient(135deg, #c2410c 0%, #ea580c 100%)',
      },
    },
    iconConfig: {
      primary: 'monitor',
      secondary: 'smartphone',
      unicode: '💻',
      emoji: '📱',
    },
    characteristics: {
      businessCriticality: 'HIGH',
      technicalComplexity: 'HIGH',
      changeFrequency: 'HIGH',
      standardization: 'MEDIUM',
      governance: 'MEDIUM',
    },
    metrics: {
      idealCoverage: 0.15,
      maxRecommendedEntities: 200,
      qualityThresholds: {
        coverage: { min: 0.10, max: 0.25 },
        balance: { min: 0.8, max: 1.2 },
        relationships: { min: 5, max: 35 },
      },
    },
  },
  [DomainType.INFRASTRUCTURE]: {
    domain: DomainType.INFRASTRUCTURE,
    name: 'Infrastructure',
    description: 'IT infrastructure, servers, and foundational technology',
    keywords: ['infrastructure', 'server', 'network', 'hardware', 'cloud', 'hosting', 'platform'],
    typePatterns: ['infrastructure', 'server', 'network', 'hardware', 'hosting'],
    namePatterns: [/server/i, /network/i, /infrastructure/i, /hardware/i, /hosting/i],
    parentDomains: [DomainType.TECHNOLOGY],
    childDomains: [DomainType.NETWORK, DomainType.CLOUD],
    relatedDomains: [DomainType.SECURITY, DomainType.OPERATIONS],
    styling: {
      primaryColor: '#374151',
      secondaryColor: '#4b5563',
      backgroundColor: '#f9fafb',
      borderColor: '#374151',
      textColor: '#1f2937',
      gradients: {
        light: 'linear-gradient(135deg, #f9fafb 0%, #f3f4f6 100%)',
        dark: 'linear-gradient(135deg, #1f2937 0%, #374151 100%)',
      },
    },
    iconConfig: {
      primary: 'server',
      secondary: 'cloud',
      unicode: '🖥️',
      emoji: '☁️',
    },
    characteristics: {
      businessCriticality: 'CRITICAL',
      technicalComplexity: 'HIGH',
      changeFrequency: 'LOW',
      standardization: 'HIGH',
      governance: 'STRICT',
    },
    metrics: {
      idealCoverage: 0.10,
      maxRecommendedEntities: 100,
      qualityThresholds: {
        coverage: { min: 0.06, max: 0.15 },
        balance: { min: 0.7, max: 1.3 },
        relationships: { min: 3, max: 20 },
      },
    },
  },
  [DomainType.INFORMATION]: {
    domain: DomainType.INFORMATION,
    name: 'Information',
    description: 'Information management and knowledge systems',
    keywords: ['information', 'knowledge', 'document', 'content', 'wiki', 'repository'],
    typePatterns: ['information', 'knowledge', 'document', 'content', 'repository'],
    namePatterns: [/info/i, /knowledge/i, /document/i, /content/i, /wiki/i],
    parentDomains: [DomainType.DATA],
    childDomains: [],
    relatedDomains: [DomainType.BUSINESS, DomainType.GOVERNANCE],
    styling: {
      primaryColor: '#0891b2',
      secondaryColor: '#06b6d4',
      backgroundColor: '#f0f9ff',
      borderColor: '#0891b2',
      textColor: '#0e7490',
      gradients: {
        light: 'linear-gradient(135deg, #f0f9ff 0%, #e0f7fa 100%)',
        dark: 'linear-gradient(135deg, #0e7490 0%, #0891b2 100%)',
      },
    },
    iconConfig: {
      primary: 'file-text',
      secondary: 'book-open',
      unicode: '📄',
      emoji: '📚',
    },
    characteristics: {
      businessCriticality: 'MEDIUM',
      technicalComplexity: 'MEDIUM',
      changeFrequency: 'MEDIUM',
      standardization: 'MEDIUM',
      governance: 'MEDIUM',
    },
    metrics: {
      idealCoverage: 0.06,
      maxRecommendedEntities: 60,
      qualityThresholds: {
        coverage: { min: 0.03, max: 0.10 },
        balance: { min: 0.6, max: 1.4 },
        relationships: { min: 2, max: 15 },
      },
    },
  },
  [DomainType.PROCESS]: {
    domain: DomainType.PROCESS,
    name: 'Process',
    description: 'Business processes and workflow management',
    keywords: ['process', 'workflow', 'procedure', 'method', 'step', 'activity', 'operation'],
    typePatterns: ['process', 'workflow', 'procedure', 'method', 'activity'],
    namePatterns: [/process/i, /workflow/i, /procedure/i, /method/i, /activity/i],
    parentDomains: [DomainType.BUSINESS],
    childDomains: [],
    relatedDomains: [DomainType.APPLICATION, DomainType.GOVERNANCE],
    styling: {
      primaryColor: '#0d9488',
      secondaryColor: '#14b8a6',
      backgroundColor: '#f0fdfa',
      borderColor: '#0d9488',
      textColor: '#0f766e',
      gradients: {
        light: 'linear-gradient(135deg, #f0fdfa 0%, #ccfbf1 100%)',
        dark: 'linear-gradient(135deg, #0f766e 0%, #0d9488 100%)',
      },
    },
    iconConfig: {
      primary: 'workflow',
      secondary: 'git-branch',
      unicode: '⚙️',
      emoji: '🔄',
    },
    characteristics: {
      businessCriticality: 'HIGH',
      technicalComplexity: 'MEDIUM',
      changeFrequency: 'MEDIUM',
      standardization: 'HIGH',
      governance: 'MEDIUM',
    },
    metrics: {
      idealCoverage: 0.08,
      maxRecommendedEntities: 80,
      qualityThresholds: {
        coverage: { min: 0.05, max: 0.12 },
        balance: { min: 0.7, max: 1.3 },
        relationships: { min: 3, max: 20 },
      },
    },
  },
  [DomainType.SERVICE]: {
    domain: DomainType.SERVICE,
    name: 'Service',
    description: 'Business and technical services',
    keywords: ['service', 'api', 'microservice', 'endpoint', 'interface', 'component'],
    typePatterns: ['service', 'api', 'microservice', 'endpoint', 'interface'],
    namePatterns: [/service/i, /api/i, /endpoint/i, /interface/i, /component/i],
    parentDomains: [],
    childDomains: [],
    relatedDomains: [DomainType.APPLICATION, DomainType.INTEGRATION, DomainType.TECHNOLOGY],
    styling: {
      primaryColor: '#7c2d12',
      secondaryColor: '#9a3412',
      backgroundColor: '#fef7f0',
      borderColor: '#7c2d12',
      textColor: '#92400e',
      gradients: {
        light: 'linear-gradient(135deg, #fef7f0 0%, #fed7aa 100%)',
        dark: 'linear-gradient(135deg, #92400e 0%, #7c2d12 100%)',
      },
    },
    iconConfig: {
      primary: 'zap',
      secondary: 'layers',
      unicode: '⚡',
      emoji: '🔌',
    },
    characteristics: {
      businessCriticality: 'HIGH',
      technicalComplexity: 'HIGH',
      changeFrequency: 'HIGH',
      standardization: 'HIGH',
      governance: 'MEDIUM',
    },
    metrics: {
      idealCoverage: 0.10,
      maxRecommendedEntities: 120,
      qualityThresholds: {
        coverage: { min: 0.06, max: 0.15 },
        balance: { min: 0.8, max: 1.2 },
        relationships: { min: 4, max: 25 },
      },
    },
  },
  [DomainType.INTEGRATION]: {
    domain: DomainType.INTEGRATION,
    name: 'Integration',
    description: 'System integration and data exchange',
    keywords: ['integration', 'api', 'connector', 'bridge', 'middleware', 'hub', 'gateway'],
    typePatterns: ['integration', 'connector', 'bridge', 'middleware', 'gateway'],
    namePatterns: [/integration/i, /connector/i, /bridge/i, /middleware/i, /gateway/i],
    parentDomains: [],
    childDomains: [],
    relatedDomains: [DomainType.APPLICATION, DomainType.DATA, DomainType.SERVICE],
    styling: {
      primaryColor: '#be185d',
      secondaryColor: '#db2777',
      backgroundColor: '#fdf2f8',
      borderColor: '#be185d',
      textColor: '#a21caf',
      gradients: {
        light: 'linear-gradient(135deg, #fdf2f8 0%, #fce7f3 100%)',
        dark: 'linear-gradient(135deg, #a21caf 0%, #be185d 100%)',
      },
    },
    iconConfig: {
      primary: 'link',
      secondary: 'shuffle',
      unicode: '🔗',
      emoji: '🔀',
    },
    characteristics: {
      businessCriticality: 'HIGH',
      technicalComplexity: 'VERY_HIGH',
      changeFrequency: 'MEDIUM',
      standardization: 'HIGH',
      governance: 'STRICT',
    },
    metrics: {
      idealCoverage: 0.06,
      maxRecommendedEntities: 60,
      qualityThresholds: {
        coverage: { min: 0.03, max: 0.10 },
        balance: { min: 0.6, max: 1.4 },
        relationships: { min: 5, max: 30 },
      },
    },
  },
  [DomainType.CLOUD]: {
    domain: DomainType.CLOUD,
    name: 'Cloud',
    description: 'Cloud services and cloud-native technologies',
    keywords: ['cloud', 'aws', 'azure', 'gcp', 'saas', 'paas', 'iaas', 'serverless'],
    typePatterns: ['cloud', 'aws', 'azure', 'gcp', 'saas', 'serverless'],
    namePatterns: [/cloud/i, /aws/i, /azure/i, /gcp/i, /serverless/i],
    parentDomains: [DomainType.INFRASTRUCTURE],
    childDomains: [],
    relatedDomains: [DomainType.TECHNOLOGY, DomainType.SECURITY],
    styling: {
      primaryColor: '#1e40af',
      secondaryColor: '#3b82f6',
      backgroundColor: '#eff6ff',
      borderColor: '#1e40af',
      textColor: '#1d4ed8',
      gradients: {
        light: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)',
        dark: 'linear-gradient(135deg, #1d4ed8 0%, #1e40af 100%)',
      },
    },
    iconConfig: {
      primary: 'cloud',
      secondary: 'server',
      unicode: '☁️',
      emoji: '☁️',
    },
    characteristics: {
      businessCriticality: 'HIGH',
      technicalComplexity: 'HIGH',
      changeFrequency: 'HIGH',
      standardization: 'MEDIUM',
      governance: 'MEDIUM',
    },
    metrics: {
      idealCoverage: 0.08,
      maxRecommendedEntities: 80,
      qualityThresholds: {
        coverage: { min: 0.04, max: 0.12 },
        balance: { min: 0.7, max: 1.3 },
        relationships: { min: 3, max: 20 },
      },
    },
  },
  [DomainType.NETWORK]: {
    domain: DomainType.NETWORK,
    name: 'Network',
    description: 'Network infrastructure and connectivity',
    keywords: ['network', 'router', 'switch', 'firewall', 'vpn', 'lan', 'wan', 'connectivity'],
    typePatterns: ['network', 'router', 'switch', 'firewall', 'vpn'],
    namePatterns: [/network/i, /router/i, /switch/i, /firewall/i, /vpn/i],
    parentDomains: [DomainType.INFRASTRUCTURE],
    childDomains: [],
    relatedDomains: [DomainType.SECURITY, DomainType.CLOUD],
    styling: {
      primaryColor: '#166534',
      secondaryColor: '#16a34a',
      backgroundColor: '#f0fdf4',
      borderColor: '#166534',
      textColor: '#15803d',
      gradients: {
        light: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)',
        dark: 'linear-gradient(135deg, #15803d 0%, #166534 100%)',
      },
    },
    iconConfig: {
      primary: 'network',
      secondary: 'wifi',
      unicode: '🌐',
      emoji: '🌐',
    },
    characteristics: {
      businessCriticality: 'CRITICAL',
      technicalComplexity: 'HIGH',
      changeFrequency: 'LOW',
      standardization: 'HIGH',
      governance: 'STRICT',
    },
    metrics: {
      idealCoverage: 0.04,
      maxRecommendedEntities: 40,
      qualityThresholds: {
        coverage: { min: 0.02, max: 0.08 },
        balance: { min: 0.5, max: 1.5 },
        relationships: { min: 2, max: 15 },
      },
    },
  },
  [DomainType.GOVERNANCE]: {
    domain: DomainType.GOVERNANCE,
    name: 'Governance',
    description: 'Governance frameworks and compliance management',
    keywords: ['governance', 'policy', 'compliance', 'regulation', 'standard', 'framework', 'control'],
    typePatterns: ['governance', 'policy', 'compliance', 'regulation', 'framework'],
    namePatterns: [/governance/i, /policy/i, /compliance/i, /regulation/i, /framework/i],
    parentDomains: [],
    childDomains: [DomainType.COMPLIANCE, DomainType.RISK],
    relatedDomains: [DomainType.SECURITY, DomainType.BUSINESS],
    styling: {
      primaryColor: '#7e22ce',
      secondaryColor: '#a855f7',
      backgroundColor: '#faf5ff',
      borderColor: '#7e22ce',
      textColor: '#7c3aed',
      gradients: {
        light: 'linear-gradient(135deg, #faf5ff 0%, #f3e8ff 100%)',
        dark: 'linear-gradient(135deg, #7c3aed 0%, #7e22ce 100%)',
      },
    },
    iconConfig: {
      primary: 'shield-check',
      secondary: 'scale',
      unicode: '⚖️',
      emoji: '📋',
    },
    characteristics: {
      businessCriticality: 'HIGH',
      technicalComplexity: 'MEDIUM',
      changeFrequency: 'LOW',
      standardization: 'HIGH',
      governance: 'STRICT',
    },
    metrics: {
      idealCoverage: 0.05,
      maxRecommendedEntities: 50,
      qualityThresholds: {
        coverage: { min: 0.03, max: 0.08 },
        balance: { min: 0.6, max: 1.4 },
        relationships: { min: 3, max: 20 },
      },
    },
  },
  [DomainType.RISK]: {
    domain: DomainType.RISK,
    name: 'Risk',
    description: 'Risk management and assessment',
    keywords: ['risk', 'threat', 'vulnerability', 'assessment', 'mitigation', 'control', 'audit'],
    typePatterns: ['risk', 'threat', 'vulnerability', 'assessment', 'audit'],
    namePatterns: [/risk/i, /threat/i, /vulnerability/i, /assessment/i, /audit/i],
    parentDomains: [DomainType.GOVERNANCE],
    childDomains: [],
    relatedDomains: [DomainType.SECURITY, DomainType.COMPLIANCE],
    styling: {
      primaryColor: '#dc2626',
      secondaryColor: '#ef4444',
      backgroundColor: '#fef2f2',
      borderColor: '#dc2626',
      textColor: '#b91c1c',
      gradients: {
        light: 'linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%)',
        dark: 'linear-gradient(135deg, #b91c1c 0%, #dc2626 100%)',
      },
    },
    iconConfig: {
      primary: 'alert-triangle',
      secondary: 'shield-alert',
      unicode: '⚠️',
      emoji: '⚠️',
    },
    characteristics: {
      businessCriticality: 'HIGH',
      technicalComplexity: 'MEDIUM',
      changeFrequency: 'MEDIUM',
      standardization: 'HIGH',
      governance: 'STRICT',
    },
    metrics: {
      idealCoverage: 0.04,
      maxRecommendedEntities: 40,
      qualityThresholds: {
        coverage: { min: 0.02, max: 0.07 },
        balance: { min: 0.5, max: 1.5 },
        relationships: { min: 2, max: 15 },
      },
    },
  },
  [DomainType.COMPLIANCE]: {
    domain: DomainType.COMPLIANCE,
    name: 'Compliance',
    description: 'Regulatory compliance and standards',
    keywords: ['compliance', 'regulation', 'standard', 'audit', 'certification', 'requirement'],
    typePatterns: ['compliance', 'regulation', 'standard', 'audit', 'certification'],
    namePatterns: [/compliance/i, /regulation/i, /standard/i, /audit/i, /certification/i],
    parentDomains: [DomainType.GOVERNANCE],
    childDomains: [],
    relatedDomains: [DomainType.RISK, DomainType.SECURITY],
    styling: {
      primaryColor: '#0369a1',
      secondaryColor: '#0284c7',
      backgroundColor: '#f0f9ff',
      borderColor: '#0369a1',
      textColor: '#0c4a6e',
      gradients: {
        light: 'linear-gradient(135deg, #f0f9ff 0%, #e0f7fa 100%)',
        dark: 'linear-gradient(135deg, #0c4a6e 0%, #0369a1 100%)',
      },
    },
    iconConfig: {
      primary: 'file-check',
      secondary: 'clipboard-check',
      unicode: '✅',
      emoji: '📝',
    },
    characteristics: {
      businessCriticality: 'HIGH',
      technicalComplexity: 'MEDIUM',
      changeFrequency: 'LOW',
      standardization: 'HIGH',
      governance: 'STRICT',
    },
    metrics: {
      idealCoverage: 0.04,
      maxRecommendedEntities: 40,
      qualityThresholds: {
        coverage: { min: 0.02, max: 0.07 },
        balance: { min: 0.5, max: 1.5 },
        relationships: { min: 2, max: 15 },
      },
    },
  },
  [DomainType.FINANCE]: {
    domain: DomainType.FINANCE,
    name: 'Finance',
    description: 'Financial systems and processes',
    keywords: ['finance', 'accounting', 'billing', 'payment', 'budget', 'cost', 'revenue'],
    typePatterns: ['finance', 'accounting', 'billing', 'payment', 'budget'],
    namePatterns: [/finance/i, /accounting/i, /billing/i, /payment/i, /budget/i],
    parentDomains: [],
    childDomains: [],
    relatedDomains: [DomainType.BUSINESS, DomainType.APPLICATION],
    styling: {
      primaryColor: '#059669',
      secondaryColor: '#10b981',
      backgroundColor: '#f0fdf4',
      borderColor: '#059669',
      textColor: '#047857',
      gradients: {
        light: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)',
        dark: 'linear-gradient(135deg, #047857 0%, #059669 100%)',
      },
    },
    iconConfig: {
      primary: 'dollar-sign',
      secondary: 'credit-card',
      unicode: '💰',
      emoji: '💰',
    },
    characteristics: {
      businessCriticality: 'CRITICAL',
      technicalComplexity: 'HIGH',
      changeFrequency: 'MEDIUM',
      standardization: 'HIGH',
      governance: 'STRICT',
    },
    metrics: {
      idealCoverage: 0.06,
      maxRecommendedEntities: 60,
      qualityThresholds: {
        coverage: { min: 0.03, max: 0.10 },
        balance: { min: 0.6, max: 1.4 },
        relationships: { min: 3, max: 18 },
      },
    },
  },
  [DomainType.HUMAN_RESOURCES]: {
    domain: DomainType.HUMAN_RESOURCES,
    name: 'Human Resources',
    description: 'HR systems and people management',
    keywords: ['hr', 'human', 'employee', 'staff', 'personnel', 'talent', 'workforce'],
    typePatterns: ['hr', 'human', 'employee', 'staff', 'personnel'],
    namePatterns: [/hr/i, /human/i, /employee/i, /staff/i, /personnel/i],
    parentDomains: [],
    childDomains: [],
    relatedDomains: [DomainType.BUSINESS, DomainType.APPLICATION],
    styling: {
      primaryColor: '#7c3aed',
      secondaryColor: '#8b5cf6',
      backgroundColor: '#faf5ff',
      borderColor: '#7c3aed',
      textColor: '#6d28d9',
      gradients: {
        light: 'linear-gradient(135deg, #faf5ff 0%, #f3e8ff 100%)',
        dark: 'linear-gradient(135deg, #6d28d9 0%, #7c3aed 100%)',
      },
    },
    iconConfig: {
      primary: 'users',
      secondary: 'user-check',
      unicode: '👥',
      emoji: '👤',
    },
    characteristics: {
      businessCriticality: 'HIGH',
      technicalComplexity: 'MEDIUM',
      changeFrequency: 'MEDIUM',
      standardization: 'MEDIUM',
      governance: 'MEDIUM',
    },
    metrics: {
      idealCoverage: 0.05,
      maxRecommendedEntities: 50,
      qualityThresholds: {
        coverage: { min: 0.03, max: 0.08 },
        balance: { min: 0.6, max: 1.4 },
        relationships: { min: 2, max: 15 },
      },
    },
  },
  [DomainType.OPERATIONS]: {
    domain: DomainType.OPERATIONS,
    name: 'Operations',
    description: 'Operational systems and day-to-day activities',
    keywords: ['operations', 'ops', 'operational', 'monitoring', 'maintenance', 'support'],
    typePatterns: ['operations', 'ops', 'operational', 'monitoring', 'maintenance'],
    namePatterns: [/ops/i, /operations/i, /operational/i, /monitoring/i, /maintenance/i],
    parentDomains: [],
    childDomains: [],
    relatedDomains: [DomainType.INFRASTRUCTURE, DomainType.APPLICATION],
    styling: {
      primaryColor: '#ea580c',
      secondaryColor: '#f97316',
      backgroundColor: '#fff7ed',
      borderColor: '#ea580c',
      textColor: '#c2410c',
      gradients: {
        light: 'linear-gradient(135deg, #fff7ed 0%, #fed7aa 100%)',
        dark: 'linear-gradient(135deg, #c2410c 0%, #ea580c 100%)',
      },
    },
    iconConfig: {
      primary: 'activity',
      secondary: 'settings',
      unicode: '⚙️',
      emoji: '🔧',
    },
    characteristics: {
      businessCriticality: 'HIGH',
      technicalComplexity: 'MEDIUM',
      changeFrequency: 'HIGH',
      standardization: 'MEDIUM',
      governance: 'MEDIUM',
    },
    metrics: {
      idealCoverage: 0.07,
      maxRecommendedEntities: 70,
      qualityThresholds: {
        coverage: { min: 0.04, max: 0.12 },
        balance: { min: 0.7, max: 1.3 },
        relationships: { min: 3, max: 20 },
      },
    },
  },
  [DomainType.STRATEGY]: {
    domain: DomainType.STRATEGY,
    name: 'Strategy',
    description: 'Strategic planning and business strategy',
    keywords: ['strategy', 'strategic', 'planning', 'vision', 'mission', 'goal', 'objective'],
    typePatterns: ['strategy', 'strategic', 'planning', 'vision', 'mission'],
    namePatterns: [/strategy/i, /strategic/i, /planning/i, /vision/i, /mission/i],
    parentDomains: [DomainType.BUSINESS],
    childDomains: [],
    relatedDomains: [DomainType.GOVERNANCE, DomainType.BUSINESS],
    styling: {
      primaryColor: '#7e22ce',
      secondaryColor: '#a855f7',
      backgroundColor: '#faf5ff',
      borderColor: '#7e22ce',
      textColor: '#7c3aed',
      gradients: {
        light: 'linear-gradient(135deg, #faf5ff 0%, #f3e8ff 100%)',
        dark: 'linear-gradient(135deg, #7c3aed 0%, #7e22ce 100%)',
      },
    },
    iconConfig: {
      primary: 'target',
      secondary: 'compass',
      unicode: '🎯',
      emoji: '🧭',
    },
    characteristics: {
      businessCriticality: 'CRITICAL',
      technicalComplexity: 'LOW',
      changeFrequency: 'LOW',
      standardization: 'MEDIUM',
      governance: 'STRICT',
    },
    metrics: {
      idealCoverage: 0.03,
      maxRecommendedEntities: 30,
      qualityThresholds: {
        coverage: { min: 0.01, max: 0.06 },
        balance: { min: 0.4, max: 1.6 },
        relationships: { min: 1, max: 10 },
      },
    },
  },
  [DomainType.ANALYTICS]: {
    domain: DomainType.ANALYTICS,
    name: 'Analytics',
    description: 'Analytics and business intelligence',
    keywords: ['analytics', 'bi', 'intelligence', 'reporting', 'dashboard', 'kpi', 'metrics'],
    typePatterns: ['analytics', 'bi', 'intelligence', 'reporting', 'dashboard'],
    namePatterns: [/analytics/i, /bi/i, /intelligence/i, /reporting/i, /dashboard/i],
    parentDomains: [DomainType.DATA],
    childDomains: [],
    relatedDomains: [DomainType.BUSINESS, DomainType.APPLICATION],
    styling: {
      primaryColor: '#0891b2',
      secondaryColor: '#06b6d4',
      backgroundColor: '#f0f9ff',
      borderColor: '#0891b2',
      textColor: '#0e7490',
      gradients: {
        light: 'linear-gradient(135deg, #f0f9ff 0%, #e0f7fa 100%)',
        dark: 'linear-gradient(135deg, #0e7490 0%, #0891b2 100%)',
      },
    },
    iconConfig: {
      primary: 'bar-chart-3',
      secondary: 'trending-up',
      unicode: '📊',
      emoji: '📈',
    },
    characteristics: {
      businessCriticality: 'HIGH',
      technicalComplexity: 'HIGH',
      changeFrequency: 'MEDIUM',
      standardization: 'MEDIUM',
      governance: 'MEDIUM',
    },
    metrics: {
      idealCoverage: 0.06,
      maxRecommendedEntities: 60,
      qualityThresholds: {
        coverage: { min: 0.03, max: 0.10 },
        balance: { min: 0.6, max: 1.4 },
        relationships: { min: 3, max: 18 },
      },
    },
  },
  [DomainType.PROJECT_MANAGEMENT]: {
    domain: DomainType.PROJECT_MANAGEMENT,
    name: 'Project Management',
    description: 'Project management processes and tools',
    keywords: ['project', 'management', 'pm', 'plan', 'milestone'],
    typePatterns: ['project', 'plan', 'milestone'],
    namePatterns: [/project/i, /plan/i, /milestone/i],
    parentDomains: [],
    childDomains: [],
    relatedDomains: [],
    styling: {
      primaryColor: '#f59e42',
      secondaryColor: '#fbbf24',
      backgroundColor: '#fff7ed',
      borderColor: '#f59e42',
      textColor: '#b45309',
      gradients: { light: '', dark: '' },
    },
    iconConfig: { primary: 'clipboard-list', secondary: 'calendar', unicode: '📋', emoji: '📋' },
    characteristics: {
      businessCriticality: 'MEDIUM',
      technicalComplexity: 'MEDIUM',
      changeFrequency: 'MEDIUM',
      standardization: 'MEDIUM',
      governance: 'MEDIUM',
    },
    metrics: {
      idealCoverage: 0.03,
      maxRecommendedEntities: 30,
      qualityThresholds: {
        coverage: { min: 0.01, max: 0.05 },
        balance: { min: 0.8, max: 1.2 },
        relationships: { min: 1, max: 10 },
      },
    },
  },
  [DomainType.VENDOR_MANAGEMENT]: {
    domain: DomainType.VENDOR_MANAGEMENT,
    name: 'Vendor Management',
    description: 'Vendor and supplier management',
    keywords: ['vendor', 'supplier', 'partner'],
    typePatterns: ['vendor', 'supplier', 'partner'],
    namePatterns: [/vendor/i, /supplier/i, /partner/i],
    parentDomains: [],
    childDomains: [],
    relatedDomains: [],
    styling: {
      primaryColor: '#64748b',
      secondaryColor: '#94a3b8',
      backgroundColor: '#f1f5f9',
      borderColor: '#64748b',
      textColor: '#334155',
      gradients: { light: '', dark: '' },
    },
    iconConfig: { primary: 'handshake', secondary: 'users', unicode: '🤝', emoji: '🤝' },
    characteristics: {
      businessCriticality: 'LOW',
      technicalComplexity: 'LOW',
      changeFrequency: 'LOW',
      standardization: 'LOW',
      governance: 'LIGHT',
    },
    metrics: {
      idealCoverage: 0.01,
      maxRecommendedEntities: 10,
      qualityThresholds: {
        coverage: { min: 0, max: 0.02 },
        balance: { min: 0.8, max: 1.2 },
        relationships: { min: 0, max: 5 },
      },
    },
  },
  [DomainType.LEGAL]: {
    domain: DomainType.LEGAL,
    name: 'Legal',
    description: 'Legal and compliance entities',
    keywords: ['legal', 'compliance', 'contract', 'regulation'],
    typePatterns: ['legal', 'contract', 'regulation'],
    namePatterns: [/legal/i, /contract/i, /regulation/i],
    parentDomains: [],
    childDomains: [],
    relatedDomains: [],
    styling: {
      primaryColor: '#a21caf',
      secondaryColor: '#e879f9',
      backgroundColor: '#fdf4ff',
      borderColor: '#a21caf',
      textColor: '#701a75',
      gradients: { light: '', dark: '' },
    },
    iconConfig: { primary: 'scale', secondary: 'file-text', unicode: '⚖️', emoji: '⚖️' },
    characteristics: {
      businessCriticality: 'HIGH',
      technicalComplexity: 'LOW',
      changeFrequency: 'LOW',
      standardization: 'HIGH',
      governance: 'STRICT',
    },
    metrics: {
      idealCoverage: 0.01,
      maxRecommendedEntities: 10,
      qualityThresholds: {
        coverage: { min: 0, max: 0.02 },
        balance: { min: 0.8, max: 1.2 },
        relationships: { min: 0, max: 5 },
      },
    },
  },
  [DomainType.MARKETING]: {
    domain: DomainType.MARKETING,
    name: 'Marketing',
    description: 'Marketing and advertising',
    keywords: ['marketing', 'advertising', 'campaign'],
    typePatterns: ['marketing', 'advertising', 'campaign'],
    namePatterns: [/marketing/i, /advertising/i, /campaign/i],
    parentDomains: [],
    childDomains: [],
    relatedDomains: [],
    styling: {
      primaryColor: '#f472b6',
      secondaryColor: '#f9a8d4',
      backgroundColor: '#fdf2f8',
      borderColor: '#f472b6',
      textColor: '#be185d',
      gradients: { light: '', dark: '' },
    },
    iconConfig: { primary: 'megaphone', secondary: 'bullhorn', unicode: '📢', emoji: '📢' },
    characteristics: {
      businessCriticality: 'MEDIUM',
      technicalComplexity: 'LOW',
      changeFrequency: 'MEDIUM',
      standardization: 'MEDIUM',
      governance: 'MEDIUM',
    },
    metrics: {
      idealCoverage: 0.02,
      maxRecommendedEntities: 20,
      qualityThresholds: {
        coverage: { min: 0, max: 0.03 },
        balance: { min: 0.8, max: 1.2 },
        relationships: { min: 0, max: 10 },
      },
    },
  },
  [DomainType.SALES]: {
    domain: DomainType.SALES,
    name: 'Sales',
    description: 'Sales and revenue operations',
    keywords: ['sales', 'revenue', 'deal', 'crm'],
    typePatterns: ['sales', 'deal', 'crm'],
    namePatterns: [/sales/i, /deal/i, /crm/i],
    parentDomains: [],
    childDomains: [],
    relatedDomains: [],
    styling: {
      primaryColor: '#facc15',
      secondaryColor: '#fde047',
      backgroundColor: '#fefce8',
      borderColor: '#facc15',
      textColor: '#a16207',
      gradients: { light: '', dark: '' },
    },
    iconConfig: { primary: 'dollar-sign', secondary: 'shopping-cart', unicode: '💰', emoji: '💰' },
    characteristics: {
      businessCriticality: 'HIGH',
      technicalComplexity: 'LOW',
      changeFrequency: 'MEDIUM',
      standardization: 'MEDIUM',
      governance: 'MEDIUM',
    },
    metrics: {
      idealCoverage: 0.03,
      maxRecommendedEntities: 30,
      qualityThresholds: {
        coverage: { min: 0, max: 0.05 },
        balance: { min: 0.8, max: 1.2 },
        relationships: { min: 0, max: 10 },
      },
    },
  },
  [DomainType.CUSTOMER_SERVICE]: {
    domain: DomainType.CUSTOMER_SERVICE,
    name: 'Customer Service',
    description: 'Customer support and service',
    keywords: ['customer', 'service', 'support', 'helpdesk'],
    typePatterns: ['customer', 'support', 'helpdesk'],
    namePatterns: [/customer/i, /support/i, /helpdesk/i],
    parentDomains: [],
    childDomains: [],
    relatedDomains: [],
    styling: {
      primaryColor: '#38bdf8',
      secondaryColor: '#7dd3fc',
      backgroundColor: '#f0f9ff',
      borderColor: '#38bdf8',
      textColor: '#0369a1',
      gradients: { light: '', dark: '' },
    },
    iconConfig: { primary: 'headphones', secondary: 'user', unicode: '🎧', emoji: '🎧' },
    characteristics: {
      businessCriticality: 'HIGH',
      technicalComplexity: 'LOW',
      changeFrequency: 'HIGH',
      standardization: 'MEDIUM',
      governance: 'MEDIUM',
    },
    metrics: {
      idealCoverage: 0.02,
      maxRecommendedEntities: 20,
      qualityThresholds: {
        coverage: { min: 0, max: 0.03 },
        balance: { min: 0.8, max: 1.2 },
        relationships: { min: 0, max: 10 },
      },
    },
  },
  [DomainType.SUPPLY_CHAIN]: {
    domain: DomainType.SUPPLY_CHAIN,
    name: 'Supply Chain',
    description: 'Supply chain and logistics',
    keywords: ['supply', 'chain', 'logistics', 'inventory'],
    typePatterns: ['supply', 'chain', 'logistics', 'inventory'],
    namePatterns: [/supply/i, /chain/i, /logistics/i, /inventory/i],
    parentDomains: [],
    childDomains: [],
    relatedDomains: [],
    styling: {
      primaryColor: '#10b981',
      secondaryColor: '#6ee7b7',
      backgroundColor: '#ecfdf5',
      borderColor: '#10b981',
      textColor: '#065f46',
      gradients: { light: '', dark: '' },
    },
    iconConfig: { primary: 'truck', secondary: 'package', unicode: '🚚', emoji: '🚚' },
    characteristics: {
      businessCriticality: 'MEDIUM',
      technicalComplexity: 'MEDIUM',
      changeFrequency: 'MEDIUM',
      standardization: 'MEDIUM',
      governance: 'MEDIUM',
    },
    metrics: {
      idealCoverage: 0.02,
      maxRecommendedEntities: 20,
      qualityThresholds: {
        coverage: { min: 0, max: 0.03 },
        balance: { min: 0.8, max: 1.2 },
        relationships: { min: 0, max: 10 },
      },
    },
  },
  [DomainType.QUALITY_ASSURANCE]: {
    domain: DomainType.QUALITY_ASSURANCE,
    name: 'Quality Assurance',
    description: 'Quality assurance and testing',
    keywords: ['quality', 'assurance', 'testing', 'qa'],
    typePatterns: ['quality', 'assurance', 'testing', 'qa'],
    namePatterns: [/quality/i, /assurance/i, /testing/i, /qa/i],
    parentDomains: [],
    childDomains: [],
    relatedDomains: [],
    styling: {
      primaryColor: '#f87171',
      secondaryColor: '#fca5a5',
      backgroundColor: '#fef2f2',
      borderColor: '#f87171',
      textColor: '#991b1b',
      gradients: { light: '', dark: '' },
    },
    iconConfig: { primary: 'check-circle', secondary: 'clipboard-check', unicode: '✅', emoji: '✅' },
    characteristics: {
      businessCriticality: 'MEDIUM',
      technicalComplexity: 'MEDIUM',
      changeFrequency: 'MEDIUM',
      standardization: 'HIGH',
      governance: 'MEDIUM',
    },
    metrics: {
      idealCoverage: 0.01,
      maxRecommendedEntities: 10,
      qualityThresholds: {
        coverage: { min: 0, max: 0.02 },
        balance: { min: 0.8, max: 1.2 },
        relationships: { min: 0, max: 5 },
      },
    },
  },
  [DomainType.RESEARCH_DEVELOPMENT]: {
    domain: DomainType.RESEARCH_DEVELOPMENT,
    name: 'Research & Development',
    description: 'R&D and innovation',
    keywords: ['research', 'development', 'innovation', 'rnd'],
    typePatterns: ['research', 'development', 'innovation', 'rnd'],
    namePatterns: [/research/i, /development/i, /innovation/i, /rnd/i],
    parentDomains: [],
    childDomains: [],
    relatedDomains: [],
    styling: {
      primaryColor: '#6366f1',
      secondaryColor: '#a5b4fc',
      backgroundColor: '#eef2ff',
      borderColor: '#6366f1',
      textColor: '#3730a3',
      gradients: { light: '', dark: '' },
    },
    iconConfig: { primary: 'flask', secondary: 'lightbulb', unicode: '🔬', emoji: '🔬' },
    characteristics: {
      businessCriticality: 'MEDIUM',
      technicalComplexity: 'HIGH',
      changeFrequency: 'HIGH',
      standardization: 'LOW',
      governance: 'LIGHT',
    },
    metrics: {
      idealCoverage: 0.01,
      maxRecommendedEntities: 10,
      qualityThresholds: {
        coverage: { min: 0, max: 0.02 },
        balance: { min: 0.8, max: 1.2 },
        relationships: { min: 0, max: 5 },
      },
    },
  },
};

// Default classification rules
const DEFAULT_CLASSIFICATION_RULES: ClassificationRule[] = [
  {
    id: 'business-keywords',
    name: 'Business Keywords Classification',
    description: 'Classify based on business-related keywords',
    domain: DomainType.BUSINESS,
    priority: 100,
    conditions: {
      keywordMatches: ['business', 'customer', 'sales', 'marketing', 'revenue', 'process'],
      metadataChecks: [
        { field: 'businessFunction', operator: 'contains', value: 'business', weight: 0.8 },
        { field: 'businessCapability', operator: 'contains', value: 'customer', weight: 0.7 },
      ],
    },
    confidenceWeight: 0.7,
    isActive: true,
    isCustom: false,
    createdBy: 'system',
    createdAt: new Date(),
    lastModified: new Date(),
  },
  {
    id: 'technology-patterns',
    name: 'Technology Pattern Classification',
    description: 'Classify based on technology patterns',
    domain: DomainType.TECHNOLOGY,
    priority: 90,
    conditions: {
      typePatterns: ['technology', 'platform', 'framework', 'system'],
      namePatterns: [/tech/i, /platform/i, /framework/i],
      keywordMatches: ['technology', 'technical', 'platform', 'framework'],
    },
    confidenceWeight: 0.8,
    isActive: true,
    isCustom: false,
    createdBy: 'system',
    createdAt: new Date(),
    lastModified: new Date(),
  },
  {
    id: 'data-classification',
    name: 'Data Classification',
    description: 'Classify data-related entities',
    domain: DomainType.DATA,
    priority: 95,
    conditions: {
      typePatterns: ['database', 'data', 'warehouse', 'storage'],
      namePatterns: [/data/i, /db/i, /database/i, /warehouse/i],
      keywordMatches: ['data', 'database', 'storage', 'warehouse', 'analytics'],
    },
    confidenceWeight: 0.9,
    isActive: true,
    isCustom: false,
    createdBy: 'system',
    createdAt: new Date(),
    lastModified: new Date(),
  },
  {
    id: 'security-classification',
    name: 'Security Classification',
    description: 'Classify security-related entities',
    domain: DomainType.SECURITY,
    priority: 98,
    conditions: {
      typePatterns: ['security', 'firewall', 'authentication', 'authorization'],
      namePatterns: [/security/i, /auth/i, /firewall/i, /ssl/i],
      keywordMatches: ['security', 'authentication', 'authorization', 'encryption', 'firewall'],
    },
    confidenceWeight: 0.9,
    isActive: true,
    isCustom: false,
    createdBy: 'system',
    createdAt: new Date(),
    lastModified: new Date(),
  },
  {
    id: 'application-classification',
    name: 'Application Classification',
    description: 'Classify application entities',
    domain: DomainType.APPLICATION,
    priority: 85,
    conditions: {
      typePatterns: ['application', 'app', 'software', 'system'],
      namePatterns: [/app/i, /application/i, /software/i, /portal/i],
      keywordMatches: ['application', 'software', 'app', 'portal', 'interface'],
    },
    confidenceWeight: 0.8,
    isActive: true,
    isCustom: false,
    createdBy: 'system',
    createdAt: new Date(),
    lastModified: new Date(),
  },
];

// Default configuration
const DEFAULT_CONFIG: ClassificationConfig = {
  autoClassification: {
    enabled: true,
    confidenceThreshold: 0.6,
    requireMultipleRules: false,
    allowOverrides: true,
  },
  customDomains: {
    enabled: true,
    maxCustomDomains: 10,
    inheritFromParent: true,
  },
  validation: {
    enableDuplicateDetection: true,
    enableCrossValidation: true,
    enableHealthChecks: true,
  },
  analysis: {
    enableCrossDomainAnalysis: true,
    enableHealthMetrics: true,
    enableTrendAnalysis: true,
    updateFrequency: 'REAL_TIME',
  },
  ui: {
    showConfidenceScores: true,
    showClassificationReasons: true,
    enableBulkOperations: true,
    enableAdvancedFiltering: true,
  },
};

// Main domain classifier service
export class DomainClassifier {
  private config: ClassificationConfig;
  private domainDefinitions: Map<DomainType, DomainDefinition>;
  private classificationRules: ClassificationRule[];
  private manualOverrides: Map<string, DomainClassification>;
  private progressCallback?: (progress: ClassificationProgress) => void;

  constructor(config: Partial<ClassificationConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config };
    this.domainDefinitions = new Map(
      Object.entries(DEFAULT_DOMAIN_DEFINITIONS).map(([key, value]) => [key as DomainType, value])
    );
    this.classificationRules = [...DEFAULT_CLASSIFICATION_RULES];
    this.manualOverrides = new Map();
  }

  // Set progress callback
  setProgressCallback(callback: (progress: ClassificationProgress) => void): void {
    this.progressCallback = callback;
  }

  // Main classification method
  async classifyEntities(entities: EntityNode[]): Promise<DomainClassification[]> {
    const progress: ClassificationProgress = {
      stage: 'initializing',
      progress: 0,
      message: 'Initializing domain classification...',
      entitiesProcessed: 0,
      entitiesTotal: entities.length,
      domainsAnalyzed: 0,
    };

    try {
      this.updateProgress(progress, 5, 'Loading classification rules...', 'loading_rules');
      
      // Load active classification rules
      const activeRules = this.classificationRules.filter(rule => rule.isActive);
      
      this.updateProgress(progress, 15, 'Starting entity classification...', 'classifying');
      
      const classifications: DomainClassification[] = [];
      
      for (let i = 0; i < entities.length; i++) {
        const entity = entities[i];
        progress.currentEntity = entity.name;
        
        // Check for manual override first
        const manualOverride = this.manualOverrides.get(entity.id);
        if (manualOverride) {
          classifications.push(manualOverride);
        } else {
          // Auto-classify
          const classification = await this.classifyEntity(entity, activeRules);
          classifications.push(classification);
        }
        
        progress.entitiesProcessed = i + 1;
        
        // Update progress every 10 entities
        if (i % 10 === 0) {
          const progressPercent = 15 + (i / entities.length) * 70;
          this.updateProgress(progress, progressPercent, `Classified ${i + 1} of ${entities.length} entities...`);
        }
      }
      
      this.updateProgress(progress, 85, 'Analyzing cross-domain relationships...', 'analyzing');
      
      // Perform additional analysis
      if (this.config.analysis.enableCrossDomainAnalysis) {
        await this.analyzeCrossDomainRelationships(classifications);
      }
      
      this.updateProgress(progress, 95, 'Validating classifications...', 'validating');
      
      // Validate results
      if (this.config.validation.enableCrossValidation) {
        await this.validateClassifications(classifications);
      }
      
      this.updateProgress(progress, 100, 'Classification completed!', 'completed');
      
      return classifications;

    } catch (error) {
      throw new Error(`Domain classification failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  // Classify a single entity
  private async classifyEntity(entity: EntityNode, rules: ClassificationRule[]): Promise<DomainClassification> {
    const scores = new Map<DomainType, number>();
    const reasons: string[] = [];

    // Apply classification rules
    for (const rule of rules.sort((a, b) => b.priority - a.priority)) {
      const match = this.evaluateRule(entity, rule);
      if (match.matches) {
        const currentScore = scores.get(rule.domain) || 0;
        const newScore = currentScore + (match.confidence * rule.confidenceWeight);
        scores.set(rule.domain, newScore);
        
        if (match.confidence > 0.5) {
          reasons.push(`${rule.name}: ${match.reason}`);
        }
      }
    }

    // Find best match
    let bestDomain = entity.domain; // Default to current domain
    let bestScore = 0;
    
    for (const [domain, score] of scores) {
      if (score > bestScore) {
        bestDomain = domain;
        bestScore = score;
      }
    }

    // Normalize confidence score
    const confidence = Math.min(bestScore, 1.0);
    
    // Check if we should suggest a change
    const shouldSuggestChange = confidence >= this.config.autoClassification.confidenceThreshold &&
                               bestDomain !== entity.domain;

    return {
      entityId: entity.id,
      originalDomain: entity.domain,
      suggestedDomain: shouldSuggestChange ? bestDomain : entity.domain,
      confidence,
      reasons,
      isManualOverride: false,
      lastModified: new Date(),
      classifiedBy: 'auto',
    };
  }

  // Evaluate a classification rule against an entity
  private evaluateRule(entity: EntityNode, rule: ClassificationRule): { matches: boolean; confidence: number; reason: string } {
    let totalWeight = 0;
    let matchedWeight = 0;
    const matchReasons: string[] = [];

    // Check name patterns
    if (rule.conditions.namePatterns) {
      totalWeight += 0.3;
      for (const pattern of rule.conditions.namePatterns) {
        if (pattern.test(entity.name)) {
          matchedWeight += 0.3;
          matchReasons.push(`name matches pattern "${pattern.source}"`);
          break;
        }
      }
    }

    // Check type patterns
    if (rule.conditions.typePatterns) {
      totalWeight += 0.2;
      for (const pattern of rule.conditions.typePatterns) {
        if (entity.type.toLowerCase().includes(pattern.toLowerCase())) {
          matchedWeight += 0.2;
          matchReasons.push(`type contains "${pattern}"`);
          break;
        }
      }
    }

    // Check keyword matches
    if (rule.conditions.keywordMatches) {
      totalWeight += 0.3;
      const entityText = `${entity.name} ${entity.type} ${entity.metadata.description || ''}`.toLowerCase();
      
      for (const keyword of rule.conditions.keywordMatches) {
        if (entityText.includes(keyword.toLowerCase())) {
          matchedWeight += 0.3 / rule.conditions.keywordMatches.length;
          matchReasons.push(`contains keyword "${keyword}"`);
        }
      }
    }

    // Check metadata
    if (rule.conditions.metadataChecks) {
      totalWeight += 0.2;
      for (const check of rule.conditions.metadataChecks) {
        const fieldValue = this.getMetadataField(entity, check.field);
        if (fieldValue && this.evaluateMetadataCondition(fieldValue, check)) {
          matchedWeight += 0.2 * check.weight;
          matchReasons.push(`metadata ${check.field} ${check.operator} "${check.value}"`);
        }
      }
    }

    // Check layer constraints
    if (rule.conditions.layerConstraints) {
      if (rule.conditions.layerConstraints.includes(entity.layer)) {
        // Bonus for matching layer
        matchedWeight += 0.1;
        matchReasons.push(`layer matches constraint`);
      }
    }

    const confidence = totalWeight > 0 ? matchedWeight / totalWeight : 0;
    const matches = confidence > 0.3; // Minimum threshold to consider a match

    return {
      matches,
      confidence,
      reason: matchReasons.join(', '),
    };
  }

  // Get metadata field value
  private getMetadataField(entity: EntityNode, fieldPath: string): string | undefined {
    const paths = fieldPath.split('.');
    let value: any = entity.metadata;

    for (const path of paths) {
      if (value && typeof value === 'object') {
        value = value[path];
      } else {
        return undefined;
      }
    }

    return typeof value === 'string' ? value : undefined;
  }

  // Evaluate metadata condition
  private evaluateMetadataCondition(fieldValue: string, condition: any): boolean {
    const value = fieldValue.toLowerCase();
    const checkValue = condition.value.toLowerCase();

    switch (condition.operator) {
      case 'equals':
        return value === checkValue;
      case 'contains':
        return value.includes(checkValue);
      case 'startsWith':
        return value.startsWith(checkValue);
      case 'endsWith':
        return value.endsWith(checkValue);
      case 'regex':
        try {
          const regex = new RegExp(condition.value, 'i');
          return regex.test(fieldValue);
        } catch {
          return false;
        }
      default:
        return false;
    }
  }

  // Manual override classification
  setManualClassification(entityId: string, domain: DomainType, reason: string = 'Manual override'): void {
    const classification: DomainClassification = {
      entityId,
      originalDomain: domain, // This would be fetched from the entity
      suggestedDomain: domain,
      confidence: 1.0,
      reasons: [reason],
      isManualOverride: true,
      lastModified: new Date(),
      classifiedBy: 'manual',
    };

    this.manualOverrides.set(entityId, classification);
  }

  // Remove manual override
  removeManualClassification(entityId: string): void {
    this.manualOverrides.delete(entityId);
  }

  // Analyze cross-domain relationships
  private async analyzeCrossDomainRelationships(classifications: DomainClassification[]): Promise<CrossDomainAnalysis[]> {
    // This would analyze relationships between entities in different domains
    // Implementation would depend on having relationship data available
    const analysis: CrossDomainAnalysis[] = [];
    
    // Group classifications by domain
    const domainGroups = new Map<DomainType, DomainClassification[]>();
    classifications.forEach(classification => {
      const domain = classification.suggestedDomain;
      const group = domainGroups.get(domain) || [];
      group.push(classification);
      domainGroups.set(domain, group);
    });

    // Analyze relationships between domains
    for (const [sourceDomain, sourceClassifications] of domainGroups) {
      for (const [targetDomain, targetClassifications] of domainGroups) {
        if (sourceDomain !== targetDomain) {
          // Create cross-domain analysis
          const crossDomainAnalysis: CrossDomainAnalysis = {
            sourceDomain,
            targetDomain,
            relationshipCount: 0,
            relationshipStrength: 0,
            relationshipTypes: [],
            entityPairs: [],
            analysis: {
              isExpected: this.isExpectedRelationship(sourceDomain, targetDomain),
              riskLevel: this.assessRelationshipRisk(sourceDomain, targetDomain),
              recommendedActions: this.getRelationshipRecommendations(sourceDomain, targetDomain),
              integrationComplexity: this.calculateIntegrationComplexity(sourceDomain, targetDomain),
            },
          };

          analysis.push(crossDomainAnalysis);
        }
      }
    }

    return analysis;
  }

  // Calculate domain health metrics
  calculateDomainHealth(entities: EntityNode[], classifications: DomainClassification[]): Map<DomainType, DomainHealth> {
    const healthMap = new Map<DomainType, DomainHealth>();
    
    // Group entities by domain
    const domainEntities = new Map<DomainType, EntityNode[]>();
    classifications.forEach(classification => {
      const domain = classification.suggestedDomain;
      const entity = entities.find(e => e.id === classification.entityId);
      if (entity) {
        const group = domainEntities.get(domain) || [];
        group.push(entity);
        domainEntities.set(domain, group);
      }
    });

    // Calculate health for each domain
    for (const [domain, domainEntityList] of domainEntities) {
      const domainDefinition = this.domainDefinitions.get(domain);
      if (!domainDefinition) continue;

      const entityCount = domainEntityList.length;
      const coverage = entityCount / entities.length;
      
      // Calculate various metrics
      const averageCriticality = this.calculateAverageCriticality(domainEntityList);
      const averageComplexity = this.calculateAverageComplexity(domainEntityList);
      const layerDistribution = this.calculateLayerDistribution(domainEntityList);
      const statusDistribution = this.calculateStatusDistribution(domainEntityList);
      
      // Calculate health score
      const healthScore = this.calculateHealthScore(
        coverage,
        averageCriticality,
        averageComplexity,
        domainDefinition
      );

      // Identify issues
      const issues = this.identifyDomainIssues(
        domain,
        entityCount,
        coverage,
        domainDefinition
      );

      const domainHealth: DomainHealth = {
        domain,
        entityCount,
        coverage,
        balance: this.calculateDomainBalance(coverage, domainDefinition),
        averageCriticality,
        averageComplexity,
        layerDistribution,
        statusDistribution,
        relationships: {
          incoming: 0, // Would need relationship data
          outgoing: 0,
          internal: 0,
          external: 0,
        },
        healthScore,
        issues,
        trends: {
          entityGrowth: 0, // Would need historical data
          complexityTrend: 'STABLE',
          healthTrend: 'STABLE',
        },
      };

      healthMap.set(domain, domainHealth);
    }

    return healthMap;
  }

  // Calculate domain coverage analysis
  calculateDomainCoverage(entities: EntityNode[], classifications: DomainClassification[]): DomainCoverage {
    const totalEntities = entities.length;
    const domainDistribution: Record<DomainType, number> = {} as Record<DomainType, number>;
    const coveragePercentages: Record<DomainType, number> = {} as Record<DomainType, number>;

    // Initialize all domains
    Object.values(DomainType).forEach(domain => {
      domainDistribution[domain] = 0;
      coveragePercentages[domain] = 0;
    });

    // Count entities per domain
    classifications.forEach(classification => {
      domainDistribution[classification.suggestedDomain]++;
    });

    // Calculate percentages
    Object.keys(domainDistribution).forEach(domain => {
      const domainKey = domain as DomainType;
      coveragePercentages[domainKey] = domainDistribution[domainKey] / totalEntities;
    });

    // Analyze gaps
    const gapAnalysis = this.analyzeGaps(coveragePercentages);
    
    // Generate recommendations
    const recommendations = this.generateRecommendations(domainDistribution, coveragePercentages);

    return {
      totalEntities,
      domainDistribution,
      coveragePercentages,
      gapAnalysis,
      recommendations,
    };
  }

  // Get domain definition
  getDomainDefinition(domain: DomainType): DomainDefinition | undefined {
    return this.domainDefinitions.get(domain);
  }

  // Add custom domain definition
  addCustomDomain(definition: DomainDefinition): void {
    if (this.config.customDomains.enabled) {
      this.domainDefinitions.set(definition.domain, definition);
    }
  }

  // Get domain styling
  getDomainStyling(domain: DomainType): DomainDefinition['styling'] | null {
    const definition = this.domainDefinitions.get(domain);
    return definition ? definition.styling : null;
  }

  // Get domain icon
  getDomainIcon(domain: DomainType): DomainDefinition['iconConfig'] | null {
    const definition = this.domainDefinitions.get(domain);
    return definition ? definition.iconConfig : null;
  }

  // Add custom classification rule
  addClassificationRule(rule: Omit<ClassificationRule, 'id' | 'createdAt' | 'lastModified'>): string {
    const id = `custom-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const fullRule: ClassificationRule = {
      ...rule,
      id,
      isCustom: true,
      createdAt: new Date(),
      lastModified: new Date(),
    };

    this.classificationRules.push(fullRule);
    return id;
  }

  // Remove classification rule
  removeClassificationRule(ruleId: string): boolean {
    const index = this.classificationRules.findIndex(rule => rule.id === ruleId);
    if (index !== -1) {
      this.classificationRules.splice(index, 1);
      return true;
    }
    return false;
  }

  // Validate classifications
  private async validateClassifications(classifications: DomainClassification[]): Promise<void> {
    // Implement validation logic
    const issues: string[] = [];

    // Check for duplicate classifications
    if (this.config.validation.enableDuplicateDetection) {
      const seen = new Set<string>();
      classifications.forEach(classification => {
        if (seen.has(classification.entityId)) {
          issues.push(`Duplicate classification for entity ${classification.entityId}`);
        }
        seen.add(classification.entityId);
      });
    }

    // Log validation issues
    if (issues.length > 0) {
      console.warn('Classification validation issues:', issues);
    }
  }

  // Helper methods
  private isExpectedRelationship(sourceDomain: DomainType, targetDomain: DomainType): boolean {
    const sourceDefinition = this.domainDefinitions.get(sourceDomain);
    const targetDefinition = this.domainDefinitions.get(targetDomain);
    
    if (!sourceDefinition || !targetDefinition) return false;
    
    return sourceDefinition.relatedDomains.includes(targetDomain) ||
           targetDefinition.relatedDomains.includes(sourceDomain);
  }

  private assessRelationshipRisk(sourceDomain: DomainType, targetDomain: DomainType): 'LOW' | 'MEDIUM' | 'HIGH' {
    // Security-related relationships are high risk
    if (sourceDomain === DomainType.SECURITY || targetDomain === DomainType.SECURITY) {
      return 'HIGH';
    }
    
    // Financial relationships are medium-high risk
    if (sourceDomain === DomainType.FINANCE || targetDomain === DomainType.FINANCE) {
      return 'MEDIUM';
    }
    
    return 'LOW';
  }

  private getRelationshipRecommendations(sourceDomain: DomainType, targetDomain: DomainType): string[] {
    const recommendations: string[] = [];
    
    if (sourceDomain === DomainType.SECURITY || targetDomain === DomainType.SECURITY) {
      recommendations.push('Ensure proper security controls are in place');
      recommendations.push('Review access permissions and authentication requirements');
    }
    
    if (sourceDomain === DomainType.DATA || targetDomain === DomainType.DATA) {
      recommendations.push('Implement data governance policies');
      recommendations.push('Ensure data quality and consistency');
    }
    
    return recommendations;
  }

  private calculateIntegrationComplexity(sourceDomain: DomainType, targetDomain: DomainType): number {
    const sourceDefinition = this.domainDefinitions.get(sourceDomain);
    const targetDefinition = this.domainDefinitions.get(targetDomain);
    
    if (!sourceDefinition || !targetDefinition) return 0.5;
    
    // Base complexity on technical complexity of both domains
    const sourceComplexity = this.getComplexityScore(sourceDefinition.characteristics.technicalComplexity);
    const targetComplexity = this.getComplexityScore(targetDefinition.characteristics.technicalComplexity);
    
    return (sourceComplexity + targetComplexity) / 2;
  }

  private getComplexityScore(complexity: string): number {
    switch (complexity) {
      case 'LOW': return 0.2;
      case 'MEDIUM': return 0.5;
      case 'HIGH': return 0.8;
      case 'VERY_HIGH': return 1.0;
      default: return 0.5;
    }
  }

  private calculateAverageCriticality(entities: EntityNode[]): number {
    if (entities.length === 0) return 0;
    
    const criticalityScores = entities.map(entity => {
      switch (entity.metadata.criticality) {
        case 'CRITICAL': return 1.0;
        case 'HIGH': return 0.8;
        case 'MEDIUM': return 0.6;
        case 'LOW': return 0.4;
        case 'NONE': return 0.2;
        default: return 0.5;
      }
    });

    return criticalityScores.reduce((sum, score) => sum + score, 0) / entities.length;
  }

  private calculateAverageComplexity(entities: EntityNode[]): number {
    if (entities.length === 0) return 0;
    
    const complexityScores = entities.map(entity => {
      if (entity.metadata.complexity) {
        switch (entity.metadata.complexity) {
          case 'VERY_HIGH': return 1.0;
          case 'HIGH': return 0.8;
          case 'MEDIUM': return 0.6;
          case 'LOW': return 0.4;
          case 'VERY_LOW': return 0.2;
          default: return 0.5;
        }
      }
      return 0.5;
    });

    return complexityScores.reduce((sum, score) => sum + score, 0) / entities.length;
  }

  private calculateLayerDistribution(entities: EntityNode[]): Record<LayerType, number> {
    const distribution: Record<LayerType, number> = {
      [LayerType.STRATEGIC]: 0,
      [LayerType.TACTICAL]: 0,
      [LayerType.OPERATIONAL]: 0,
      [LayerType.CROSS_CUTTING]: 0,
    };

    entities.forEach(entity => {
      distribution[entity.layer]++;
    });

    return distribution;
  }

  private calculateStatusDistribution(entities: EntityNode[]): Record<EntityStatus, number> {
    const distribution: Record<EntityStatus, number> = {
      'ACTIVE': 0,
      'INACTIVE': 0,
      'PLANNED': 0,
      'DEPRECATED': 0,
      'RETIRED': 0,
      'UNDER_REVIEW': 0,
      'MAINTENANCE': 0,
    };

    entities.forEach(entity => {
      distribution[entity.metadata.status]++;
    });

    return distribution;
  }

  private calculateHealthScore(
    coverage: number,
    averageCriticality: number,
    averageComplexity: number,
    definition: DomainDefinition
  ): number {
    // Coverage score (how close to ideal coverage)
    const idealCoverage = definition.metrics.idealCoverage;
    const coverageScore = 1 - Math.abs(coverage - idealCoverage) / idealCoverage;
    
    // Criticality score (higher is better for critical domains)
    const criticalityScore = averageCriticality;
    
    // Complexity score (lower is better)
    const complexityScore = 1 - averageComplexity;
    
    // Weighted average
    return (coverageScore * 0.4 + criticalityScore * 0.3 + complexityScore * 0.3);
  }

  private calculateDomainBalance(coverage: number, definition: DomainDefinition): number {
    const idealCoverage = definition.metrics.idealCoverage;
    return 1 - Math.abs(coverage - idealCoverage) / idealCoverage;
  }

  private identifyDomainIssues(
    domain: DomainType,
    entityCount: number,
    coverage: number,
    definition: DomainDefinition
  ): DomainHealth['issues'] {
    const issues: DomainHealth['issues'] = [];

    // Check coverage
    const { min: minCoverage, max: maxCoverage } = definition.metrics.qualityThresholds.coverage;
    if (coverage < minCoverage) {
      issues.push({
        type: 'COVERAGE',
        severity: 'HIGH',
        message: `Domain coverage (${(coverage * 100).toFixed(1)}%) is below minimum threshold (${(minCoverage * 100).toFixed(1)}%)`,
        recommendation: 'Consider adding more entities to this domain or reviewing classification rules',
      });
    } else if (coverage > maxCoverage) {
      issues.push({
        type: 'COVERAGE',
        severity: 'MEDIUM',
        message: `Domain coverage (${(coverage * 100).toFixed(1)}%) exceeds maximum threshold (${(maxCoverage * 100).toFixed(1)}%)`,
        recommendation: 'Consider redistributing entities or splitting the domain',
      });
    }

    // Check entity count
    if (entityCount > definition.metrics.maxRecommendedEntities) {
      issues.push({
        type: 'COMPLEXITY',
        severity: 'MEDIUM',
        message: `Entity count (${entityCount}) exceeds recommended maximum (${definition.metrics.maxRecommendedEntities})`,
        recommendation: 'Consider breaking down the domain into sub-domains',
      });
    }

    return issues;
  }

  private analyzeGaps(coveragePercentages: Record<DomainType, number>): DomainCoverage['gapAnalysis'] {
    const underrepresented: DomainType[] = [];
    const overrepresented: DomainType[] = [];
    const missing: DomainType[] = [];

    Object.entries(coveragePercentages).forEach(([domain, coverage]) => {
      const domainType = domain as DomainType;
      const definition = this.domainDefinitions.get(domainType);
      
      if (!definition) return;

      const idealCoverage = definition.metrics.idealCoverage;
      const threshold = 0.3; // 30% threshold for significant deviation

      if (coverage === 0) {
        missing.push(domainType);
      } else if (coverage < idealCoverage * (1 - threshold)) {
        underrepresented.push(domainType);
      } else if (coverage > idealCoverage * (1 + threshold)) {
        overrepresented.push(domainType);
      }
    });

    // Calculate overall balance score
    const balanceScore = this.calculateOverallBalance(coveragePercentages);

    return {
      underrepresentedDomains: underrepresented,
      overrepresentedDomains: overrepresented,
      missingDomains: missing,
      balanceScore,
    };
  }

  private calculateOverallBalance(coveragePercentages: Record<DomainType, number>): number {
    let totalDeviation = 0;
    let domainCount = 0;

    Object.entries(coveragePercentages).forEach(([domain, coverage]) => {
      const domainType = domain as DomainType;
      const definition = this.domainDefinitions.get(domainType);
      
      if (definition) {
        const idealCoverage = definition.metrics.idealCoverage;
        const deviation = Math.abs(coverage - idealCoverage) / idealCoverage;
        totalDeviation += deviation;
        domainCount++;
      }
    });

    return domainCount > 0 ? 1 - (totalDeviation / domainCount) : 0;
  }

  private generateRecommendations(
    domainDistribution: Record<DomainType, number>,
    coveragePercentages: Record<DomainType, number>
  ): DomainCoverage['recommendations'] {
    const recommendations: DomainCoverage['recommendations'] = [];

    Object.entries(coveragePercentages).forEach(([domain, coverage]) => {
      const domainType = domain as DomainType;
      const definition = this.domainDefinitions.get(domainType);
      const entityCount = domainDistribution[domainType];
      
      if (!definition) return;

      const idealCoverage = definition.metrics.idealCoverage;
      const deviation = Math.abs(coverage - idealCoverage) / idealCoverage;

      if (deviation > 0.3) { // Significant deviation
        if (coverage < idealCoverage) {
          recommendations.push({
            domain: domainType,
            action: 'ADD_ENTITIES',
            priority: entityCount === 0 ? 'HIGH' : 'MEDIUM',
            description: `Consider adding entities to ${definition.name} domain. Current: ${entityCount}, Ideal: ~${Math.round(idealCoverage * 100)}%`,
          });
        } else {
          recommendations.push({
            domain: domainType,
            action: 'REDISTRIBUTE',
            priority: 'MEDIUM',
            description: `Consider redistributing entities from ${definition.name} domain. Current: ${entityCount}, exceeds ideal coverage.`,
          });
        }
      }
    });

    return recommendations.sort((a, b) => {
      const priorityOrder = { 'HIGH': 3, 'MEDIUM': 2, 'LOW': 1 };
      return priorityOrder[b.priority] - priorityOrder[a.priority];
    });
  }

  private updateProgress(
    progress: ClassificationProgress,
    percent: number,
    message: string,
    stage?: ClassificationProgress['stage']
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
export const domainClassifierUtils = {
  // Get all domain types
  getAllDomainTypes: (): DomainType[] => {
    return Object.values(DomainType);
  },

  // Get domain color
  getDomainColor: (domain: DomainType, classifier: DomainClassifier): string => {
    const styling = classifier.getDomainStyling(domain);
    return styling ? styling.primaryColor : '#6b7280';
  },

  // Get domain icon
  getDomainIcon: (domain: DomainType, classifier: DomainClassifier): string => {
    const iconConfig = classifier.getDomainIcon(domain);
    return iconConfig ? iconConfig.primary : 'folder';
  },

  // Format domain name
  formatDomainName: (domain: DomainType): string => {
    return domain.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase());
  },

  // Get domain hierarchy
  getDomainHierarchy: (classifier: DomainClassifier): Map<DomainType, DomainType[]> => {
    const hierarchy = new Map<DomainType, DomainType[]>();
    
    domainClassifierUtils.getAllDomainTypes().forEach(domain => {
      const definition = classifier.getDomainDefinition(domain);
      if (definition) {
        hierarchy.set(domain, definition.childDomains);
      }
    });

    return hierarchy;
  },

  // Validate domain classification
  validateClassification: (classification: DomainClassification): string[] => {
    const errors: string[] = [];

    if (!classification.entityId) {
      errors.push('Entity ID is required');
    }

    if (classification.confidence < 0 || classification.confidence > 1) {
      errors.push('Confidence must be between 0 and 1');
    }

    if (!Object.values(DomainType).includes(classification.suggestedDomain)) {
      errors.push('Invalid suggested domain');
    }

    return errors;
  },
};

// Export default instance
export const domainClassifier = new DomainClassifier(); 