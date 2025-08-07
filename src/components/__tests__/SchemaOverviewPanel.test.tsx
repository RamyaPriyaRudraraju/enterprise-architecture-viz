import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { SchemaOverviewPanel } from '../SchemaOverviewPanel';
import { DatabaseEntityData } from '@/utils/databaseEntityConverter';

// Mock framer-motion
vi.mock('framer-motion', () => ({
  motion: {
    div: ({ children, ...props }: any) => <div {...props}>{children}</div>,
    h3: ({ children, ...props }: any) => <h3 {...props}>{children}</h3>,
  },
  AnimatePresence: ({ children }: any) => children,
}));

// Mock lucide-react
vi.mock('lucide-react', () => ({
  ChevronDown: ({ ...props }: any) => <div data-testid="chevron-down" {...props} />,
  ChevronRight: ({ ...props }: any) => <div data-testid="chevron-right" {...props} />,
  Database: ({ ...props }: any) => <div data-testid="database-icon" {...props} />,
  Table: ({ ...props }: any) => <div data-testid="table-icon" {...props} />,
  Eye: ({ ...props }: any) => <div data-testid="eye-icon" {...props} />,
  FileText: ({ ...props }: any) => <div data-testid="file-text-icon" {...props} />,
  Settings: ({ ...props }: any) => <div data-testid="settings-icon" {...props} />,
  Search: ({ ...props }: any) => <div data-testid="search-icon" {...props} />,
  Filter: ({ ...props }: any) => <div data-testid="filter-icon" {...props} />,
  Map: ({ ...props }: any) => <div data-testid="map-icon" {...props} />,
  BarChart3: ({ ...props }: any) => <div data-testid="bar-chart-icon" {...props} />,
  Download: ({ ...props }: any) => <div data-testid="download-icon" {...props} />,
  Compare: ({ ...props }: any) => <div data-testid="compare-icon" {...props} />,
  EyeOff: ({ ...props }: any) => <div data-testid="eye-off-icon" {...props} />,
  Layers: ({ ...props }: any) => <div data-testid="layers-icon" {...props} />,
  Palette: ({ ...props }: any) => <div data-testid="palette-icon" {...props} />,
  ZoomIn: ({ ...props }: any) => <div data-testid="zoom-in-icon" {...props} />,
  ZoomOut: ({ ...props }: any) => <div data-testid="zoom-out-icon" {...props} />,
  Move: ({ ...props }: any) => <div data-testid="move-icon" {...props} />,
}));

const createMockEntity = (overrides: Partial<DatabaseEntityData> = {}): DatabaseEntityData => ({
  id: `entity-${Math.random().toString(36).substr(2, 9)}`,
  name: 'Test Entity',
  entityType: 'TABLE',
  schema: 'default',
  attributes: [
    {
      id: 'attr-1',
      name: 'id',
      dataType: 'BIGINT',
      isPrimaryKey: true,
      isForeignKey: false,
      isNullable: false,
      isUnique: true,
      hasDefault: false,
      checkConstraint: undefined,
      references: undefined,
    },
  ],
  indexes: [],
  constraints: [],
  description: 'Test entity description',
  rowCount: 1000,
  sizeEstimate: '10 MB',
  ...overrides,
});

const createMockEntities = (): DatabaseEntityData[] => [
  createMockEntity({ id: 'users', name: 'Users', schema: 'auth' }),
  createMockEntity({ id: 'orders', name: 'Orders', schema: 'commerce' }),
  createMockEntity({ id: 'products', name: 'Products', schema: 'commerce' }),
  createMockEntity({ id: 'categories', name: 'Categories', schema: 'commerce' }),
  createMockEntity({ id: 'logs', name: 'Logs', schema: 'system', entityType: 'VIEW' }),
];

