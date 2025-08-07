import { EntityNode, LayerType, DomainType } from '@/types';

// Analytics interfaces
export interface HealthScore {
  overall: number; // 0-100
  layers: Record<LayerType, number>;
  domains: Record<DomainType, number>;
  factors: {
    completeness: number;
    consistency: number;
    alignment: number;
    modernization: number;
    security: number;
    performance: number;
  };
}

export interface DependencyAnalysis {
  criticalPaths: string[];
  bottlenecks: string[];
  singlePointsOfFailure: string[];
  impactMatrix: Record<string, Record<string, number>>;
  dependencyDepth: Record<string, number>;
  circularDependencies: string[][];
}

export interface ChangeImpact {
  affectedEntities: string[];
  impactScore: number; // 0-100
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  estimatedEffort: number; // person-days
  timeline: {
    start: Date;
    end: Date;
    phases: Array<{
      name: string;
      duration: number;
      dependencies: string[];
    }>;
  };
  rollbackPlan: string[];
}

export interface ComplianceStatus {
  domain: DomainType;
  status: 'COMPLIANT' | 'NON_COMPLIANT' | 'PARTIAL' | 'UNKNOWN';
  score: number; // 0-100
  requirements: Array<{
    id: string;
    name: string;
    status: 'MET' | 'NOT_MET' | 'PARTIAL';
    description: string;
    entities: string[];
  }>;
  gaps: string[];
  recommendations: string[];
}

export interface ResourceAllocation {
  byDomain: Record<DomainType, {
    budget: number;
    allocated: number;
    utilization: number;
    headcount: number;
    skills: Record<string, number>;
  }>;
  byLayer: Record<LayerType, {
    budget: number;
    allocated: number;
    projects: string[];
  }>;
  optimization: {
    overAllocated: string[];
    underAllocated: string[];
    recommendations: string[];
  };
}

export interface TimelineView {
  phases: Array<{
    name: string;
    startDate: Date;
    endDate: Date;
    entities: string[];
    milestones: Array<{
      name: string;
      date: Date;
      status: 'COMPLETED' | 'IN_PROGRESS' | 'PLANNED' | 'DELAYED';
    }>;
  }>;
  evolution: Array<{
    date: Date;
    changes: Array<{
      type: 'ADD' | 'MODIFY' | 'REMOVE';
      entityId: string;
      description: string;
    }>;
  }>;
}

export interface ComparativeAnalysis {
  baseline: string;
  comparison: string;
  differences: Array<{
    entityId: string;
    type: 'ADDED' | 'REMOVED' | 'MODIFIED';
    changes: Record<string, any>;
  }>;
  metrics: {
    complexityChange: number;
    costChange: number;
    riskChange: number;
    alignmentChange: number;
  };
}

export interface RiskAssessment {
  risks: Array<{
    id: string;
    name: string;
    description: string;
    probability: number; // 0-1
    impact: number; // 0-1
    severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    affectedEntities: string[];
    mitigation: string[];
    owner: string;
    status: 'OPEN' | 'MITIGATED' | 'ACCEPTED' | 'CLOSED';
  }>;
  riskMatrix: Record<string, Record<string, number>>;
  topRisks: string[];
  riskTrends: Array<{
    date: Date;
    totalRisks: number;
    criticalRisks: number;
    mitigatedRisks: number;
  }>;
}

// Main analytics service
export class AnalyticsService {
  private entities: EntityNode[] = [];
  private relationships: any[] = [];

  constructor(entities: EntityNode[], relationships: any[] = []) {
    this.entities = entities;
    this.relationships = relationships;
  }

  // Architecture Health Scoring
  calculateHealthScore(): HealthScore {
    const layers = Object.values(LayerType);
    const domains = Object.values(DomainType);
    
    const layerScores: Record<LayerType, number> = {} as Record<LayerType, number>;
    const domainScores: Record<DomainType, number> = {} as Record<DomainType, number>;

    // Calculate layer scores
    layers.forEach(layer => {
      const layerEntities = this.entities.filter(e => e.layer === layer);
      layerScores[layer] = this.calculateLayerHealth(layerEntities);
    });

    // Calculate domain scores
    domains.forEach(domain => {
      const domainEntities = this.entities.filter(e => e.domain === domain);
      domainScores[domain] = this.calculateDomainHealth(domainEntities);
    });

    const factors = {
      completeness: this.calculateCompleteness(),
      consistency: this.calculateConsistency(),
      alignment: this.calculateAlignment(),
      modernization: this.calculateModernization(),
      security: this.calculateSecurity(),
      performance: this.calculatePerformance(),
    };

    const overall = Object.values(factors).reduce((sum, score) => sum + score, 0) / 6;

    return {
      overall,
      layers: layerScores,
      domains: domainScores,
      factors,
    };
  }

