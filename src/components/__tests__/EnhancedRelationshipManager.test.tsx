import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { EnhancedRelationshipManager } from '../EnhancedRelationshipManager';
import { EntityNode, DomainType, LevelType } from '@/types';

// Mock the EnhancedRelationshipConnector component
vi.mock('../EnhancedRelationshipConnector', () => ({
  EnhancedRelationshipConnector: ({ id, sourceEntityName, targetEntityName }: any) => (
    <div data-testid={`relationship-${id}`}>
      {sourceEntityName} → {targetEntityName}
    </div>
  ),
  RelationshipDetailsModal: () => null
}));

describe('EnhancedRelationshipManager', () => {
  const mockEntities: EntityNode[] = [
    {
      id: 'entity-1',
      name: 'HR Strategy',
      domain: DomainType.HUMAN_RESOURCES,
      level: LevelType.STRATEGIC,
      position: { x: 100, y: 100 },
      metadata: {
        properties: {
          fkIntegrations: [
            { targetEntity: 'Strategic Plan' }
          ]
        }
      }
    } as EntityNode,
    {
      id: 'entity-2',
      name: 'Strategic Plan',
      domain: DomainType.STRATEGY,
      level: LevelType.STRATEGIC,
      position: { x: 300, y: 100 },
      metadata: {
        properties: {
          fkIntegrations: []
        }
      }
    } as EntityNode
  ];

  it('should extract relationships from entity FK Integration data', () => {
    render(
      <EnhancedRelationshipManager
        entities={mockEntities}
        isVisible={true}
      />
    );

    // Should render the relationship from HR Strategy to Strategic Plan
    expect(screen.getByTestId('relationship-rel_entity-1_entity-2')).toBeInTheDocument();
    expect(screen.getByText('HR Strategy → Strategic Plan')).toBeInTheDocument();
  });

  it('should not render when isVisible is false', () => {
    render(
      <EnhancedRelationshipManager
        entities={mockEntities}
        isVisible={false}
      />
    );

    // Should not render any relationships
    expect(screen.queryByTestId('relationship-rel_entity-1_entity-2')).not.toBeInTheDocument();
  });

  it('should handle entities without relationships', () => {
    const entitiesWithoutRelationships: EntityNode[] = [
      {
        id: 'entity-1',
        name: 'HR Strategy',
        domain: DomainType.HUMAN_RESOURCES,
        level: LevelType.STRATEGIC,
        position: { x: 100, y: 100 },
        metadata: {
          properties: {
            fkIntegrations: []
          }
        }
      } as EntityNode
    ];

    render(
      <EnhancedRelationshipManager
        entities={entitiesWithoutRelationships}
        isVisible={true}
      />
    );

    // Should not render any relationships
    expect(screen.queryByTestId(/relationship-/)).not.toBeInTheDocument();
  });

  it('should handle entities without metadata', () => {
    const entitiesWithoutMetadata: EntityNode[] = [
      {
        id: 'entity-1',
        name: 'HR Strategy',
        domain: DomainType.HUMAN_RESOURCES,
        level: LevelType.STRATEGIC,
        position: { x: 100, y: 100 }
      } as EntityNode
    ];

    render(
      <EnhancedRelationshipManager
        entities={entitiesWithoutMetadata}
        isVisible={true}
      />
    );

    // Should not render any relationships
    expect(screen.queryByTestId(/relationship-/)).not.toBeInTheDocument();
  });
}); 