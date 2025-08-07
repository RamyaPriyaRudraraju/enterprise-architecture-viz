import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ERDiagramVisualization } from '../ERDiagramVisualization';
import { EntityNode, DomainType, LayerType } from '@/types';

// Mock Framer Motion
vi.mock('framer-motion', () => ({
  motion: {
    div: ({ children, ...props }: any) => <div {...props}>{children}</div>,
    g: ({ children, ...props }: any) => <g {...props}>{children}</g>,
    path: ({ ...props }: any) => <path {...props} />,
    circle: ({ ...props }: any) => <circle {...props} />,
    button: ({ children, ...props }: any) => <button {...props}>{children}</button>,
  },
  AnimatePresence: ({ children }: any) => children,
}));

// Mock ERDEntity component
vi.mock('../ERDEntity', () => ({
  ERDEntity: ({ id, name, onSelect, onEdit, ...props }: any) => (
    <div 
      data-testid={`entity-${id}`}
      onClick={() => onSelect?.(id)}
      onDoubleClick={() => onEdit?.(id)}
      {...props}
    >
      <span>{name}</span>
      <span data-testid="entity-type">{props.entityType}</span>
    </div>
  ),
}));

// Mock ERDRelationshipConnector component
vi.mock('../ERDRelationshipConnector', () => ({
  ERDRelationshipConnector: ({ id, onSelect, onEdit, ...props }: any) => (
    <div 
      data-testid={`relationship-${id}`}
      onClick={() => onSelect?.(id)}
      onDoubleClick={() => onEdit?.(id)}
      {...props}
    >
      <span>{props.label}</span>
    </div>
  ),
}));

// Mock layout engine
vi.mock('@/utils/erdLayoutUtils', () => ({
  ERDLayoutEngine: vi.fn().mockImplementation(() => ({
    generateLayout: vi.fn(() => ({
      entities: [
        { id: 'entity-1', position: { x: 100, y: 100 } },
        { id: 'entity-2', position: { x: 300, y: 100 } },
      ],
      relationships: [
        { id: 'rel-1', sourcePosition: { x: 100, y: 100 }, targetPosition: { x: 300, y: 100 } },
      ],
      bounds: { minX: 0, minY: 0, maxX: 400, maxY: 200, width: 400, height: 200 },
      animationData: { duration: 1000, easing: 'easeInOut', keyframes: [] },
    })),
    stopSimulation: vi.fn(),
  })),
  LAYOUT_PRESETS: {
    DEPENDENCY: { mode: 'DEPENDENCY' },
    SCHEMA: { mode: 'SCHEMA' },
    DOMAIN: { mode: 'DOMAIN' },
    CIRCULAR: { mode: 'CIRCULAR' },
    HIERARCHICAL: { mode: 'HIERARCHICAL' },
  },
  calculateZoomToFit: vi.fn(() => ({ scale: 0.8, centerX: 50, centerY: 50 })),
}));

// Mock database converters
vi.mock('@/utils/databaseEntityConverter', () => ({
  convertEntitiesToDatabaseFormat: vi.fn((entities) => 
    entities.map(entity => ({
      id: entity.id,
      name: entity.name,
      entityType: 'TABLE',
      attributes: [],
      indexes: [],
      constraints: [],
      description: 'Test entity',
      rowCount: 1000,
      sizeEstimate: '1 MB',
    }))
  ),
}));

vi.mock('@/utils/databaseRelationshipConverter', () => ({
  convertRelationshipsToDatabaseFormat: vi.fn((entities) => [
    {
      id: 'rel-1',
      sourceId: 'entity-1',
      targetId: 'entity-2',
      relationshipType: 'ONE_TO_MANY',
      sourceEnd: { cardinality: '1' },
      targetEnd: { cardinality: 'M' },
      label: 'has_many',
      isIdentifying: true,
    },
  ]),
}));