  // Dependency Analysis
  analyzeDependencies(): DependencyAnalysis {
    const criticalPaths = this.findCriticalPaths();
    const bottlenecks = this.findBottlenecks();
    const singlePointsOfFailure = this.findSinglePointsOfFailure();
    const impactMatrix = this.buildImpactMatrix();
    const dependencyDepth = this.calculateDependencyDepth();
    const circularDependencies = this.findCircularDependencies();

    return {
      criticalPaths,
      bottlenecks,
      singlePointsOfFailure,
      impactMatrix,
      dependencyDepth,
      circularDependencies,
    };
  }

  // Change Impact Assessment
  assessChangeImpact(changedEntities: string[]): ChangeImpact {
    const affectedEntities = this.findAffectedEntities(changedEntities);
    const impactScore = this.calculateImpactScore(changedEntities, affectedEntities);
    const riskLevel = this.determineRiskLevel(impactScore);
    const estimatedEffort = this.estimateEffort(changedEntities, affectedEntities);
    const timeline = this.generateTimeline(changedEntities, affectedEntities);
    const rollbackPlan = this.generateRollbackPlan(changedEntities);

    return {
      affectedEntities,
      impactScore,
      riskLevel,
      estimatedEffort,
      timeline,
      rollbackPlan,
    };
  }

  // Compliance Tracking
  trackCompliance(): Record<DomainType, ComplianceStatus> {
    const compliance: Record<DomainType, ComplianceStatus> = {} as Record<DomainType, ComplianceStatus>;
    
    Object.values(DomainType).forEach(domain => {
      const domainEntities = this.entities.filter(e => e.domain === domain);
      compliance[domain] = this.assessDomainCompliance(domain, domainEntities);
    });

    return compliance;
  }

  // Resource Allocation Analysis
  analyzeResourceAllocation(): ResourceAllocation {
    const byDomain = this.calculateDomainAllocation();
    const byLayer = this.calculateLayerAllocation();
    const optimization = this.optimizeAllocation(byDomain, byLayer);

    return {
      byDomain,
      byLayer,
      optimization,
    };
  }

  // Timeline View
  generateTimelineView(): TimelineView {
    const phases = this.identifyPhases();
    const evolution = this.trackEvolution();

    return {
      phases,
      evolution,
    };
  }

  // Comparative Analysis
  compareArchitectures(baselineEntities: EntityNode[], comparisonEntities: EntityNode[]): ComparativeAnalysis {
    const differences = this.findDifferences(baselineEntities, comparisonEntities);
    const metrics = this.calculateComparisonMetrics(baselineEntities, comparisonEntities);

    return {
      baseline: 'baseline',
      comparison: 'comparison',
      differences,
      metrics,
    };
  }

  // Risk Assessment
  assessRisks(): RiskAssessment {
    const risks = this.identifyRisks();
    const riskMatrix = this.buildRiskMatrix();
    const topRisks = this.identifyTopRisks(risks);
    const riskTrends = this.calculateRiskTrends();

    return {
      risks,
      riskMatrix,
      topRisks,
      riskTrends,
    };
  }

  // Private helper methods
  private calculateLayerHealth(entities: EntityNode[]): number {
    if (entities.length === 0) return 0;
    
    const scores = entities.map(entity => {
      let score = 0;
      if (entity.metadata.status === 'ACTIVE') score += 30;
      if (entity.metadata.criticality === 'CRITICAL') score += 20;
      if (entity.metadata.description) score += 10;
      if (entity.children && entity.children.length > 0) score += 20;
      if (entity.metadata.owner) score += 20;
      return Math.min(score, 100);
    });

    return scores.reduce((sum, score) => sum + score, 0) / scores.length;
  }

