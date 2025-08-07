import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ERDRelationshipConnector, RelationshipEnd, CascadeOption } from '../ERDRelationshipConnector';

// Mock Framer Motion
vi.mock('framer-motion', () => ({
  motion: {
    g: ({ children, ...props }: any) => <g {...props}>{children}</g>,
    path: ({ ...props }: any) => <path {...props} />,
    circle: ({ ...props }: any) => <circle {...props} />,
  },
  AnimatePresence: ({ children }: any) => children,
}));

// Mock Lucide React icons
vi.mock('lucide-react', () => ({
  ArrowRight: ({ ...props }: any) => <div data-testid="arrow-right-icon" {...props} />,
  ArrowLeft: ({ ...props }: any) => <div data-testid="arrow-left-icon" {...props} />,
  Minus: ({ ...props }: any) => <div data-testid="minus-icon" {...props} />,
  Plus: ({ ...props }: any) => <div data-testid="plus-icon" {...props} />,
  Zap: ({ ...props }: any) => <div data-testid="zap-icon" {...props} />,
  AlertCircle: ({ ...props }: any) => <div data-testid="alert-icon" {...props} />,
  Info: ({ ...props }: any) => <div data-testid="info-icon" {...props} />,
  Link: ({ ...props }: any) => <div data-testid="link-icon" {...props} />,
  Unlink: ({ ...props }: any) => <div data-testid="unlink-icon" {...props} />,
}));

// Test data generators
const createMockRelationshipEnd = (overrides: Partial<RelationshipEnd> = {}): RelationshipEnd => ({
  cardinality: '1',
  isOptional: false,
  isIdentifying: true,
  participation: 'TOTAL',
  role: undefined,
  ...overrides,
});

const createMockCascadeOption = (overrides: Partial<CascadeOption> = {}): CascadeOption => ({
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE',
  ...overrides,
});

const createMockRelationshipProps = (overrides: any = {}) => ({
  id: 'rel-1',
  sourceId: 'entity-1',
  targetId: 'entity-2',
  sourcePosition: { x: 100, y: 100 },
  targetPosition: { x: 300, y: 100 },
  relationshipType: 'ONE_TO_MANY' as const,
  sourceEnd: createMockRelationshipEnd({ cardinality: '1' }),
  targetEnd: createMockRelationshipEnd({ cardinality: 'M' }),
  label: 'belongs_to',
  foreignKey: 'user_id',
  cascadeOptions: createMockCascadeOption(),
  isIdentifying: true,
  isWeakRelationship: false,
  isSelfReferencing: false,
  constraintName: 'fk_users_orders',
  description: 'User can have many orders',
  isSelected: false,
  onSelect: vi.fn(),
  onEdit: vi.fn(),
  ...overrides,
});

