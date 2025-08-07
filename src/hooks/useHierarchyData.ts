import { useState, useCallback } from 'react';
import { HierarchyData, EntityNode, LayerType, DomainType, HierarchyStatistics, EntityStatus } from '@/types';
import { useDataContext } from '@/context/DataContext';

export const useHierarchyData = () => {
  const { state, dispatch } = useDataContext();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadHierarchy = useCallback(async (entities: EntityNode[]) => {
    setLoading(true);
    setError(null);
    try {
      // Simulate async hierarchy building (replace with real service)
      const hierarchy: HierarchyData = {
        rootNodes: entities.filter(e => !e.parentId),
        allNodes: new Map(entities.map(e => [e.id, e])),
        relationships: [],
        layers: {
          [LayerType.STRATEGIC]: [],
          [LayerType.TACTICAL]: [],
          [LayerType.OPERATIONAL]: [],
          [LayerType.CROSS_CUTTING]: [],
        },
        domains: Object.fromEntries(Object.values(DomainType).map(domain => [domain, { entities: [], subdomains: [] }])) as any,
        maxDepth: 0,
        statistics: {
          totalEntities: 0,
          entitiesByLayer: {
            [LayerType.STRATEGIC]: 0,
            [LayerType.TACTICAL]: 0,
            [LayerType.OPERATIONAL]: 0,
            [LayerType.CROSS_CUTTING]: 0,
          },
          entitiesByDomain: Object.fromEntries(Object.values(DomainType).map(domain => [domain, 0])) as any,
          entitiesByStatus: {
            ACTIVE: 0,
            INACTIVE: 0,
            PLANNED: 0,
            DEPRECATED: 0,
            RETIRED: 0,
            UNDER_REVIEW: 0,
            MAINTENANCE: 0,
          },
          totalRelationships: 0,
          avgChildrenPerNode: 0,
          maxDepthInDomain: Object.fromEntries(Object.values(DomainType).map(domain => [domain, 0])) as any,
        },
      };
      dispatch({ type: 'SET_HIERARCHY', payload: hierarchy });
    } catch (err) {
      setError('Failed to load hierarchy');
    } finally {
      setLoading(false);
    }
  }, [dispatch]);

  const clearHierarchy = useCallback(() => {
    dispatch({ type: 'SET_HIERARCHY', payload: null as any });
  }, [dispatch]);

  return {
    hierarchy: state.hierarchy,
    loading,
    error,
    loadHierarchy,
    clearHierarchy,
  };
};

export default useHierarchyData; 