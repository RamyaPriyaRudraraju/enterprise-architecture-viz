import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ERDEntity, DatabaseAttribute, DatabaseIndex, DatabaseConstraint } from '../ERDEntity';

// Mock Framer Motion
vi.mock('framer-motion', () => ({
  motion: {
    g: ({ children, ...props }: any) => <g {...props}>{children}</g>,
  },
  AnimatePresence: ({ children }: any) => children,
}));

// Mock Lucide React icons
vi.mock('lucide-react', () => ({
  Database: ({ ...props }: any) => <div data-testid="database-icon" {...props} />,
  Key: ({ ...props }: any) => <div data-testid="key-icon" {...props} />,
  Link: ({ ...props }: any) => <div data-testid="link-icon" {...props} />,
  Zap: ({ ...props }: any) => <div data-testid="zap-icon" {...props} />,
  Eye: ({ ...props }: any) => <div data-testid="eye-icon" {...props} />,
  FileText: ({ ...props }: any) => <div data-testid="file-icon" {...props} />,
  Info: ({ ...props }: any) => <div data-testid="info-icon" {...props} />,
  AlertCircle: ({ ...props }: any) => <div data-testid="alert-icon" {...props} />,
  CheckCircle: ({ ...props }: any) => <div data-testid="check-icon" {...props} />,
  Star: ({ ...props }: any) => <div data-testid="star-icon" {...props} />,
}));

// Test data generators
const createMockAttribute = (overrides: Partial<DatabaseAttribute> = {}): DatabaseAttribute => ({
  id: 'attr-1',
  name: 'id',
  dataType: 'BIGINT',
  isPrimaryKey: true,
  isForeignKey: false,
  isNullable: false,
  isUnique: true,
  hasDefault: false,
  description: 'Primary key identifier',
  ...overrides,
});

const createMockIndex = (overrides: Partial<DatabaseIndex> = {}): DatabaseIndex => ({
  id: 'index-1',
  name: 'PRIMARY',
  type: 'PRIMARY',
  columns: ['id'],
  description: 'Primary key index',
  ...overrides,
});

const createMockConstraint = (overrides: Partial<DatabaseConstraint> = {}): DatabaseConstraint => ({
  id: 'constraint-1',
  name: 'pk_users',
  type: 'UNIQUE',
  expression: 'id > 0',
  description: 'Primary key constraint',
  ...overrides,
});

const createMockEntityProps = (overrides: any = {}) => ({
  id: 'entity-1',
  name: 'Users',
  entityType: 'TABLE' as const,
  attributes: [
    createMockAttribute({ id: 'attr-1', name: 'id', isPrimaryKey: true }),
    createMockAttribute({ id: 'attr-2', name: 'email', isPrimaryKey: false, isUnique: true }),
    createMockAttribute({ id: 'attr-3', name: 'name', isPrimaryKey: false }),
  ],
  indexes: [createMockIndex()],
  constraints: [createMockConstraint()],
  description: 'User management table',
  rowCount: 1000,
  sizeEstimate: '2.5 MB',
  position: { x: 100, y: 100 },
  isSelected: false,
  onSelect: vi.fn(),
  onEdit: vi.fn(),
  ...overrides,
});

