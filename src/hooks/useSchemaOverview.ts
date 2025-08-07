import { useState, useCallback, useMemo } from 'react';
import { DatabaseEntityData } from '@/utils/databaseEntityConverter';

export interface SchemaFilter {
  searchTerm: string;
  entityType: string;
  schema: string;
  visibility: 'all' | 'visible' | 'hidden';
}

export interface SchemaViewport {
  x: number;
  y: number;
  width: number;
  height: number;
  zoom: number;
}

export interface SchemaComparison {
  mode: 'single' | 'compare';
  baselineSchema?: string;
  comparisonSchema?: string;
  differences?: SchemaDifference[];
}

export interface SchemaDifference {
  type: 'added' | 'removed' | 'modified';
  entityId: string;
  entityName: string;
  details: string;
}

export const useSchemaOverview = (entities: DatabaseEntityData[]) => {
  const [selectedSchema, setSelectedSchema] = useState<string | undefined>();
  const [selectedEntity, setSelectedEntity] = useState<string | undefined>();
  const [filter, setFilter] = useState<SchemaFilter>({
    searchTerm: '',
    entityType: 'all',
    schema: 'all',
    visibility: 'all',
  });
  const [viewport, setViewport] = useState<SchemaViewport>({
    x: 0,
    y: 0,
    width: 1000,
    height: 800,
    zoom: 1,
  });
  const [comparison, setComparison] = useState<SchemaComparison>({
    mode: 'single',
  });
  const [visibleSchemas, setVisibleSchemas] = useState<Set<string>>(new Set());
  const [expandedSchemas, setExpandedSchemas] = useState<Set<string>>(new Set());

  // Group entities by schema
  const schemaGroups = useMemo(() => {
    const groups = new Map<string, DatabaseEntityData[]>();
    
    entities.forEach(entity => {
      const schemaName = entity.schema || 'default';
      if (!groups.has(schemaName)) {
        groups.set(schemaName, []);
      }
      groups.get(schemaName)!.push(entity);
    });
    
    return groups;
  }, [entities]);

  // Get available schemas
  const availableSchemas = useMemo(() => {
    return Array.from(schemaGroups.keys());
  }, [schemaGroups]);

  // Get available entity types
  const availableEntityTypes = useMemo(() => {
    const types = new Set<string>();
    entities.forEach(entity => {
      types.add(entity.entityType);
    });
    return Array.from(types);
  }, [entities]);

  // Filter entities based on current filter
  const filteredEntities = useMemo(() => {
    return entities.filter(entity => {
      // Search filter
      if (filter.searchTerm) {
        const searchLower = filter.searchTerm.toLowerCase();
        const matchesSearch = 
          entity.name.toLowerCase().includes(searchLower) ||
          (entity.schema || 'default').toLowerCase().includes(searchLower) ||
          entity.description?.toLowerCase().includes(searchLower);
        if (!matchesSearch) return false;
      }
      
      // Entity type filter
      if (filter.entityType !== 'all' && entity.entityType !== filter.entityType) {
        return false;
      }
      
      // Schema filter
      if (filter.schema !== 'all' && (entity.schema || 'default') !== filter.schema) {
        return false;
      }
      
      // Visibility filter
      if (filter.visibility !== 'all') {
        const schemaName = entity.schema || 'default';
        const isVisible = visibleSchemas.has(schemaName);
        if (filter.visibility === 'visible' && !isVisible) return false;
        if (filter.visibility === 'hidden' && isVisible) return false;
      }
      
      return true;
    });
  }, [entities, filter, visibleSchemas]);

  // Calculate schema statistics
  const schemaStatistics = useMemo(() => {
    const stats = {
      totalEntities: entities.length,
      totalSchemas: availableSchemas.length,
      entityTypes: {} as Record<string, number>,
      schemaCounts: {} as Record<string, number>,
    };
    
    entities.forEach(entity => {
      // Count by entity type
      stats.entityTypes[entity.entityType] = (stats.entityTypes[entity.entityType] || 0) + 1;
      
      // Count by schema
      const schemaName = entity.schema || 'default';
      stats.schemaCounts[schemaName] = (stats.schemaCounts[schemaName] || 0) + 1;
    });
    
    return stats;
  }, [entities, availableSchemas]);

  // Handle schema selection
  const handleSchemaSelect = useCallback((schemaId: string) => {
    setSelectedSchema(schemaId);
    setSelectedEntity(undefined);
  }, []);

  // Handle entity selection
  const handleEntitySelect = useCallback((entityId: string) => {
    setSelectedEntity(entityId);
    setSelectedSchema(undefined);
  }, []);

  // Handle schema visibility toggle
  const handleSchemaToggle = useCallback((schemaId: string, visible: boolean) => {
    setVisibleSchemas(prev => {
      const newSet = new Set(prev);
      if (visible) {
        newSet.add(schemaId);
      } else {
        newSet.delete(schemaId);
      }
      return newSet;
    });
  }, []);

  // Handle schema expansion toggle
  const handleSchemaExpand = useCallback((schemaId: string) => {
    setExpandedSchemas(prev => {
      const newSet = new Set(prev);
      if (newSet.has(schemaId)) {
        newSet.delete(schemaId);
      } else {
        newSet.add(schemaId);
      }
      return newSet;
    });
  }, []);

  // Handle filter changes
  const handleFilterChange = useCallback((newFilter: Partial<SchemaFilter>) => {
    setFilter(prev => ({ ...prev, ...newFilter }));
  }, []);

  // Handle viewport changes
  const handleViewportChange = useCallback((newViewport: Partial<SchemaViewport>) => {
    setViewport(prev => ({ ...prev, ...newViewport }));
  }, []);

  // Handle comparison mode
  const handleComparisonMode = useCallback((mode: 'single' | 'compare') => {
    setComparison(prev => ({ ...prev, mode }));
  }, []);

  // Export schema data
  const exportSchema = useCallback((schemaId: string) => {
    const schemaEntities = entities.filter(entity => 
      (entity.schema || 'default') === schemaId
    );
    
    const exportData = {
      schema: schemaId,
      entities: schemaEntities,
      exportDate: new Date().toISOString(),
      statistics: {
        totalEntities: schemaEntities.length,
        entityTypes: schemaEntities.reduce((acc, entity) => {
          acc[entity.entityType] = (acc[entity.entityType] || 0) + 1;
          return acc;
        }, {} as Record<string, number>),
      },
    };
    
    const blob = new Blob([JSON.stringify(exportData, null, 2)], {
      type: 'application/json',
    });
    
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `schema-${schemaId}-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [entities]);

  // Compare schemas
  const compareSchemas = useCallback((schema1: string, schema2: string) => {
    const entities1 = entities.filter(entity => (entity.schema || 'default') === schema1);
    const entities2 = entities.filter(entity => (entity.schema || 'default') === schema2);
    
    const differences: SchemaDifference[] = [];
    
    // Find added entities
    entities2.forEach(entity2 => {
      const exists = entities1.some(entity1 => entity1.id === entity2.id);
      if (!exists) {
        differences.push({
          type: 'added',
          entityId: entity2.id,
          entityName: entity2.name,
          details: `Entity added in ${schema2}`,
        });
      }
    });
    
    // Find removed entities
    entities1.forEach(entity1 => {
      const exists = entities2.some(entity2 => entity2.id === entity1.id);
      if (!exists) {
        differences.push({
          type: 'removed',
          entityId: entity1.id,
          entityName: entity1.name,
          details: `Entity removed from ${schema1}`,
        });
      }
    });
    
    // Find modified entities
    entities1.forEach(entity1 => {
      const entity2 = entities2.find(e => e.id === entity1.id);
      if (entity2 && JSON.stringify(entity1) !== JSON.stringify(entity2)) {
        differences.push({
          type: 'modified',
          entityId: entity1.id,
          entityName: entity1.name,
          details: `Entity modified between schemas`,
        });
      }
    });
    
    setComparison(prev => ({
      ...prev,
      baselineSchema: schema1,
      comparisonSchema: schema2,
      differences,
    }));
  }, [entities]);

  // Reset all filters
  const resetFilters = useCallback(() => {
    setFilter({
      searchTerm: '',
      entityType: 'all',
      schema: 'all',
      visibility: 'all',
    });
    setVisibleSchemas(new Set());
    setExpandedSchemas(new Set());
  }, []);

  // Get entities for selected schema
  const selectedSchemaEntities = useMemo(() => {
    if (!selectedSchema) return [];
    return entities.filter(entity => (entity.schema || 'default') === selectedSchema);
  }, [entities, selectedSchema]);

  // Get selected entity data
  const selectedEntityData = useMemo(() => {
    if (!selectedEntity) return null;
    return entities.find(entity => entity.id === selectedEntity);
  }, [entities, selectedEntity]);

  return {
    // State
    selectedSchema,
    selectedEntity,
    filter,
    viewport,
    comparison,
    visibleSchemas,
    expandedSchemas,
    
    // Computed data
    schemaGroups,
    availableSchemas,
    availableEntityTypes,
    filteredEntities,
    schemaStatistics,
    selectedSchemaEntities,
    selectedEntityData,
    
    // Actions
    handleSchemaSelect,
    handleEntitySelect,
    handleSchemaToggle,
    handleSchemaExpand,
    handleFilterChange,
    handleViewportChange,
    handleComparisonMode,
    exportSchema,
    compareSchemas,
    resetFilters,
  };
}; 