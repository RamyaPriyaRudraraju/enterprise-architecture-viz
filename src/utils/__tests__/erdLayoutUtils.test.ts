import { describe, it, expect, vi, beforeEach } from 'vitest';
import { 
  ERDLayoutEngine, 
  LayoutConfig, 
  LAYOUT_PRESETS,
  calculateZoomToFit,
  createVirtualizedLayout,
  DEFAULT_LAYOUT_CONFIG 
} from '../erdLayoutUtils';
import { EntityNode } from '@/types';
import { DatabaseRelationshipData } from '@/components/ERDRelationshipConnector';

// Mock D3.js
vi.mock('d3', () => ({
  forceSimulation: vi.fn(() => ({
    force: vi.fn(() => ({
      id: vi.fn(() => ({})),
      strength: vi.fn(() => ({})),
      distance: vi.fn(() => ({})),
      radius: vi.fn(() => ({})),
    })),
    alpha: vi.fn(() => ({})),
    alphaDecay: vi.fn(() => ({})),
    velocityDecay: vi.fn(() => ({})),
    stop: vi.fn(),
  })),
  forceLink: vi.fn(() => ({
    id: vi.fn(() => ({})),
  })),
  forceManyBody: vi.fn(() => ({
    strength: vi.fn(() => ({})),
  })),
  forceCenter: vi.fn(() => ({})),
  forceCollide: vi.fn(() => ({
    radius: vi.fn(() => ({})),
  })),
}));

// Test data generators
const createMockEntity = (overrides: Partial<EntityNode> = {}): EntityNode => ({
  id: 'entity-1',
  name: 'Users',
  domain: 'USER_MANAGEMENT',
  layer: 'STRATEGIC',
  position: { x: 100, y: 100 },
  metadata: {
    properties: {
      fields: [
        { name: 'id', type: 'BIGINT', isPrimaryKey: true },
        { name: 'email', type: 'VARCHAR(255)', isUnique: true },
        { name: 'name', type: 'VARCHAR(255)' },
      ],
      fkIntegrations: [
        { sourceField: 'user_id', targetEntity: 'Orders' },
      ],
    },
  },
  ...overrides,
});

const createMockRelationship = (overrides: Partial<DatabaseRelationshipData> = {}): DatabaseRelationshipData => ({
  id: 'rel-1',
  sourceId: 'entity-1',
  targetId: 'entity-2',
  sourcePosition: { x: 100, y: 100 },
  targetPosition: { x: 300, y: 100 },
  relationshipType: 'ONE_TO_MANY',
  sourceEnd: {
    cardinality: '1',
    isOptional: false,
    isIdentifying: true,
    participation: 'TOTAL',
  },
  targetEnd: {
    cardinality: 'M',
    isOptional: false,
    isIdentifying: true,
    participation: 'TOTAL',
  },
  label: 'has_many',
  foreignKey: 'user_id',
  cascadeOptions: {
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  },
  isIdentifying: true,
  isWeakRelationship: false,
  isSelfReferencing: false,
  constraintName: 'fk_users_orders',
  description: 'User can have many orders',
  ...overrides,
});