  private calculateDomainHealth(entities: EntityNode[]): number {
    if (entities.length === 0) return 0;
    
    const scores = entities.map(entity => {
      let score = 0;
      if (entity.metadata.status === 'ACTIVE') score += 25;
      if (entity.metadata.criticality === 'CRITICAL') score += 25;
      if (entity.metadata.description) score += 15;
      if (entity.metadata.owner) score += 20;
      if (entity.metadata.tags && entity.metadata.tags.length > 0) score += 15;
      return Math.min(score, 100);
    });

    return scores.reduce((sum, score) => sum + score, 0) / scores.length;
  }

  private calculateCompleteness(): number {
    const totalEntities = this.entities.length;
    const completeEntities = this.entities.filter(e => 
      e.metadata.description && 
      e.metadata.owner && 
      e.metadata.status
    ).length;
    
    return totalEntities > 0 ? (completeEntities / totalEntities) * 100 : 0;
  }

  private calculateConsistency(): number {
    // Implementation for consistency calculation
    return 85; // Placeholder
  }

  private calculateAlignment(): number {
    // Implementation for alignment calculation
    return 78; // Placeholder
  }

  private calculateModernization(): number {
    // Implementation for modernization calculation
    return 72; // Placeholder
  }

  private calculateSecurity(): number {
    // Implementation for security calculation
    return 88; // Placeholder
  }

  private calculatePerformance(): number {
    // Implementation for performance calculation
    return 82; // Placeholder
  }

  private findCriticalPaths(): string[] {
    // Implementation for finding critical paths
    return this.entities.filter(e => e.metadata.criticality === 'CRITICAL').map(e => e.id);
  }

  private findBottlenecks(): string[] {
    // Implementation for finding bottlenecks
    return this.entities.filter(e => e.metadata.status === 'ACTIVE' && e.children && e.children.length > 5).map(e => e.id);
  }

  private findSinglePointsOfFailure(): string[] {
    // Implementation for finding single points of failure
    return this.entities.filter(e => e.metadata.criticality === 'CRITICAL' && (!e.children || e.children.length === 0)).map(e => e.id);
  }

  private buildImpactMatrix(): Record<string, Record<string, number>> {
    // Implementation for building impact matrix
    const matrix: Record<string, Record<string, number>> = {};
    this.entities.forEach(entity => {
      matrix[entity.id] = {};
      this.entities.forEach(target => {
        matrix[entity.id][target.id] = Math.random(); // Placeholder
      });
    });
    return matrix;
  }

  private calculateDependencyDepth(): Record<string, number> {
    // Implementation for calculating dependency depth
    const depth: Record<string, number> = {};
    this.entities.forEach(entity => {
      depth[entity.id] = Math.floor(Math.random() * 5); // Placeholder
    });
    return depth;
  }

  private findCircularDependencies(): string[][] {
    // Implementation for finding circular dependencies
    return []; // Placeholder
  }

  private findAffectedEntities(changedEntities: string[]): string[] {
    // Implementation for finding affected entities
    return [...changedEntities, ...this.entities.filter(e => e.parentId && changedEntities.includes(e.parentId)).map(e => e.id)];
  }

  private calculateImpactScore(changedEntities: string[], affectedEntities: string[]): number {
    // Implementation for calculating impact score
    return Math.min((affectedEntities.length / this.entities.length) * 100, 100);
  }

