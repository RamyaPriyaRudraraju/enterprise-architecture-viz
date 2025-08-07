import { useState, useCallback, useEffect, useMemo } from 'react';
import { EntityNode, DomainType, LayerType } from '@/types';
import {
  DomainClassifier,
  domainClassifier,
  domainClassifierUtils,
  DomainClassification,
  DomainDefinition,
  CrossDomainAnalysis,
  DomainHealth,
  DomainCoverage,
  ClassificationRule,
  ClassificationConfig,
  ClassificationProgress
} from '@/services';

interface UseDomainClassifierReturn {
  // State
  classifications: DomainClassification[];
  isClassifying: boolean;
  classificationProgress: ClassificationProgress | null;
  error: string | null;
  domainHealth: Map<DomainType, DomainHealth> | null;
  domainCoverage: DomainCoverage | null;
  crossDomainAnalysis: CrossDomainAnalysis[];
  
  // Classification methods
  classifyEntities: (entities: EntityNode[], config?: Partial<ClassificationConfig>) => Promise<void>;
  reclassifyEntities: (entityIds: string[]) => Promise<void>;
  setManualClassification: (entityId: string, domain: DomainType, reason?: string) => void;
  removeManualClassification: (entityId: string) => void;
  clearClassifications: () => void;
  
  // Domain definition methods
  getDomainDefinition: (domain: DomainType) => DomainDefinition | undefined;
  addCustomDomain: (definition: DomainDefinition) => void;
  getDomainStyling: (domain: DomainType) => DomainDefinition['styling'] | null;
  getDomainIcon: (domain: DomainType) => DomainDefinition['iconConfig'] | null;
  getDomainColor: (domain: DomainType) => string;
  
  // Rule management methods
  addClassificationRule: (rule: Omit<ClassificationRule, 'id' | 'createdAt' | 'lastModified'>) => string;
  removeClassificationRule: (ruleId: string) => boolean;
  getClassificationRules: () => ClassificationRule[];
  
  // Analysis methods
  calculateDomainHealth: (entities: EntityNode[]) => void;
  calculateDomainCoverage: (entities: EntityNode[]) => void;
  analyzeCrossDomainRelationships: () => void;
  
  // Utility methods
  getEntitiesByDomain: (domain: DomainType, entities: EntityNode[]) => EntityNode[];
  getDomainDistribution: (entities: EntityNode[]) => Record<DomainType, number>;
  getClassificationsByConfidence: (minConfidence: number) => DomainClassification[];
  getUnclassifiedEntities: (entities: EntityNode[]) => EntityNode[];
  
  // Bulk operations
  bulkClassify: (entityIds: string[], domain: DomainType, reason?: string) => void;
  bulkReclassify: (entityIds: string[]) => Promise<void>;
  exportClassifications: () => any;
  importClassifications: (data: any) => void;
  
  // Validation and quality
  validateClassifications: () => string[];
  getClassificationQuality: () => {
    averageConfidence: number;
    highConfidenceCount: number;
    lowConfidenceCount: number;
    manualOverrideCount: number;
  };
}