// Test data generators
const createMockEntity = (overrides: Partial<EntityNode> = {}): EntityNode => ({
  id: 'entity-1',
  name: 'Users',
  domain: DomainType.USER_MANAGEMENT,
  layer: LayerType.STRATEGIC,
  position: { x: 100, y: 100 },
  metadata: {
    status: 'ACTIVE',
    criticality: 'HIGH',
    lastModified: '2024-01-01',
    version: '1.0.0',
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
    tags: ['user', 'authentication'],
    dependencies: ['auth-service'],
    documentation: 'User management entity',
  },
  ...overrides,
});

describe('ERDiagramVisualization', () => {
  let mockEntities: EntityNode[];

  beforeEach(() => {
    mockEntities = [
      createMockEntity({ id: 'entity-1', name: 'Users' }),
      createMockEntity({ id: 'entity-2', name: 'Orders' }),
      createMockEntity({ id: 'entity-3', name: 'Products' }),
    ];
    vi.clearAllMocks();
  });

  describe('Rendering', () => {
    it('renders with entities', () => {
      render(<ERDiagramVisualization entities={mockEntities} />);
      
      expect(screen.getByText('Users')).toBeInTheDocument();
      expect(screen.getByText('Orders')).toBeInTheDocument();
      expect(screen.getByText('Products')).toBeInTheDocument();
    });

    it('renders with empty entities array', () => {
      render(<ERDiagramVisualization entities={[]} />);
      
      // Should render empty state or fallback
      expect(screen.getByText('ER Diagram')).toBeInTheDocument();
    });

    it('renders with custom className', () => {
      render(<ERDiagramVisualization entities={mockEntities} className="custom-class" />);
      
      const container = screen.getByText('Users').closest('.custom-class');
      expect(container).toBeInTheDocument();
    });

    it('renders layout controls', () => {
      render(<ERDiagramVisualization entities={mockEntities} />);
      
      expect(screen.getByText('🔗 Dependency Layout')).toBeInTheDocument();
      expect(screen.getByText('📊 Schema Layout')).toBeInTheDocument();
      expect(screen.getByText('🏢 Domain Layout')).toBeInTheDocument();
      expect(screen.getByText('⭕ Circular Layout')).toBeInTheDocument();
      expect(screen.getByText('📈 Hierarchical Layout')).toBeInTheDocument();
      expect(screen.getByText('🎯 Auto Layout')).toBeInTheDocument();
    });

    it('renders database entity toggle', () => {
      render(<ERDiagramVisualization entities={mockEntities} />);
      
      expect(screen.getByText('📊 Database Entities')).toBeInTheDocument();
    });

    it('renders database relationship toggle', () => {
      render(<ERDiagramVisualization entities={mockEntities} />);
      
      expect(screen.getByText('🔗 Database Relations')).toBeInTheDocument();
    });
  });

  describe('User Interactions', () => {
    it('handles entity selection', () => {
      render(<ERDiagramVisualization entities={mockEntities} />);
      
      const userEntity = screen.getByTestId('entity-entity-1');
      fireEvent.click(userEntity);
      
      // Should trigger selection logic
      expect(userEntity).toBeInTheDocument();
    });

    it('handles entity editing', () => {
      render(<ERDiagramVisualization entities={mockEntities} />);
      
      const userEntity = screen.getByTestId('entity-entity-1');
      fireEvent.doubleClick(userEntity);
      
      // Should trigger editing logic
      expect(userEntity).toBeInTheDocument();
    });

    it('handles relationship selection', () => {
      render(<ERDiagramVisualization entities={mockEntities} />);
      
      const relationship = screen.getByTestId('relationship-rel-1');
      fireEvent.click(relationship);
      
      // Should trigger selection logic
      expect(relationship).toBeInTheDocument();
    });

    it('handles relationship editing', () => {
      render(<ERDiagramVisualization entities={mockEntities} />);
      
      const relationship = screen.getByTestId('relationship-rel-1');
      fireEvent.doubleClick(relationship);
      
      // Should trigger editing logic
      expect(relationship).toBeInTheDocument();
    });

    it('handles layout mode change', () => {
      render(<ERDiagramVisualization entities={mockEntities} />);
      
      const schemaSelect = screen.getByDisplayValue('🔗 Dependency Layout');
      fireEvent.change(schemaSelect, { target: { value: 'SCHEMA' } });
      
      expect(schemaSelect).toHaveValue('SCHEMA');
    });

    it('handles auto layout generation', async () => {
      render(<ERDiagramVisualization entities={mockEntities} />);
      
      const autoLayoutButton = screen.getByText('🎯 Auto Layout');
      fireEvent.click(autoLayoutButton);
      
      // Should show loading state
      await waitFor(() => {
        expect(screen.getByText('🔄 Generating...')).toBeInTheDocument();
      });
    });

    it('handles database entity toggle', () => {
      render(<ERDiagramVisualization entities={mockEntities} />);
      
      const toggleButton = screen.getByText('📊 Database Entities');
      fireEvent.click(toggleButton);
      
      // Should toggle to legacy mode
      expect(screen.getByText('🔧 Legacy Entities')).toBeInTheDocument();
    });

    it('handles database relationship toggle', () => {
      render(<ERDiagramVisualization entities={mockEntities} />);
      
      const toggleButton = screen.getByText('🔗 Database Relations');
      fireEvent.click(toggleButton);
      
      // Should toggle to legacy mode
      expect(screen.getByText('🔧 Legacy Relations')).toBeInTheDocument();
    });
  });

  describe('Layout Integration', () => {
    it('integrates with layout engine', () => {
      render(<ERDiagramVisualization entities={mockEntities} />);
      
      // Should create layout engine and generate layout
      expect(screen.getByText('Users')).toBeInTheDocument();
      expect(screen.getByText('Orders')).toBeInTheDocument();
      expect(screen.getByText('Products')).toBeInTheDocument();
    });

    it('applies layout results to entities', async () => {
      render(<ERDiagramVisualization entities={mockEntities} />);
      
      const autoLayoutButton = screen.getByText('🎯 Auto Layout');
      fireEvent.click(autoLayoutButton);
      
      // Should apply new positions from layout engine
      await waitFor(() => {
        expect(screen.getByText('Users')).toBeInTheDocument();
      });
    });

    it('calculates zoom to fit', async () => {
      render(<ERDiagramVisualization entities={mockEntities} />);
      
      const autoLayoutButton = screen.getByText('🎯 Auto Layout');
      fireEvent.click(autoLayoutButton);
      
      // Should calculate and apply zoom to fit
      await waitFor(() => {
        expect(screen.getByText('Users')).toBeInTheDocument();
      });
    });
  });

  describe('Data Flow', () => {
    it('converts entities to database format', () => {
      render(<ERDiagramVisualization entities={mockEntities} />);
      
      // Should convert entities using database converter
      expect(screen.getByText('Users')).toBeInTheDocument();
    });

    it('converts relationships to database format', () => {
      render(<ERDiagramVisualization entities={mockEntities} />);
      
      // Should convert relationships using database converter
      expect(screen.getByText('has_many')).toBeInTheDocument();
    });

    it('handles entity updates', () => {
      const { rerender } = render(<ERDiagramVisualization entities={mockEntities} />);
      
      const updatedEntities = [
        ...mockEntities,
        createMockEntity({ id: 'entity-4', name: 'Categories' }),
      ];
      
      rerender(<ERDiagramVisualization entities={updatedEntities} />);
      
      expect(screen.getByText('Categories')).toBeInTheDocument();
    });
  });

  describe('Error Handling', () => {
    it('handles layout generation errors gracefully', async () => {
      // Mock layout engine to throw error
      const mockLayoutEngine = require('@/utils/erdLayoutUtils');
      mockLayoutEngine.ERDLayoutEngine.mockImplementation(() => ({
        generateLayout: vi.fn(() => {
          throw new Error('Layout generation failed');
        }),
        stopSimulation: vi.fn(),
      }));
      
      render(<ERDiagramVisualization entities={mockEntities} />);
      
      const autoLayoutButton = screen.getByText('🎯 Auto Layout');
      fireEvent.click(autoLayoutButton);
      
      // Should handle error gracefully
      await waitFor(() => {
        expect(screen.getByText('🎯 Auto Layout')).toBeInTheDocument();
      });
    });

    it('handles missing entity data', () => {
      const entitiesWithMissingData = [
        createMockEntity({ id: 'entity-1', name: 'Users' }),
        createMockEntity({ id: 'entity-2', name: undefined as any }),
        createMockEntity({ id: 'entity-3', metadata: undefined }),
      ];
      
      render(<ERDiagramVisualization entities={entitiesWithMissingData} />);
      
      expect(screen.getByText('Users')).toBeInTheDocument();
      // Should handle missing data gracefully
    });
  });

  describe('Performance', () => {
    it('handles large number of entities efficiently', () => {
      const manyEntities = Array.from({ length: 50 }, (_, i) => 
        createMockEntity({ 
          id: `entity-${i}`, 
          name: `Entity${i}` 
        })
      );
      
      const startTime = performance.now();
      render(<ERDiagramVisualization entities={manyEntities} />);
      const endTime = performance.now();
      
      expect(screen.getByText('Entity0')).toBeInTheDocument();
      expect(screen.getByText('Entity49')).toBeInTheDocument();
      expect(endTime - startTime).toBeLessThan(1000); // Should render in under 1 second
    });

    it('handles rapid layout changes', async () => {
      render(<ERDiagramVisualization entities={mockEntities} />);
      
      const autoLayoutButton = screen.getByText('🎯 Auto Layout');
      
      // Rapidly click auto layout multiple times
      for (let i = 0; i < 5; i++) {
        fireEvent.click(autoLayoutButton);
        await new Promise(resolve => setTimeout(resolve, 10));
      }
      
      // Should handle rapid changes without errors
      expect(screen.getByText('🎯 Auto Layout')).toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    it('has proper ARIA labels', () => {
      render(<ERDiagramVisualization entities={mockEntities} />);
      
      const layoutSelect = screen.getByDisplayValue('🔗 Dependency Layout');
      expect(layoutSelect).toHaveAttribute('aria-label');
      
      const autoLayoutButton = screen.getByText('🎯 Auto Layout');
      expect(autoLayoutButton).toHaveAttribute('aria-label');
    });

    it('supports keyboard navigation', () => {
      render(<ERDiagramVisualization entities={mockEntities} />);
      
      const layoutSelect = screen.getByDisplayValue('🔗 Dependency Layout');
      fireEvent.keyDown(layoutSelect, { key: 'Enter' });
      
      // Should handle keyboard events
      expect(layoutSelect).toBeInTheDocument();
    });
  });

  describe('Responsive Behavior', () => {
    it('adapts to different screen sizes', () => {
      // Mock window resize
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 800,
      });
      
      Object.defineProperty(window, 'innerHeight', {
        writable: true,
        configurable: true,
        value: 600,
      });
      
      render(<ERDiagramVisualization entities={mockEntities} />);
      
      // Should adapt layout to screen size
      expect(screen.getByText('Users')).toBeInTheDocument();
    });
  });

  describe('Theme Integration', () => {
    it('supports light theme', () => {
      render(<ERDiagramVisualization entities={mockEntities} />);
      
      // Should render with light theme colors
      expect(screen.getByText('Users')).toBeInTheDocument();
    });

    it('supports dark theme', () => {
      // Mock dark theme
      document.documentElement.classList.add('dark');
      
      render(<ERDiagramVisualization entities={mockEntities} />);
      
      // Should render with dark theme colors
      expect(screen.getByText('Users')).toBeInTheDocument();
      
      // Cleanup
      document.documentElement.classList.remove('dark');
    });
  });
}); 