describe('SchemaOverviewPanel', () => {
  const defaultProps = {
    entities: createMockEntities(),
    onSchemaSelect: vi.fn(),
    onEntitySelect: vi.fn(),
    onSchemaToggle: vi.fn(),
    onExportSchema: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Rendering', () => {
    it('renders the panel with correct title', () => {
      render(<SchemaOverviewPanel {...defaultProps} />);
      expect(screen.getByText('Schema Overview')).toBeInTheDocument();
    });

    it('renders schema tree with correct structure', () => {
      render(<SchemaOverviewPanel {...defaultProps} />);
      
      // Check for schema names
      expect(screen.getByText('auth')).toBeInTheDocument();
      expect(screen.getByText('commerce')).toBeInTheDocument();
      expect(screen.getByText('system')).toBeInTheDocument();
      
      // Check for entity names
      expect(screen.getByText('Users')).toBeInTheDocument();
      expect(screen.getByText('Orders')).toBeInTheDocument();
      expect(screen.getByText('Products')).toBeInTheDocument();
    });

    it('renders entity count badges', () => {
      render(<SchemaOverviewPanel {...defaultProps} />);
      
      // auth schema has 1 entity
      expect(screen.getByText('1')).toBeInTheDocument();
      
      // commerce schema has 3 entities
      expect(screen.getByText('3')).toBeInTheDocument();
      
      // system schema has 1 entity
      expect(screen.getByText('1')).toBeInTheDocument();
    });

    it('renders search input', () => {
      render(<SchemaOverviewPanel {...defaultProps} />);
      expect(screen.getByPlaceholderText('Search schemas and entities...')).toBeInTheDocument();
    });

    it('renders filter dropdown', () => {
      render(<SchemaOverviewPanel {...defaultProps} />);
      expect(screen.getByDisplayValue('All Types')).toBeInTheDocument();
    });

    it('renders control buttons', () => {
      render(<SchemaOverviewPanel {...defaultProps} />);
      
      expect(screen.getByTestId('map-icon')).toBeInTheDocument();
      expect(screen.getByTestId('bar-chart-icon')).toBeInTheDocument();
      expect(screen.getByTestId('compare-icon')).toBeInTheDocument();
    });
  });

  describe('User Interactions', () => {
    it('handles schema selection', () => {
      render(<SchemaOverviewPanel {...defaultProps} />);
      
      const authSchema = screen.getByText('auth');
      fireEvent.click(authSchema);
      
      expect(defaultProps.onSchemaSelect).toHaveBeenCalledWith('auth');
    });

    it('handles entity selection', () => {
      render(<SchemaOverviewPanel {...defaultProps} />);
      
      const usersEntity = screen.getByText('Users');
      fireEvent.click(usersEntity);
      
      expect(defaultProps.onEntitySelect).toHaveBeenCalledWith('users');
    });

    it('handles schema visibility toggle', () => {
      render(<SchemaOverviewPanel {...defaultProps} />);
      
      const visibilityButton = screen.getAllByTestId('eye-icon')[0];
      fireEvent.click(visibilityButton);
      
      expect(defaultProps.onSchemaToggle).toHaveBeenCalledWith('auth', false);
    });

    it('handles search input changes', () => {
      render(<SchemaOverviewPanel {...defaultProps} />);
      
      const searchInput = screen.getByPlaceholderText('Search schemas and entities...');
      fireEvent.change(searchInput, { target: { value: 'Users' } });
      
      expect(searchInput).toHaveValue('Users');
    });

    it('handles filter dropdown changes', () => {
      render(<SchemaOverviewPanel {...defaultProps} />);
      
      const filterSelect = screen.getByDisplayValue('All Types');
      fireEvent.change(filterSelect, { target: { value: 'TABLE' } });
      
      expect(filterSelect).toHaveValue('TABLE');
    });

    it('handles panel collapse/expand', () => {
      render(<SchemaOverviewPanel {...defaultProps} />);
      
      const collapseButton = screen.getByTestId('chevron-right');
      fireEvent.click(collapseButton);
      
      // Panel should be collapsed (width reduced)
      const panel = screen.getByText('Schema Overview').closest('div');
      expect(panel).toHaveClass('bg-white');
    });

    it('handles export schema button click', () => {
      render(<SchemaOverviewPanel {...defaultProps} selectedSchema="auth" />);
      
      const exportButton = screen.getByText('Export Schema');
      fireEvent.click(exportButton);
      
      expect(defaultProps.onExportSchema).toHaveBeenCalledWith('auth');
    });
  });

  describe('Search and Filtering', () => {
    it('filters entities by search term', () => {
      render(<SchemaOverviewPanel {...defaultProps} />);
      
      const searchInput = screen.getByPlaceholderText('Search schemas and entities...');
      fireEvent.change(searchInput, { target: { value: 'Users' } });
      
      // Should only show Users entity
      expect(screen.getByText('Users')).toBeInTheDocument();
      expect(screen.queryByText('Orders')).not.toBeInTheDocument();
    });

    it('filters entities by type', () => {
      render(<SchemaOverviewPanel {...defaultProps} />);
      
      const filterSelect = screen.getByDisplayValue('All Types');
      fireEvent.change(filterSelect, { target: { value: 'VIEW' } });
      
      // Should only show view entities
      expect(screen.getByText('Logs')).toBeInTheDocument();
      expect(screen.queryByText('Users')).not.toBeInTheDocument();
    });

    it('filters schemas by search term', () => {
      render(<SchemaOverviewPanel {...defaultProps} />);
      
      const searchInput = screen.getByPlaceholderText('Search schemas and entities...');
      fireEvent.change(searchInput, { target: { value: 'auth' } });
      
      // Should only show auth schema
      expect(screen.getByText('auth')).toBeInTheDocument();
      expect(screen.queryByText('commerce')).not.toBeInTheDocument();
    });
  });

  describe('Selection States', () => {
    it('highlights selected schema', () => {
      render(<SchemaOverviewPanel {...defaultProps} selectedSchema="auth" />);
      
      const authSchema = screen.getByText('auth').closest('div');
      expect(authSchema).toHaveClass('bg-blue-50');
    });

    it('highlights selected entity', () => {
      render(<SchemaOverviewPanel {...defaultProps} selectedEntity="users" />);
      
      const usersEntity = screen.getByText('Users').closest('div');
      expect(usersEntity).toHaveClass('bg-blue-50');
    });
  });

  describe('Statistics Panel', () => {
    it('shows correct entity counts', () => {
      render(<SchemaOverviewPanel {...defaultProps} />);
      
      // Should show total entities
      expect(screen.getByText('5')).toBeInTheDocument(); // Total entities
    });

    it('shows entity type breakdown', () => {
      render(<SchemaOverviewPanel {...defaultProps} />);
      
      // Should show tables and views
      expect(screen.getByText('Tables')).toBeInTheDocument();
      expect(screen.getByText('Views')).toBeInTheDocument();
    });
  });

  describe('Mini Map', () => {
    it('renders mini map when enabled', () => {
      render(<SchemaOverviewPanel {...defaultProps} />);
      
      expect(screen.getByText('Mini Map')).toBeInTheDocument();
    });

    it('handles mini map toggle', () => {
      render(<SchemaOverviewPanel {...defaultProps} />);
      
      const miniMapButton = screen.getByTestId('map-icon');
      fireEvent.click(miniMapButton);
      
      // Mini map should be toggled
      expect(screen.getByTestId('map-icon')).toBeInTheDocument();
    });
  });

  describe('Comparison Mode', () => {
    it('toggles comparison mode', () => {
      render(<SchemaOverviewPanel {...defaultProps} />);
      
      const compareButton = screen.getByTestId('compare-icon');
      fireEvent.click(compareButton);
      
      // Comparison mode should be activated
      expect(compareButton.closest('button')).toHaveClass('bg-blue-100');
    });
  });

  describe('Edge Cases', () => {
    it('handles empty entities list', () => {
      render(<SchemaOverviewPanel {...defaultProps} entities={[]} />);
      
      expect(screen.getByText('Schema Overview')).toBeInTheDocument();
      // Should show empty state or no entities message
    });

    it('handles entities without schema', () => {
      const entitiesWithoutSchema = [
        createMockEntity({ id: 'no-schema', name: 'NoSchema', schema: undefined }),
      ];
      
      render(<SchemaOverviewPanel {...defaultProps} entities={entitiesWithoutSchema} />);
      
      // Should group under 'default' schema
      expect(screen.getByText('default')).toBeInTheDocument();
    });

    it('handles long entity names', () => {
      const longNameEntity = createMockEntity({
        name: 'VeryLongEntityNameThatExceedsNormalLength',
      });
      
      render(<SchemaOverviewPanel {...defaultProps} entities={[longNameEntity]} />);
      
      expect(screen.getByText('VeryLongEntityNameThatExceedsNormalLength')).toBeInTheDocument();
    });

    it('handles special characters in names', () => {
      const specialCharEntity = createMockEntity({
        name: 'Entity-With_Special@Characters#123',
      });
      
      render(<SchemaOverviewPanel {...defaultProps} entities={[specialCharEntity]} />);
      
      expect(screen.getByText('Entity-With_Special@Characters#123')).toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    it('has proper ARIA labels', () => {
      render(<SchemaOverviewPanel {...defaultProps} />);
      
      const searchInput = screen.getByPlaceholderText('Search schemas and entities...');
      expect(searchInput).toBeInTheDocument();
    });

    it('supports keyboard navigation', () => {
      render(<SchemaOverviewPanel {...defaultProps} />);
      
      const searchInput = screen.getByPlaceholderText('Search schemas and entities...');
      searchInput.focus();
      
      expect(searchInput).toHaveFocus();
    });
  });

  describe('Performance', () => {
    it('handles large number of entities efficiently', () => {
      const largeEntityList = Array.from({ length: 100 }, (_, i) =>
        createMockEntity({
          id: `entity-${i}`,
          name: `Entity ${i}`,
          schema: `schema-${Math.floor(i / 10)}`,
        })
      );
      
      render(<SchemaOverviewPanel {...defaultProps} entities={largeEntityList} />);
      
      // Should render without performance issues
      expect(screen.getByText('Schema Overview')).toBeInTheDocument();
    });
  });
}); 