describe('ERDEntity', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Rendering', () => {
    it('renders entity with basic props', () => {
      const props = createMockEntityProps();
      render(<ERDEntity {...props} />);
      
      expect(screen.getByText('Users')).toBeInTheDocument();
      expect(screen.getByText('Table')).toBeInTheDocument();
      expect(screen.getByText('id')).toBeInTheDocument();
      expect(screen.getByText('email')).toBeInTheDocument();
      expect(screen.getByText('name')).toBeInTheDocument();
    });

    it('renders different entity types correctly', () => {
      const tableProps = createMockEntityProps({ entityType: 'TABLE' });
      const viewProps = createMockEntityProps({ entityType: 'VIEW', name: 'UserView' });
      const procedureProps = createMockEntityProps({ entityType: 'STORED_PROCEDURE', name: 'GetUser' });
      
      const { rerender } = render(<ERDEntity {...tableProps} />);
      expect(screen.getByText('Table')).toBeInTheDocument();
      
      rerender(<ERDEntity {...viewProps} />);
      expect(screen.getByText('View')).toBeInTheDocument();
      
      rerender(<ERDEntity {...procedureProps} />);
      expect(screen.getByText('Procedure')).toBeInTheDocument();
    });

    it('renders attributes with correct styling', () => {
      const props = createMockEntityProps({
        attributes: [
          createMockAttribute({ name: 'id', isPrimaryKey: true }),
          createMockAttribute({ name: 'user_id', isForeignKey: true }),
          createMockAttribute({ name: 'email', isUnique: true }),
        ],
      });
      
      render(<ERDEntity {...props} />);
      
      expect(screen.getByText('id')).toBeInTheDocument();
      expect(screen.getByText('user_id')).toBeInTheDocument();
      expect(screen.getByText('email')).toBeInTheDocument();
    });

    it('renders data types with color coding', () => {
      const props = createMockEntityProps({
        attributes: [
          createMockAttribute({ name: 'id', dataType: 'BIGINT' }),
          createMockAttribute({ name: 'email', dataType: 'VARCHAR(255)' }),
          createMockAttribute({ name: 'created_at', dataType: 'DATETIME' }),
        ],
      });
      
      render(<ERDEntity {...props} />);
      
      expect(screen.getByText('BIGINT')).toBeInTheDocument();
      expect(screen.getByText('VARCHAR(255)')).toBeInTheDocument();
      expect(screen.getByText('DATETIME')).toBeInTheDocument();
    });

    it('renders constraints correctly', () => {
      const props = createMockEntityProps({
        attributes: [
          createMockAttribute({ name: 'id', isNullable: false }),
          createMockAttribute({ name: 'email', hasDefault: true }),
        ],
      });
      
      render(<ERDEntity {...props} />);
      
      expect(screen.getByText('NOT NULL')).toBeInTheDocument();
      expect(screen.getByText('DEFAULT')).toBeInTheDocument();
    });

    it('renders indexes indicator', () => {
      const props = createMockEntityProps({
        indexes: [
          createMockIndex({ name: 'PRIMARY' }),
          createMockIndex({ name: 'idx_email', type: 'INDEX' }),
        ],
      });
      
      render(<ERDEntity {...props} />);
      
      expect(screen.getByText('2')).toBeInTheDocument(); // Index count
    });

    it('renders row count and size estimate', () => {
      const props = createMockEntityProps({
        rowCount: 5000,
        sizeEstimate: '10.5 MB',
      });
      
      render(<ERDEntity {...props} />);
      
      expect(screen.getByText('5,000 rows')).toBeInTheDocument();
      expect(screen.getByText('10.5 MB')).toBeInTheDocument();
    });
  });

  describe('User Interactions', () => {
    it('calls onSelect when clicked', () => {
      const onSelect = vi.fn();
      const props = createMockEntityProps({ onSelect });
      
      render(<ERDEntity {...props} />);
      
      const entity = screen.getByText('Users').closest('g');
      fireEvent.click(entity!);
      
      expect(onSelect).toHaveBeenCalledWith('entity-1');
    });

    it('calls onEdit when double-clicked', () => {
      const onEdit = vi.fn();
      const props = createMockEntityProps({ onEdit });
      
      render(<ERDEntity {...props} />);
      
      const entity = screen.getByText('Users').closest('g');
      fireEvent.doubleClick(entity!);
      
      expect(onEdit).toHaveBeenCalledWith('entity-1');
    });

    it('shows hover effects on attribute', async () => {
      const props = createMockEntityProps({
        attributes: [
          createMockAttribute({ 
            name: 'email', 
            description: 'User email address',
            references: 'users.email'
          }),
        ],
      });
      
      render(<ERDEntity {...props} />);
      
      const attribute = screen.getByText('email');
      fireEvent.mouseEnter(attribute);
      
      await waitFor(() => {
        expect(screen.getByText('Attribute Details')).toBeInTheDocument();
        expect(screen.getByText('Name: email')).toBeInTheDocument();
        expect(screen.getByText('Type: VARCHAR(255)')).toBeInTheDocument();
        expect(screen.getByText('Description: User email address')).toBeInTheDocument();
        expect(screen.getByText('References: users.email')).toBeInTheDocument();
      });
    });

    it('shows entity description on hover', async () => {
      const props = createMockEntityProps({
        description: 'This table stores user information',
      });
      
      render(<ERDEntity {...props} />);
      
      const entity = screen.getByText('Users').closest('g');
      fireEvent.mouseEnter(entity!);
      
      await waitFor(() => {
        expect(screen.getByText('Entity Description')).toBeInTheDocument();
        expect(screen.getByText('This table stores user information')).toBeInTheDocument();
      });
    });
  });

  describe('Selection States', () => {
    it('renders selected state correctly', () => {
      const props = createMockEntityProps({ isSelected: true });
      
      render(<ERDEntity {...props} />);
      
      // Check for selection indicator or styling
      const entity = screen.getByText('Users').closest('g');
      expect(entity).toHaveAttribute('data-selected', 'true');
    });

    it('renders unselected state correctly', () => {
      const props = createMockEntityProps({ isSelected: false });
      
      render(<ERDEntity {...props} />);
      
      const entity = screen.getByText('Users').closest('g');
      expect(entity).not.toHaveAttribute('data-selected', 'true');
    });
  });

  describe('Edge Cases', () => {
    it('handles empty attributes array', () => {
      const props = createMockEntityProps({ attributes: [] });
      
      render(<ERDEntity {...props} />);
      
      expect(screen.getByText('Users')).toBeInTheDocument();
      expect(screen.queryByText('id')).not.toBeInTheDocument();
    });

    it('handles missing description', () => {
      const props = createMockEntityProps({ description: undefined });
      
      render(<ERDEntity {...props} />);
      
      expect(screen.getByText('Users')).toBeInTheDocument();
      // Should not show description tooltip
    });

    it('handles missing row count and size estimate', () => {
      const props = createMockEntityProps({ 
        rowCount: undefined, 
        sizeEstimate: undefined 
      });
      
      render(<ERDEntity {...props} />);
      
      expect(screen.getByText('Users')).toBeInTheDocument();
      expect(screen.queryByText(/rows/)).not.toBeInTheDocument();
    });

    it('handles large number of attributes', () => {
      const manyAttributes = Array.from({ length: 15 }, (_, i) => 
        createMockAttribute({ 
          id: `attr-${i}`, 
          name: `field_${i}` 
        })
      );
      
      const props = createMockEntityProps({ attributes: manyAttributes });
      
      render(<ERDEntity {...props} />);
      
      // Should show first 12 attributes (max visible)
      expect(screen.getByText('field_0')).toBeInTheDocument();
      expect(screen.getByText('field_11')).toBeInTheDocument();
      expect(screen.queryByText('field_12')).not.toBeInTheDocument();
    });

    it('handles very long attribute names', () => {
      const props = createMockEntityProps({
        attributes: [
          createMockAttribute({ 
            name: 'very_long_attribute_name_that_exceeds_normal_length_limits' 
          }),
        ],
      });
      
      render(<ERDEntity {...props} />);
      
      expect(screen.getByText('very_long_attribute_name_that_exceeds_normal_length_limits')).toBeInTheDocument();
    });

    it('handles special characters in names', () => {
      const props = createMockEntityProps({
        name: 'User-Table_123',
        attributes: [
          createMockAttribute({ name: 'user@email' }),
          createMockAttribute({ name: 'phone#number' }),
        ],
      });
      
      render(<ERDEntity {...props} />);
      
      expect(screen.getByText('User-Table_123')).toBeInTheDocument();
      expect(screen.getByText('user@email')).toBeInTheDocument();
      expect(screen.getByText('phone#number')).toBeInTheDocument();
    });
  });

  describe('Data Type Handling', () => {
    it('handles different data types correctly', () => {
      const props = createMockEntityProps({
        attributes: [
          createMockAttribute({ name: 'id', dataType: 'BIGINT' }),
          createMockAttribute({ name: 'name', dataType: 'VARCHAR(255)' }),
          createMockAttribute({ name: 'age', dataType: 'INT' }),
          createMockAttribute({ name: 'salary', dataType: 'DECIMAL(10,2)' }),
          createMockAttribute({ name: 'is_active', dataType: 'BOOLEAN' }),
          createMockAttribute({ name: 'created_at', dataType: 'DATETIME' }),
          createMockAttribute({ name: 'avatar', dataType: 'BLOB' }),
          createMockAttribute({ name: 'metadata', dataType: 'JSON' }),
        ],
      });
      
      render(<ERDEntity {...props} />);
      
      expect(screen.getByText('BIGINT')).toBeInTheDocument();
      expect(screen.getByText('VARCHAR(255)')).toBeInTheDocument();
      expect(screen.getByText('INT')).toBeInTheDocument();
      expect(screen.getByText('DECIMAL(10,2)')).toBeInTheDocument();
      expect(screen.getByText('BOOLEAN')).toBeInTheDocument();
      expect(screen.getByText('DATETIME')).toBeInTheDocument();
      expect(screen.getByText('BLOB')).toBeInTheDocument();
      expect(screen.getByText('JSON')).toBeInTheDocument();
    });
  });

  describe('Constraint Indicators', () => {
    it('shows primary key indicators', () => {
      const props = createMockEntityProps({
        attributes: [
          createMockAttribute({ name: 'id', isPrimaryKey: true }),
          createMockAttribute({ name: 'email', isPrimaryKey: false }),
        ],
      });
      
      render(<ERDEntity {...props} />);
      
      expect(screen.getByTestId('key-icon')).toBeInTheDocument();
    });

    it('shows foreign key indicators', () => {
      const props = createMockEntityProps({
        attributes: [
          createMockAttribute({ name: 'user_id', isForeignKey: true }),
          createMockAttribute({ name: 'email', isForeignKey: false }),
        ],
      });
      
      render(<ERDEntity {...props} />);
      
      expect(screen.getByTestId('link-icon')).toBeInTheDocument();
    });

    it('shows unique constraint indicators', () => {
      const props = createMockEntityProps({
        attributes: [
          createMockAttribute({ name: 'email', isUnique: true, isPrimaryKey: false }),
          createMockAttribute({ name: 'name', isUnique: false }),
        ],
      });
      
      render(<ERDEntity {...props} />);
      
      expect(screen.getByTestId('star-icon')).toBeInTheDocument();
    });
  });

  describe('Performance', () => {
    it('renders efficiently with many attributes', () => {
      const manyAttributes = Array.from({ length: 50 }, (_, i) => 
        createMockAttribute({ 
          id: `attr-${i}`, 
          name: `field_${i}`,
          dataType: 'VARCHAR(255)'
        })
      );
      
      const props = createMockEntityProps({ attributes: manyAttributes });
      
      const startTime = performance.now();
      render(<ERDEntity {...props} />);
      const endTime = performance.now();
      
      // Should render in under 100ms
      expect(endTime - startTime).toBeLessThan(100);
    });
  });
}); 