export const useDomainClassifier = (): UseDomainClassifierReturn => {
  const [classifications, setClassifications] = useState<DomainClassification[]>([]);
  const [isClassifying, setIsClassifying] = useState(false);
  const [classificationProgress, setClassificationProgress] = useState<ClassificationProgress | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [domainHealth, setDomainHealth] = useState<Map<DomainType, DomainHealth> | null>(null);
  const [domainCoverage, setDomainCoverage] = useState<DomainCoverage | null>(null);
  const [crossDomainAnalysis, setCrossDomainAnalysis] = useState<CrossDomainAnalysis[]>([]);
  const [classifier, setClassifier] = useState<DomainClassifier | null>(null);

  // Initialize domain classifier
  useEffect(() => {
    const defaultClassifier = new DomainClassifier({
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
    });
    setClassifier(defaultClassifier);
  }, []);

  // Classify entities
  const classifyEntities = useCallback(async (
    entities: EntityNode[], 
    config?: Partial<ClassificationConfig>
  ) => {
    if (!classifier) {
      setError('Domain classifier not initialized');
      return;
    }

    setIsClassifying(true);
    setError(null);
    setClassificationProgress(null);

    try {
      // Create new classifier instance with custom config if provided
      const activeClassifier = config 
        ? new DomainClassifier(config)
        : classifier;

      // Set up progress tracking
      activeClassifier.setProgressCallback((progress: ClassificationProgress) => {
        setClassificationProgress(progress);
      });

      // Classify entities
      const result = await activeClassifier.classifyEntities(entities);
      
      setClassifications(result);
      
      // Automatically calculate health and coverage
      const healthMap = activeClassifier.calculateDomainHealth(entities, result);
      const coverage = activeClassifier.calculateDomainCoverage(entities, result);
      
      setDomainHealth(healthMap);
      setDomainCoverage(coverage);

             console.log('Domain classification completed:', {
         totalClassifications: result.length,
         highConfidence: result.filter((c: DomainClassification) => c.confidence > 0.8).length,
         manualOverrides: result.filter((c: DomainClassification) => c.isManualOverride).length,
         domainCount: new Set(result.map((c: DomainClassification) => c.suggestedDomain)).size,
       });

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown classification error';
      setError(errorMessage);
      console.error('Domain classification failed:', err);
    } finally {
      setIsClassifying(false);
      setClassificationProgress(null);
    }
  }, [classifier]);

  // Reclassify specific entities
  const reclassifyEntities = useCallback(async (entityIds: string[]) => {
    if (!classifier) {
      setError('Domain classifier not initialized');
      return;
    }

    setIsClassifying(true);
    setError(null);

    try {
      // Filter entities to reclassify
      const entitiesToReclassify = entityIds.map(id => 
        classifications.find(c => c.entityId === id)
      ).filter(Boolean) as DomainClassification[];

      if (entitiesToReclassify.length === 0) {
        setError('No entities found to reclassify');
        return;
      }

      // Remove manual overrides for these entities
      entityIds.forEach(entityId => {
        classifier.removeManualClassification(entityId);
      });

      // This would require access to the original entities
      // For now, we'll update the classifications to show they need reclassification
      setClassifications(prev => 
        prev.map(classification => 
          entityIds.includes(classification.entityId)
            ? { ...classification, confidence: 0, reasons: ['Pending reclassification'] }
            : classification
        )
      );

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Reclassification failed';
      setError(errorMessage);
      console.error('Reclassification failed:', err);
    } finally {
      setIsClassifying(false);
    }
  }, [classifier, classifications]);

  // Set manual classification
  const setManualClassification = useCallback((entityId: string, domain: DomainType, reason: string = 'Manual override') => {
    if (!classifier) return;

    classifier.setManualClassification(entityId, domain, reason);
    
         // Update local state
     setClassifications((prev: DomainClassification[]) => 
       prev.map((classification: DomainClassification) => 
         classification.entityId === entityId
           ? {
               ...classification,
               suggestedDomain: domain,
               confidence: 1.0,
               reasons: [reason],
               isManualOverride: true,
               lastModified: new Date(),
               classifiedBy: 'manual' as const,
             }
           : classification
       )
     );
  }, [classifier]);

  // Remove manual classification
  const removeManualClassification = useCallback((entityId: string) => {
    if (!classifier) return;

    classifier.removeManualClassification(entityId);
    
    // Update local state - this would need to retrigger auto-classification
    setClassifications(prev => 
      prev.map(classification => 
        classification.entityId === entityId
          ? {
              ...classification,
              isManualOverride: false,
              confidence: 0,
              reasons: ['Manual override removed - needs reclassification'],
              lastModified: new Date(),
            }
          : classification
      )
    );
  }, [classifier]);

  // Clear all classifications
  const clearClassifications = useCallback(() => {
    setClassifications([]);
    setDomainHealth(null);
    setDomainCoverage(null);
    setCrossDomainAnalysis([]);
    setError(null);
  }, []);

  // Get domain definition
  const getDomainDefinition = useCallback((domain: DomainType): DomainDefinition | undefined => {
    if (!classifier) return undefined;
    return classifier.getDomainDefinition(domain);
  }, [classifier]);

  // Add custom domain
  const addCustomDomain = useCallback((definition: DomainDefinition) => {
    if (!classifier) return;
    classifier.addCustomDomain(definition);
  }, [classifier]);

  // Get domain styling
  const getDomainStyling = useCallback((domain: DomainType): DomainDefinition['styling'] | null => {
    if (!classifier) return null;
    return classifier.getDomainStyling(domain);
  }, [classifier]);

  // Get domain icon
  const getDomainIcon = useCallback((domain: DomainType): DomainDefinition['iconConfig'] | null => {
    if (!classifier) return null;
    return classifier.getDomainIcon(domain);
  }, [classifier]);

  // Get domain color
  const getDomainColor = useCallback((domain: DomainType): string => {
    if (!classifier) return '#6b7280';
    return domainClassifierUtils.getDomainColor(domain, classifier);
  }, [classifier]);

  // Add classification rule
  const addClassificationRule = useCallback((rule: Omit<ClassificationRule, 'id' | 'createdAt' | 'lastModified'>): string => {
    if (!classifier) return '';
    return classifier.addClassificationRule(rule);
  }, [classifier]);

  // Remove classification rule
  const removeClassificationRule = useCallback((ruleId: string): boolean => {
    if (!classifier) return false;
    return classifier.removeClassificationRule(ruleId);
  }, [classifier]);

  // Get classification rules
  const getClassificationRules = useCallback((): ClassificationRule[] => {
    if (!classifier) return [];
    // This would need to be exposed from the classifier
    return [];
  }, [classifier]);

  // Calculate domain health
  const calculateDomainHealth = useCallback((entities: EntityNode[]) => {
    if (!classifier || classifications.length === 0) return;
    
    const healthMap = classifier.calculateDomainHealth(entities, classifications);
    setDomainHealth(healthMap);
  }, [classifier, classifications]);

  // Calculate domain coverage
  const calculateDomainCoverage = useCallback((entities: EntityNode[]) => {
    if (!classifier || classifications.length === 0) return;
    
    const coverage = classifier.calculateDomainCoverage(entities, classifications);
    setDomainCoverage(coverage);
  }, [classifier, classifications]);

  // Analyze cross-domain relationships
  const analyzeCrossDomainRelationships = useCallback(() => {
    // This would require relationship data to be available
    // For now, create placeholder analysis
    const analysis: CrossDomainAnalysis[] = [];
    setCrossDomainAnalysis(analysis);
  }, []);

  // Get entities by domain
  const getEntitiesByDomain = useCallback((domain: DomainType, entities: EntityNode[]): EntityNode[] => {
    const domainEntityIds = classifications
      .filter(c => c.suggestedDomain === domain)
      .map(c => c.entityId);
    
    return entities.filter(entity => domainEntityIds.includes(entity.id));
  }, [classifications]);

  // Get domain distribution
  const getDomainDistribution = useCallback((entities: EntityNode[]): Record<DomainType, number> => {
    const distribution: Record<DomainType, number> = {} as Record<DomainType, number>;
    
    // Initialize all domains
    Object.values(DomainType).forEach(domain => {
      distribution[domain] = 0;
    });

         // Count classifications by domain
     classifications.forEach((classification: DomainClassification) => {
       const entityExists = entities.some(e => e.id === classification.entityId);
       if (entityExists) {
         distribution[classification.suggestedDomain]++;
       }
     });

    return distribution;
  }, [classifications]);

  // Get classifications by confidence
  const getClassificationsByConfidence = useCallback((minConfidence: number): DomainClassification[] => {
    return classifications.filter(c => c.confidence >= minConfidence);
  }, [classifications]);

  // Get unclassified entities
  const getUnclassifiedEntities = useCallback((entities: EntityNode[]): EntityNode[] => {
    const classifiedEntityIds = new Set(classifications.map(c => c.entityId));
    return entities.filter(entity => !classifiedEntityIds.has(entity.id));
  }, [classifications]);

  // Bulk classify
  const bulkClassify = useCallback((entityIds: string[], domain: DomainType, reason: string = 'Bulk classification') => {
    entityIds.forEach(entityId => {
      setManualClassification(entityId, domain, reason);
    });
  }, [setManualClassification]);

  // Bulk reclassify
  const bulkReclassify = useCallback(async (entityIds: string[]) => {
    await reclassifyEntities(entityIds);
  }, [reclassifyEntities]);

  // Export classifications
  const exportClassifications = useCallback(() => {
    return {
      classifications,
      domainHealth: domainHealth ? Array.from(domainHealth.entries()) : [],
      domainCoverage,
      crossDomainAnalysis,
      exportDate: new Date().toISOString(),
      totalClassifications: classifications.length,
      manualOverrides: classifications.filter(c => c.isManualOverride).length,
      averageConfidence: classifications.reduce((sum, c) => sum + c.confidence, 0) / classifications.length,
    };
  }, [classifications, domainHealth, domainCoverage, crossDomainAnalysis]);

  // Import classifications
  const importClassifications = useCallback((data: any) => {
    try {
      if (data.classifications && Array.isArray(data.classifications)) {
        setClassifications(data.classifications);
      }
      if (data.domainHealth && Array.isArray(data.domainHealth)) {
        setDomainHealth(new Map(data.domainHealth));
      }
      if (data.domainCoverage) {
        setDomainCoverage(data.domainCoverage);
      }
      if (data.crossDomainAnalysis && Array.isArray(data.crossDomainAnalysis)) {
        setCrossDomainAnalysis(data.crossDomainAnalysis);
      }
    } catch (err) {
      setError('Failed to import classifications: Invalid data format');
    }
  }, []);

  // Validate classifications
  const validateClassifications = useCallback((): string[] => {
    const errors: string[] = [];

    // Check for duplicate entity IDs
    const entityIds = classifications.map(c => c.entityId);
    const uniqueEntityIds = new Set(entityIds);
    if (entityIds.length !== uniqueEntityIds.size) {
      errors.push('Duplicate entity classifications found');
    }

    // Check for invalid confidence scores
    const invalidConfidence = classifications.filter(c => c.confidence < 0 || c.confidence > 1);
    if (invalidConfidence.length > 0) {
      errors.push(`${invalidConfidence.length} classifications have invalid confidence scores`);
    }

    // Check for missing required fields
    const missingFields = classifications.filter(c => !c.entityId || !c.suggestedDomain);
    if (missingFields.length > 0) {
      errors.push(`${missingFields.length} classifications have missing required fields`);
    }

    return errors;
  }, [classifications]);

  // Get classification quality metrics
  const getClassificationQuality = useCallback(() => {
    if (classifications.length === 0) {
      return {
        averageConfidence: 0,
        highConfidenceCount: 0,
        lowConfidenceCount: 0,
        manualOverrideCount: 0,
      };
    }

    const averageConfidence = classifications.reduce((sum, c) => sum + c.confidence, 0) / classifications.length;
    const highConfidenceCount = classifications.filter(c => c.confidence >= 0.8).length;
    const lowConfidenceCount = classifications.filter(c => c.confidence < 0.5).length;
    const manualOverrideCount = classifications.filter(c => c.isManualOverride).length;

    return {
      averageConfidence,
      highConfidenceCount,
      lowConfidenceCount,
      manualOverrideCount,
    };
  }, [classifications]);

  // Memoized computed values
  const computedValues = useMemo(() => ({
    totalClassifications: classifications.length,
    domainsInUse: new Set(classifications.map(c => c.suggestedDomain)).size,
    averageConfidence: classifications.length > 0 
      ? classifications.reduce((sum, c) => sum + c.confidence, 0) / classifications.length 
      : 0,
    classificationsByDomain: classifications.reduce((acc, c) => {
      acc[c.suggestedDomain] = (acc[c.suggestedDomain] || 0) + 1;
      return acc;
    }, {} as Record<DomainType, number>),
  }), [classifications]);

  return {
    // State
    classifications,
    isClassifying,
    classificationProgress,
    error,
    domainHealth,
    domainCoverage,
    crossDomainAnalysis,
    
    // Classification methods
    classifyEntities,
    reclassifyEntities,
    setManualClassification,
    removeManualClassification,
    clearClassifications,
    
    // Domain definition methods
    getDomainDefinition,
    addCustomDomain,
    getDomainStyling,
    getDomainIcon,
    getDomainColor,
    
    // Rule management methods
    addClassificationRule,
    removeClassificationRule,
    getClassificationRules,
    
    // Analysis methods
    calculateDomainHealth,
    calculateDomainCoverage,
    analyzeCrossDomainRelationships,
    
    // Utility methods
    getEntitiesByDomain,
    getDomainDistribution,
    getClassificationsByConfidence,
    getUnclassifiedEntities,
    
    // Bulk operations
    bulkClassify,
    bulkReclassify,
    exportClassifications,
    importClassifications,
    
    // Validation and quality
    validateClassifications,
    getClassificationQuality,
  };
}; 

export default useDomainClassifier; 