  private determineRiskLevel(impactScore: number): 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' {
    if (impactScore < 25) return 'LOW';
    if (impactScore < 50) return 'MEDIUM';
    if (impactScore < 75) return 'HIGH';
    return 'CRITICAL';
  }

  private estimateEffort(changedEntities: string[], affectedEntities: string[]): number {
    // Implementation for effort estimation
    return affectedEntities.length * 2; // Placeholder: 2 person-days per affected entity
  }

  private generateTimeline(changedEntities: string[], affectedEntities: string[]): ChangeImpact['timeline'] {
    // Implementation for timeline generation
    return {
      start: new Date(),
      end: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
      phases: [
        { name: 'Planning', duration: 5, dependencies: [] },
        { name: 'Implementation', duration: 20, dependencies: ['Planning'] },
        { name: 'Testing', duration: 5, dependencies: ['Implementation'] },
      ],
    };
  }

  private generateRollbackPlan(changedEntities: string[]): string[] {
    // Implementation for rollback plan generation
    return changedEntities.map(id => `Rollback ${id}`);
  }

  private assessDomainCompliance(domain: DomainType, entities: EntityNode[]): ComplianceStatus {
    // Implementation for domain compliance assessment
    return {
      domain,
      status: 'COMPLIANT',
      score: 85,
      requirements: [],
      gaps: [],
      recommendations: [],
    };
  }

  private calculateDomainAllocation(): Record<DomainType, any> {
    // Implementation for domain allocation calculation
    const allocation: Record<DomainType, any> = {} as Record<DomainType, any>;
    Object.values(DomainType).forEach(domain => {
      const domainEntities = this.entities.filter(e => e.domain === domain);
      allocation[domain] = {
        budget: domainEntities.length * 10000,
        allocated: domainEntities.length * 8000,
        utilization: 80,
        headcount: domainEntities.length,
        skills: { 'Technical': 60, 'Business': 40 },
      };
    });
    return allocation;
  }

  private calculateLayerAllocation(): Record<LayerType, any> {
    // Implementation for layer allocation calculation
    const allocation: Record<LayerType, any> = {} as Record<LayerType, any>;
    Object.values(LayerType).forEach(layer => {
      const layerEntities = this.entities.filter(e => e.layer === layer);
      allocation[layer] = {
        budget: layerEntities.length * 15000,
        allocated: layerEntities.length * 12000,
        projects: layerEntities.map(e => e.id),
      };
    });
    return allocation;
  }

  private optimizeAllocation(byDomain: any, byLayer: any): any {
    // Implementation for allocation optimization
    return {
      overAllocated: [],
      underAllocated: [],
      recommendations: ['Consider rebalancing resources across domains'],
    };
  }

  private identifyPhases(): TimelineView['phases'] {
    // Implementation for phase identification
    return [
      {
        name: 'Current State',
        startDate: new Date(Date.now() - 365 * 24 * 60 * 60 * 1000),
        endDate: new Date(),
        entities: this.entities.map(e => e.id),
        milestones: [
          { name: 'Baseline Established', date: new Date(Date.now() - 180 * 24 * 60 * 60 * 1000), status: 'COMPLETED' },
        ],
      },
    ];
  }

  private trackEvolution(): TimelineView['evolution'] {
    // Implementation for evolution tracking
    return [
      {
        date: new Date(),
        changes: this.entities.map(e => ({
          type: 'ADD' as const,
          entityId: e.id,
          description: `Added ${e.name}`,
        })),
      },
    ];
  }

  private findDifferences(baselineEntities: EntityNode[], comparisonEntities: EntityNode[]): ComparativeAnalysis['differences'] {
    // Implementation for finding differences
    return [];
  }

  private calculateComparisonMetrics(baselineEntities: EntityNode[], comparisonEntities: EntityNode[]): ComparativeAnalysis['metrics'] {
    // Implementation for comparison metrics
    return {
      complexityChange: 0,
      costChange: 0,
      riskChange: 0,
      alignmentChange: 0,
    };
  }

  private identifyRisks(): RiskAssessment['risks'] {
    // Implementation for risk identification
    return this.entities.filter(e => e.metadata.criticality === 'CRITICAL').map(entity => ({
      id: entity.id,
      name: `Risk: ${entity.name}`,
      description: `Critical entity ${entity.name} may pose risks`,
      probability: 0.3,
      impact: 0.8,
      severity: 'HIGH' as const,
      affectedEntities: [entity.id],
      mitigation: [`Implement monitoring for ${entity.name}`],
      owner: entity.metadata.owner || 'Unknown',
      status: 'OPEN' as const,
    }));
  }

  private buildRiskMatrix(): RiskAssessment['riskMatrix'] {
    // Implementation for risk matrix
    return {};
  }

  private identifyTopRisks(risks: RiskAssessment['risks']): string[] {
    // Implementation for top risks identification
    return risks.filter(r => r.severity === 'CRITICAL').map(r => r.id);
  }

  private calculateRiskTrends(): RiskAssessment['riskTrends'] {
    // Implementation for risk trends
    return [
      {
        date: new Date(),
        totalRisks: this.entities.filter(e => e.metadata.criticality === 'CRITICAL').length,
        criticalRisks: this.entities.filter(e => e.metadata.criticality === 'CRITICAL').length,
        mitigatedRisks: 0,
      },
    ];
  }
}

export default AnalyticsService; 