describe('ERDLayoutEngine', () => {
  let layoutEngine: ERDLayoutEngine;
  let mockEntities: EntityNode[];
  let mockRelationships: DatabaseRelationshipData[];

  beforeEach(() => {
    mockEntities = [
      createMockEntity({ id: 'entity-1', name: 'Users' }),
      createMockEntity({ id: 'entity-2', name: 'Orders' }),
      createMockEntity({ id: 'entity-3', name: 'Products' }),
    ];
    
    mockRelationships = [
      createMockRelationship({
        id: 'rel-1',
        sourceId: 'entity-1',
        targetId: 'entity-2',
      }),
      createMockRelationship({
        id: 'rel-2',
        sourceId: 'entity-2',
        targetId: 'entity-3',
      }),
    ];
    
    layoutEngine = new ERDLayoutEngine(mockEntities, mockRelationships);
  });

  describe('Constructor', () => {
    it('creates layout engine with default config', () => {
      expect(layoutEngine).toBeInstanceOf(ERDLayoutEngine);
    });

    it('creates layout engine with custom config', () => {
      const customConfig: LayoutConfig = {
        ...DEFAULT_LAYOUT_CONFIG,
        mode: 'CIRCULAR',
        width: 3000,
        height: 2000,
      };
      
      const engine = new ERDLayoutEngine(mockEntities, mockRelationships, customConfig);
      expect(engine).toBeInstanceOf(ERDLayoutEngine);
    });
  });

  describe('Layout Generation', () => {
    it('generates dependency layout', () => {
      const result = layoutEngine.generateLayout();
      
      expect(result).toHaveProperty('entities');
      expect(result).toHaveProperty('relationships');
      expect(result).toHaveProperty('bounds');
      expect(result).toHaveProperty('animationData');
      expect(result.entities).toHaveLength(mockEntities.length);
      expect(result.relationships).toHaveLength(mockRelationships.length);
    });

    it('generates schema layout', () => {
      const engine = new ERDLayoutEngine(mockEntities, mockRelationships, LAYOUT_PRESETS.SCHEMA);
      const result = engine.generateLayout();
      
      expect(result.entities).toHaveLength(mockEntities.length);
      expect(result.relationships).toHaveLength(mockRelationships.length);
    });

    it('generates domain layout', () => {
      const engine = new ERDLayoutEngine(mockEntities, mockRelationships, LAYOUT_PRESETS.DOMAIN);
      const result = engine.generateLayout();
      
      expect(result.entities).toHaveLength(mockEntities.length);
      expect(result.relationships).toHaveLength(mockRelationships.length);
    });

    it('generates circular layout', () => {
      const engine = new ERDLayoutEngine(mockEntities, mockRelationships, LAYOUT_PRESETS.CIRCULAR);
      const result = engine.generateLayout();
      
      expect(result.entities).toHaveLength(mockEntities.length);
      expect(result.relationships).toHaveLength(mockRelationships.length);
    });

    it('generates hierarchical layout', () => {
      const engine = new ERDLayoutEngine(mockEntities, mockRelationships, LAYOUT_PRESETS.HIERARCHICAL);
      const result = engine.generateLayout();
      
      expect(result.entities).toHaveLength(mockEntities.length);
      expect(result.relationships).toHaveLength(mockRelationships.length);
    });
  });

  describe('Configuration Management', () => {
    it('updates configuration', () => {
      const newConfig: Partial<LayoutConfig> = {
        mode: 'CIRCULAR',
        width: 2500,
        height: 1800,
      };
      
      layoutEngine.updateConfig(newConfig);
      const exportedConfig = layoutEngine.exportConfig();
      
      expect(exportedConfig.mode).toBe('CIRCULAR');
      expect(exportedConfig.width).toBe(2500);
      expect(exportedConfig.height).toBe(1800);
    });

    it('exports configuration', () => {
      const config = layoutEngine.exportConfig();
      
      expect(config).toHaveProperty('mode');
      expect(config).toHaveProperty('width');
      expect(config).toHaveProperty('height');
      expect(config).toHaveProperty('forceSimulationConfig');
      expect(config).toHaveProperty('groupingConfig');
    });

    it('imports configuration', () => {
      const newConfig: LayoutConfig = {
        ...DEFAULT_LAYOUT_CONFIG,
        mode: 'SCHEMA',
        width: 3000,
        height: 2000,
      };
      
      layoutEngine.importConfig(newConfig);
      const exportedConfig = layoutEngine.exportConfig();
      
      expect(exportedConfig.mode).toBe('SCHEMA');
      expect(exportedConfig.width).toBe(3000);
      expect(exportedConfig.height).toBe(2000);
    });
  });

  describe('Edge Cases', () => {
    it('handles empty entities array', () => {
      const engine = new ERDLayoutEngine([], []);
      const result = engine.generateLayout();
      
      expect(result.entities).toHaveLength(0);
      expect(result.relationships).toHaveLength(0);
      expect(result.bounds).toEqual({
        minX: 0,
        minY: 0,
        maxX: 0,
        maxY: 0,
        width: 0,
        height: 0,
      });
    });

    it('handles empty relationships array', () => {
      const engine = new ERDLayoutEngine(mockEntities, []);
      const result = engine.generateLayout();
      
      expect(result.entities).toHaveLength(mockEntities.length);
      expect(result.relationships).toHaveLength(0);
    });

    it('handles single entity', () => {
      const singleEntity = [createMockEntity()];
      const engine = new ERDLayoutEngine(singleEntity, []);
      const result = engine.generateLayout();
      
      expect(result.entities).toHaveLength(1);
      expect(result.relationships).toHaveLength(0);
    });

    it('handles self-referencing relationships', () => {
      const selfReferencingRelationship = createMockRelationship({
        sourceId: 'entity-1',
        targetId: 'entity-1',
        isSelfReferencing: true,
      });
      
      const engine = new ERDLayoutEngine(mockEntities, [selfReferencingRelationship]);
      const result = engine.generateLayout();
      
      expect(result.entities).toHaveLength(mockEntities.length);
      expect(result.relationships).toHaveLength(1);
    });

    it('handles entities with missing metadata', () => {
      const entitiesWithoutMetadata = [
        createMockEntity({ metadata: undefined }),
        createMockEntity({ metadata: undefined }),
      ];
      
      const engine = new ERDLayoutEngine(entitiesWithoutMetadata, []);
      const result = engine.generateLayout();
      
      expect(result.entities).toHaveLength(entitiesWithoutMetadata.length);
    });
  });

  describe('Performance', () => {
    it('handles large number of entities efficiently', () => {
      const manyEntities = Array.from({ length: 100 }, (_, i) => 
        createMockEntity({ 
          id: `entity-${i}`, 
          name: `Entity${i}` 
        })
      );
      
      const startTime = performance.now();
      const engine = new ERDLayoutEngine(manyEntities, []);
      const result = engine.generateLayout();
      const endTime = performance.now();
      
      expect(result.entities).toHaveLength(100);
      expect(endTime - startTime).toBeLessThan(1000); // Should complete in under 1 second
    });

    it('handles large number of relationships efficiently', () => {
      const manyRelationships = Array.from({ length: 50 }, (_, i) => 
        createMockRelationship({
          id: `rel-${i}`,
          sourceId: `entity-${i % 10}`,
          targetId: `entity-${(i + 1) % 10}`,
        })
      );
      
      const startTime = performance.now();
      const engine = new ERDLayoutEngine(mockEntities, manyRelationships);
      const result = engine.generateLayout();
      const endTime = performance.now();
      
      expect(result.relationships).toHaveLength(50);
      expect(endTime - startTime).toBeLessThan(1000); // Should complete in under 1 second
    });
  });
});