describe('ERDRelationshipConnector', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Rendering', () => {
    it('renders relationship with basic props', () => {
      const props = createMockRelationshipProps();
      render(<ERDRelationshipConnector {...props} />);
      
      expect(screen.getByText('1')).toBeInTheDocument(); // Source cardinality
      expect(screen.getByText('M')).toBeInTheDocument(); // Target cardinality
      expect(screen.getByText('belongs_to')).toBeInTheDocument(); // Label
    });

    it('renders different relationship types correctly', () => {
      const oneToOneProps = createMockRelationshipProps({ 
        relationshipType: 'ONE_TO_ONE',
        sourceEnd: createMockRelationshipEnd({ cardinality: '1' }),
        targetEnd: createMockRelationshipEnd({ cardinality: '1' }),
      });
      
      const manyToManyProps = createMockRelationshipProps({ 
        relationshipType: 'MANY_TO_MANY',
        sourceEnd: createMockRelationshipEnd({ cardinality: 'M' }),
        targetEnd: createMockRelationshipEnd({ cardinality: 'M' }),
        isIdentifying: false,
      });
      
      const { rerender } = render(<ERDRelationshipConnector {...oneToOneProps} />);
      expect(screen.getByText('1')).toBeInTheDocument();
      expect(screen.getByText('1')).toBeInTheDocument();
      
      rerender(<ERDRelationshipConnector {...manyToManyProps} />);
      expect(screen.getByText('M')).toBeInTheDocument();
      expect(screen.getByText('M')).toBeInTheDocument();
    });

    it('renders cardinality indicators correctly', () => {
      const props = createMockRelationshipProps({
        sourceEnd: createMockRelationshipEnd({ cardinality: '0..1' }),
        targetEnd: createMockRelationshipEnd({ cardinality: '0..*' }),
      });
      
      render(<ERDRelationshipConnector {...props} />);
      
      expect(screen.getByText('0..1')).toBeInTheDocument();
      expect(screen.getByText('0..*')).toBeInTheDocument();
    });

    it('renders relationship label', () => {
      const props = createMockRelationshipProps({
        label: 'has_many',
      });
      
      render(<ERDRelationshipConnector {...props} />);
      
      expect(screen.getByText('has_many')).toBeInTheDocument();
    });

    it('renders foreign key indicator', () => {
      const props = createMockRelationshipProps({
        foreignKey: 'user_id',
      });
      
      render(<ERDRelationshipConnector {...props} />);
      
      expect(screen.getByText('user_id')).toBeInTheDocument();
      expect(screen.getByTestId('link-icon')).toBeInTheDocument();
    });

    it('renders cascade options indicator', () => {
      const props = createMockRelationshipProps({
        cascadeOptions: createMockCascadeOption({
          onDelete: 'SET_NULL',
          onUpdate: 'CASCADE',
        }),
      });
      
      render(<ERDRelationshipConnector {...props} />);
      
      expect(screen.getByText('SET NULL')).toBeInTheDocument();
      expect(screen.getByTestId('zap-icon')).toBeInTheDocument();
    });

    it('renders crow\'s foot notation for many cardinality', () => {
      const props = createMockRelationshipProps({
        sourceEnd: createMockRelationshipEnd({ cardinality: 'M' }),
        targetEnd: createMockRelationshipEnd({ cardinality: 'M' }),
      });
      
      render(<ERDRelationshipConnector {...props} />);
      
      // Should render crow's foot lines for both ends
      const svg = screen.getByText('M').closest('svg');
      expect(svg).toBeInTheDocument();
    });
  });

  describe('User Interactions', () => {
    it('calls onSelect when clicked', () => {
      const onSelect = vi.fn();
      const props = createMockRelationshipProps({ onSelect });
      
      render(<ERDRelationshipConnector {...props} />);
      
      const relationship = screen.getByText('belongs_to').closest('g');
      fireEvent.click(relationship!);
      
      expect(onSelect).toHaveBeenCalledWith('rel-1');
    });

    it('calls onEdit when double-clicked', () => {
      const onEdit = vi.fn();
      const props = createMockRelationshipProps({ onEdit });
      
      render(<ERDRelationshipConnector {...props} />);
      
      const relationship = screen.getByText('belongs_to').closest('g');
      fireEvent.doubleClick(relationship!);
      
      expect(onEdit).toHaveBeenCalledWith('rel-1');
    });

    it('shows hover effects with detailed information', async () => {
      const props = createMockRelationshipProps({
        label: 'has_many',
        foreignKey: 'user_id',
        cascadeOptions: createMockCascadeOption({
          onDelete: 'CASCADE',
          onUpdate: 'SET_NULL',
        }),
        description: 'User can have multiple orders',
      });
      
      render(<ERDRelationshipConnector {...props} />);
      
      const relationship = screen.getByText('has_many').closest('g');
      fireEvent.mouseEnter(relationship!);
      
      await waitFor(() => {
        expect(screen.getByText('Relationship Details')).toBeInTheDocument();
        expect(screen.getByText('Type: ONE TO MANY')).toBeInTheDocument();
        expect(screen.getByText('Cardinality: 1 : M')).toBeInTheDocument();
        expect(screen.getByText('Foreign Key: user_id')).toBeInTheDocument();
        expect(screen.getByText('ON DELETE: CASCADE')).toBeInTheDocument();
        expect(screen.getByText('ON UPDATE: SET NULL')).toBeInTheDocument();
        expect(screen.getByText('Description: User can have multiple orders')).toBeInTheDocument();
        expect(screen.getByText('Identifying Relationship')).toBeInTheDocument();
      });
    });
  });

  describe('Selection States', () => {
    it('renders selected state correctly', () => {
      const props = createMockRelationshipProps({ isSelected: true });
      
      render(<ERDRelationshipConnector {...props} />);
      
      // Check for selection indicator
      const relationship = screen.getByText('belongs_to').closest('g');
      expect(relationship).toHaveAttribute('data-selected', 'true');
    });

    it('renders unselected state correctly', () => {
      const props = createMockRelationshipProps({ isSelected: false });
      
      render(<ERDRelationshipConnector {...props} />);
      
      const relationship = screen.getByText('belongs_to').closest('g');
      expect(relationship).not.toHaveAttribute('data-selected', 'true');
    });
  });

  describe('Line Styles', () => {
    it('renders solid line for identifying relationships', () => {
      const props = createMockRelationshipProps({ isIdentifying: true });
      
      render(<ERDRelationshipConnector {...props} />);
      
      const path = screen.getByText('belongs_to').closest('g')?.querySelector('path');
      expect(path).toHaveAttribute('stroke-dasharray', 'none');
    });

    it('renders dashed line for non-identifying relationships', () => {
      const props = createMockRelationshipProps({ isIdentifying: false });
      
      render(<ERDRelationshipConnector {...props} />);
      
      const path = screen.getByText('belongs_to').closest('g')?.querySelector('path');
      expect(path).toHaveAttribute('stroke-dasharray', '5,5');
    });

    it('renders with reduced opacity for weak relationships', () => {
      const props = createMockRelationshipProps({ isWeakRelationship: true });
      
      render(<ERDRelationshipConnector {...props} />);
      
      const path = screen.getByText('belongs_to').closest('g')?.querySelector('path');
      expect(path).toHaveAttribute('opacity', '0.7');
    });
  });

  describe('Self-Referencing Relationships', () => {
    it('renders curved path for self-referencing relationships', () => {
      const props = createMockRelationshipProps({
        isSelfReferencing: true,
        sourcePosition: { x: 100, y: 100 },
        targetPosition: { x: 100, y: 100 },
      });
      
      render(<ERDRelationshipConnector {...props} />);
      
      const path = screen.getByText('belongs_to').closest('g')?.querySelector('path');
      expect(path).toHaveAttribute('d');
      // Should contain curved path data
      expect(path?.getAttribute('d')).toContain('C');
    });

    it('positions cardinality indicators correctly for self-referencing', () => {
      const props = createMockRelationshipProps({
        isSelfReferencing: true,
        sourcePosition: { x: 100, y: 100 },
        targetPosition: { x: 100, y: 100 },
      });
      
      render(<ERDRelationshipConnector {...props} />);
      
      expect(screen.getByText('1')).toBeInTheDocument();
      expect(screen.getByText('M')).toBeInTheDocument();
    });
  });

  describe('Edge Cases', () => {
    it('handles missing label', () => {
      const props = createMockRelationshipProps({ label: undefined });
      
      render(<ERDRelationshipConnector {...props} />);
      
      expect(screen.getByText('1')).toBeInTheDocument();
      expect(screen.getByText('M')).toBeInTheDocument();
      expect(screen.queryByText('belongs_to')).not.toBeInTheDocument();
    });

    it('handles missing foreign key', () => {
      const props = createMockRelationshipProps({ foreignKey: undefined });
      
      render(<ERDRelationshipConnector {...props} />);
      
      expect(screen.getByText('belongs_to')).toBeInTheDocument();
      expect(screen.queryByTestId('link-icon')).not.toBeInTheDocument();
    });

    it('handles missing cascade options', () => {
      const props = createMockRelationshipProps({ cascadeOptions: undefined });
      
      render(<ERDRelationshipConnector {...props} />);
      
      expect(screen.getByText('belongs_to')).toBeInTheDocument();
      expect(screen.queryByTestId('zap-icon')).not.toBeInTheDocument();
    });

    it('handles missing description', () => {
      const props = createMockRelationshipProps({ description: undefined });
      
      render(<ERDRelationshipConnector {...props} />);
      
      expect(screen.getByText('belongs_to')).toBeInTheDocument();
    });

    it('handles very long relationship labels', () => {
      const props = createMockRelationshipProps({
        label: 'very_long_relationship_name_that_exceeds_normal_length_limits',
      });
      
      render(<ERDRelationshipConnector {...props} />);
      
      expect(screen.getByText('very_long_relationship_name_that_exceeds_normal_length_limits')).toBeInTheDocument();
    });

    it('handles special characters in labels', () => {
      const props = createMockRelationshipProps({
        label: 'user@order#relationship',
        foreignKey: 'user_id@fk',
      });
      
      render(<ERDRelationshipConnector {...props} />);
      
      expect(screen.getByText('user@order#relationship')).toBeInTheDocument();
      expect(screen.getByText('user_id@fk')).toBeInTheDocument();
    });
  });

  describe('Relationship Types', () => {
    it('renders one-to-one relationship correctly', () => {
      const props = createMockRelationshipProps({
        relationshipType: 'ONE_TO_ONE',
        sourceEnd: createMockRelationshipEnd({ cardinality: '1' }),
        targetEnd: createMockRelationshipEnd({ cardinality: '1' }),
      });
      
      render(<ERDRelationshipConnector {...props} />);
      
      expect(screen.getByText('1')).toBeInTheDocument();
      expect(screen.getByText('1')).toBeInTheDocument();
    });

    it('renders one-to-many relationship correctly', () => {
      const props = createMockRelationshipProps({
        relationshipType: 'ONE_TO_MANY',
        sourceEnd: createMockRelationshipEnd({ cardinality: '1' }),
        targetEnd: createMockRelationshipEnd({ cardinality: 'M' }),
      });
      
      render(<ERDRelationshipConnector {...props} />);
      
      expect(screen.getByText('1')).toBeInTheDocument();
      expect(screen.getByText('M')).toBeInTheDocument();
    });

    it('renders many-to-one relationship correctly', () => {
      const props = createMockRelationshipProps({
        relationshipType: 'MANY_TO_ONE',
        sourceEnd: createMockRelationshipEnd({ cardinality: 'M' }),
        targetEnd: createMockRelationshipEnd({ cardinality: '1' }),
      });
      
      render(<ERDRelationshipConnector {...props} />);
      
      expect(screen.getByText('M')).toBeInTheDocument();
      expect(screen.getByText('1')).toBeInTheDocument();
    });

    it('renders many-to-many relationship correctly', () => {
      const props = createMockRelationshipProps({
        relationshipType: 'MANY_TO_MANY',
        sourceEnd: createMockRelationshipEnd({ cardinality: 'M' }),
        targetEnd: createMockRelationshipEnd({ cardinality: 'M' }),
        isIdentifying: false,
      });
      
      render(<ERDRelationshipConnector {...props} />);
      
      expect(screen.getByText('M')).toBeInTheDocument();
      expect(screen.getByText('M')).toBeInTheDocument();
    });
  });

  describe('Cascade Options', () => {
    it('renders different cascade options correctly', () => {
      const cascadeOptions = [
        { onDelete: 'CASCADE', onUpdate: 'CASCADE' },
        { onDelete: 'SET_NULL', onUpdate: 'SET_NULL' },
        { onDelete: 'SET_DEFAULT', onUpdate: 'SET_DEFAULT' },
        { onDelete: 'RESTRICT', onUpdate: 'RESTRICT' },
        { onDelete: 'NO_ACTION', onUpdate: 'NO_ACTION' },
      ];

      cascadeOptions.forEach((option, index) => {
        const props = createMockRelationshipProps({
          id: `rel-${index}`,
          cascadeOptions: createMockCascadeOption(option),
        });
        
        const { unmount } = render(<ERDRelationshipConnector {...props} />);
        
        expect(screen.getByText(option.onDelete === 'NO_ACTION' ? 'NO ACTION' : option.onDelete)).toBeInTheDocument();
        
        unmount();
      });
    });
  });

  describe('Cardinality Types', () => {
    it('renders all cardinality types correctly', () => {
      const cardinalities = ['0..1', '1', '0..*', '1..*', 'M', 'N'];
      
      cardinalities.forEach((cardinality, index) => {
        const props = createMockRelationshipProps({
          id: `rel-${index}`,
          sourceEnd: createMockRelationshipEnd({ cardinality: cardinality as any }),
          targetEnd: createMockRelationshipEnd({ cardinality: '1' }),
        });
        
        const { unmount } = render(<ERDRelationshipConnector {...props} />);
        
        expect(screen.getByText(cardinality)).toBeInTheDocument();
        
        unmount();
      });
    });
  });

  describe('Performance', () => {
    it('renders efficiently with complex relationships', () => {
      const props = createMockRelationshipProps({
        label: 'complex_relationship',
        foreignKey: 'complex_foreign_key',
        cascadeOptions: createMockCascadeOption(),
        description: 'A very complex relationship with many properties',
      });
      
      const startTime = performance.now();
      render(<ERDRelationshipConnector {...props} />);
      const endTime = performance.now();
      
      // Should render in under 50ms
      expect(endTime - startTime).toBeLessThan(50);
    });
  });
}); 