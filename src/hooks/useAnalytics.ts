import { useState, useEffect, useCallback } from 'react';
import { EntityNode } from '@/types';
import AnalyticsService, { 
  HealthScore, 
  DependencyAnalysis, 
  ChangeImpact, 
  ComplianceStatus, 
  ResourceAllocation, 
  TimelineView as TimelineViewType, 
  ComparativeAnalysis, 
  RiskAssessment 
} from '@/services/analyticsService';

interface AnalyticsState {
  healthScore: HealthScore | null;
  dependencyAnalysis: DependencyAnalysis | null;
  complianceData: Record<string, ComplianceStatus> | null;
  resourceAllocation: ResourceAllocation | null;
  timelineView: TimelineViewType | null;
  riskAssessment: RiskAssessment | null;
  isLoading: boolean;
  error: string | null;
}

interface UseAnalyticsReturn extends AnalyticsState {
  calculateHealthScore: () => Promise<void>;
  analyzeDependencies: () => Promise<void>;
  assessChangeImpact: (changedEntities: string[]) => Promise<ChangeImpact>;
  trackCompliance: () => Promise<void>;
  analyzeResourceAllocation: () => Promise<void>;
  generateTimelineView: () => Promise<void>;
  assessRisks: () => Promise<void>;
  compareArchitectures: (baselineEntities: EntityNode[], comparisonEntities: EntityNode[]) => Promise<ComparativeAnalysis>;
  refreshAllAnalytics: () => Promise<void>;
}

export const useAnalytics = (entities: EntityNode[], relationships: any[] = []): UseAnalyticsReturn => {
  const [state, setState] = useState<AnalyticsState>({
    healthScore: null,
    dependencyAnalysis: null,
    complianceData: null,
    resourceAllocation: null,
    timelineView: null,
    riskAssessment: null,
    isLoading: false,
    error: null,
  });

  const [analyticsService] = useState(() => new AnalyticsService(entities, relationships));

  // Update analytics service when entities change
  useEffect(() => {
    analyticsService['entities'] = entities;
    analyticsService['relationships'] = relationships;
  }, [entities, relationships, analyticsService]);

  const setLoading = useCallback((loading: boolean) => {
    setState(prev => ({ ...prev, isLoading: loading }));
  }, []);

  const setError = useCallback((error: string | null) => {
    setState(prev => ({ ...prev, error }));
  }, []);

  const calculateHealthScore = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const healthScore = analyticsService.calculateHealthScore();
      setState(prev => ({ ...prev, healthScore }));
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Failed to calculate health score');
    } finally {
      setLoading(false);
    }
  }, [analyticsService, setLoading, setError]);

  const analyzeDependencies = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const dependencyAnalysis = analyticsService.analyzeDependencies();
      setState(prev => ({ ...prev, dependencyAnalysis }));
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Failed to analyze dependencies');
    } finally {
      setLoading(false);
    }
  }, [analyticsService, setLoading, setError]);

  const assessChangeImpact = useCallback(async (changedEntities: string[]): Promise<ChangeImpact> => {
    try {
      setLoading(true);
      setError(null);
      const changeImpact = analyticsService.assessChangeImpact(changedEntities);
      return changeImpact;
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Failed to assess change impact');
      throw error;
    } finally {
      setLoading(false);
    }
  }, [analyticsService, setLoading, setError]);

  const trackCompliance = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const complianceData = analyticsService.trackCompliance();
      setState(prev => ({ ...prev, complianceData }));
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Failed to track compliance');
    } finally {
      setLoading(false);
    }
  }, [analyticsService, setLoading, setError]);

  const analyzeResourceAllocation = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const resourceAllocation = analyticsService.analyzeResourceAllocation();
      setState(prev => ({ ...prev, resourceAllocation }));
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Failed to analyze resource allocation');
    } finally {
      setLoading(false);
    }
  }, [analyticsService, setLoading, setError]);

  const generateTimelineView = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const timelineView = analyticsService.generateTimelineView();
      setState(prev => ({ ...prev, timelineView }));
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Failed to generate timeline view');
    } finally {
      setLoading(false);
    }
  }, [analyticsService, setLoading, setError]);

  const assessRisks = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const riskAssessment = analyticsService.assessRisks();
      setState(prev => ({ ...prev, riskAssessment }));
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Failed to assess risks');
    } finally {
      setLoading(false);
    }
  }, [analyticsService, setLoading, setError]);

  const compareArchitectures = useCallback(async (
    baselineEntities: EntityNode[], 
    comparisonEntities: EntityNode[]
  ): Promise<ComparativeAnalysis> => {
    try {
      setLoading(true);
      setError(null);
      const comparativeAnalysis = analyticsService.compareArchitectures(baselineEntities, comparisonEntities);
      return comparativeAnalysis;
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Failed to compare architectures');
      throw error;
    } finally {
      setLoading(false);
    }
  }, [analyticsService, setLoading, setError]);

  const refreshAllAnalytics = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Run all analytics calculations in parallel
      const [
        healthScore,
        dependencyAnalysis,
        complianceData,
        resourceAllocation,
        timelineView,
        riskAssessment
      ] = await Promise.all([
        Promise.resolve(analyticsService.calculateHealthScore()),
        Promise.resolve(analyticsService.analyzeDependencies()),
        Promise.resolve(analyticsService.trackCompliance()),
        Promise.resolve(analyticsService.analyzeResourceAllocation()),
        Promise.resolve(analyticsService.generateTimelineView()),
        Promise.resolve(analyticsService.assessRisks()),
      ]);

      setState(prev => ({
        ...prev,
        healthScore,
        dependencyAnalysis,
        complianceData,
        resourceAllocation,
        timelineView,
        riskAssessment,
      }));
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Failed to refresh analytics');
    } finally {
      setLoading(false);
    }
  }, [analyticsService, setLoading, setError]);

  // Auto-refresh analytics when entities change
  useEffect(() => {
    if (entities.length > 0) {
      refreshAllAnalytics();
    }
  }, [entities, refreshAllAnalytics]);

  return {
    ...state,
    calculateHealthScore,
    analyzeDependencies,
    assessChangeImpact,
    trackCompliance,
    analyzeResourceAllocation,
    generateTimelineView,
    assessRisks,
    compareArchitectures,
    refreshAllAnalytics,
  };
};

export default useAnalytics; 