describe('Utility Functions', () => {
  describe('calculateZoomToFit', () => {
    it('calculates zoom to fit for small bounds', () => {
      const bounds = {
        minX: 0,
        minY: 0,
        maxX: 100,
        maxY: 100,
        width: 100,
        height: 100,
      };
      
      const result = calculateZoomToFit(bounds, 800, 600, 50);
      
      expect(result).toHaveProperty('scale');
      expect(result).toHaveProperty('centerX');
      expect(result).toHaveProperty('centerY');
      expect(result.scale).toBeLessThanOrEqual(1.0);
    });

    it('calculates zoom to fit for large bounds', () => {
      const bounds = {
        minX: 0,
        minY: 0,
        maxX: 2000,
        maxY: 1500,
        width: 2000,
        height: 1500,
      };
      
      const result = calculateZoomToFit(bounds, 800, 600, 50);
      
      expect(result.scale).toBeLessThan(1.0);
      expect(result.scale).toBeGreaterThan(0);
    });

    it('handles zero bounds', () => {
      const bounds = {
        minX: 0,
        minY: 0,
        maxX: 0,
        maxY: 0,
        width: 0,
        height: 0,
      };
      
      const result = calculateZoomToFit(bounds, 800, 600, 50);
      
      expect(result.scale).toBe(1.0);
    });
  });

  describe('createVirtualizedLayout', () => {
    it('creates virtualized layout for visible range', () => {
      const manyEntities = Array.from({ length: 100 }, (_, i) => 
        createMockEntity({ 
          id: `entity-${i}`, 
          name: `Entity${i}` 
        })
      );
      
      const viewport = { width: 800, height: 600 };
      const visibleRange = { start: 0, end: 10 };
      
      const result = createVirtualizedLayout(
        manyEntities,
        [],
        DEFAULT_LAYOUT_CONFIG,
        viewport,
        visibleRange
      );
      
      expect(result.entities).toHaveLength(10);
      expect(result.relationships).toHaveLength(0);
    });

    it('filters relationships for visible entities', () => {
      const entities = [
        createMockEntity({ id: 'entity-1' }),
        createMockEntity({ id: 'entity-2' }),
        createMockEntity({ id: 'entity-3' }),
      ];
      
      const relationships = [
        createMockRelationship({ sourceId: 'entity-1', targetId: 'entity-2' }),
        createMockRelationship({ sourceId: 'entity-2', targetId: 'entity-3' }),
        createMockRelationship({ sourceId: 'entity-1', targetId: 'entity-3' }),
      ];
      
      const viewport = { width: 800, height: 600 };
      const visibleRange = { start: 0, end: 2 }; // Only first 2 entities
      
      const result = createVirtualizedLayout(
        entities,
        relationships,
        DEFAULT_LAYOUT_CONFIG,
        viewport,
        visibleRange
      );
      
      expect(result.entities).toHaveLength(2);
      expect(result.relationships).toHaveLength(2); // Only relationships involving visible entities
    });
  });
});

describe('Layout Presets', () => {
  it('has all required layout presets', () => {
    expect(LAYOUT_PRESETS).toHaveProperty('SCHEMA');
    expect(LAYOUT_PRESETS).toHaveProperty('DOMAIN');
    expect(LAYOUT_PRESETS).toHaveProperty('DEPENDENCY');
    expect(LAYOUT_PRESETS).toHaveProperty('CIRCULAR');
    expect(LAYOUT_PRESETS).toHaveProperty('HIERARCHICAL');
  });

  it('each preset has correct mode', () => {
    expect(LAYOUT_PRESETS.SCHEMA.mode).toBe('SCHEMA');
    expect(LAYOUT_PRESETS.DOMAIN.mode).toBe('DOMAIN');
    expect(LAYOUT_PRESETS.DEPENDENCY.mode).toBe('DEPENDENCY');
    expect(LAYOUT_PRESETS.CIRCULAR.mode).toBe('CIRCULAR');
    expect(LAYOUT_PRESETS.HIERARCHICAL.mode).toBe('HIERARCHICAL');
  });

  it('each preset has force simulation config', () => {
    Object.values(LAYOUT_PRESETS).forEach(preset => {
      expect(preset).toHaveProperty('forceSimulationConfig');
      expect(preset.forceSimulationConfig).toHaveProperty('charge');
      expect(preset.forceSimulationConfig).toHaveProperty('linkDistance');
      expect(preset.forceSimulationConfig).toHaveProperty('linkStrength');
    });
  });

  it('each preset has grouping config', () => {
    Object.values(LAYOUT_PRESETS).forEach(preset => {
      expect(preset).toHaveProperty('groupingConfig');
      expect(preset.groupingConfig).toHaveProperty('groupSpacing');
      expect(preset.groupingConfig).toHaveProperty('entitySpacing');
      expect(preset.groupingConfig).toHaveProperty('hierarchicalLevels');
    });
  });
});

describe('Integration Tests', () => {
  it('integrates with database entity converter', () => {
    // This test would verify that the layout engine works with
    // the database entity converter utilities
    const entities = [
      createMockEntity({ id: 'users', name: 'Users' }),
      createMockEntity({ id: 'orders', name: 'Orders' }),
    ];
    
    const relationships = [
      createMockRelationship({
        sourceId: 'users',
        targetId: 'orders',
        relationshipType: 'ONE_TO_MANY',
      }),
    ];
    
    const engine = new ERDLayoutEngine(entities, relationships);
    const result = engine.generateLayout();
    
    expect(result.entities).toHaveLength(2);
    expect(result.relationships).toHaveLength(1);
  });

  it('integrates with relationship mapping engine', () => {
    // This test would verify that the layout engine works with
    // the relationship mapping engine
    const entities = [
      createMockEntity({ id: 'users', name: 'Users' }),
      createMockEntity({ id: 'orders', name: 'Orders' }),
      createMockEntity({ id: 'products', name: 'Products' }),
    ];
    
    const relationships = [
      createMockRelationship({
        sourceId: 'users',
        targetId: 'orders',
        relationshipType: 'ONE_TO_MANY',
      }),
      createMockRelationship({
        sourceId: 'orders',
        targetId: 'products',
        relationshipType: 'MANY_TO_ONE',
      }),
    ];
    
    const engine = new ERDLayoutEngine(entities, relationships);
    const result = engine.generateLayout();
    
    expect(result.entities).toHaveLength(3);
    expect(result.relationships).toHaveLength(2);
  });
}); 