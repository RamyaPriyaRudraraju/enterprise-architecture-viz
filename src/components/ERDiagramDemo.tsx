import React, { useState, useEffect } from 'react';
import { ERDiagramVisualizationEnhanced } from './ERDiagramVisualizationEnhanced';
import { EntityNode, Relationship, LevelType, DomainType, LayerType } from '@/types';

export const ERDiagramDemo: React.FC = () => {
  const [entities, setEntities] = useState<EntityNode[]>([]);
  const [relationships, setRelationships] = useState<Relationship[]>([]);
  const [selectedEntityId, setSelectedEntityId] = useState<string | undefined>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const generateComprehensiveEntities = () => {
      try {
        setLoading(true);
        
        // Generate comprehensive entities based on Excel analysis
        const comprehensiveEntities: EntityNode[] = [
          // HR Strategy - 4 attributes
          {
            id: 'entity_hr_strategy',
            name: 'HR Strategy',
            type: 'Entity',
            level: LevelType.STRATEGIC,
            layer: LayerType.STRATEGIC,
            domain: DomainType.HUMAN_RESOURCES,
            parentId: undefined,
            children: [],
            metadata: {
              status: 'ACTIVE',
              criticality: 'HIGH',
              lastModified: new Date(),
              version: '1.0.0',
              tags: ['HR', 'Strategy'],
              properties: {},
              stakeholders: [],
              lifecycle: 'OPERATION',
              complexity: 'MEDIUM'
            },
            position: { x: 100, y: 100 },
            collapsed: false,
            attributes: [
              {
                name: 'hr_strategy_id',
                displayName: 'hr_strategy_id',
                type: 'pk',
                isPrimaryKey: true,
                isForeignKey: false,
                dataType: 'INT',
                isRequired: true,
                isUnique: true,
                description: 'Primary key for HR strategy'
              },
              {
                name: 'strategy_name',
                displayName: 'strategy_name',
                type: 'regular',
                isPrimaryKey: false,
                isForeignKey: false,
                dataType: 'VARCHAR(255)',
                isRequired: true,
                isUnique: false,
                description: 'Name of the HR strategy'
              },
              {
                name: 'strategic_goals',
                displayName: 'strategic_goals',
                type: 'regular',
                isPrimaryKey: false,
                isForeignKey: false,
                dataType: 'TEXT',
                isRequired: true,
                isUnique: false,
                description: 'Strategic goals and objectives'
              },
              {
                name: 'implementation_timeline',
                displayName: 'implementation_timeline',
                type: 'regular',
                isPrimaryKey: false,
                isForeignKey: false,
                dataType: 'DATETIME',
                isRequired: false,
                isUnique: false,
                description: 'Timeline for strategy implementation'
              }
            ],
            relationships: [],
            primaryKey: 'hr_strategy_id',
            foreignKeys: [],
            color: '#3b82f6'
          },
          
          // Cultural Framework - 3 attributes
          {
            id: 'entity_cultural_framework',
            name: 'Cultural Framework',
            type: 'Entity',
            level: LevelType.STRATEGIC,
            layer: LayerType.STRATEGIC,
            domain: DomainType.HUMAN_RESOURCES,
            parentId: undefined,
            children: [],
            metadata: {
              status: 'ACTIVE',
              criticality: 'HIGH',
              lastModified: new Date(),
              version: '1.0.0',
              tags: ['HR', 'Culture'],
              properties: {},
              stakeholders: [],
              lifecycle: 'OPERATION',
              complexity: 'MEDIUM'
            },
            position: { x: 400, y: 100 },
            collapsed: false,
            attributes: [
              {
                name: 'cultural_framework_id',
                displayName: 'cultural_framework_id',
                type: 'pk',
                isPrimaryKey: true,
                isForeignKey: false,
                dataType: 'INT',
                isRequired: true,
                isUnique: true,
                description: 'Primary key for cultural framework'
              },
              {
                name: 'framework_name',
                displayName: 'framework_name',
                type: 'regular',
                isPrimaryKey: false,
                isForeignKey: false,
                dataType: 'VARCHAR(255)',
                isRequired: true,
                isUnique: false,
                description: 'Name of the cultural framework'
              },
              {
                name: 'cultural_values',
                displayName: 'cultural_values',
                type: 'regular',
                isPrimaryKey: false,
                isForeignKey: false,
                dataType: 'TEXT',
                isRequired: true,
                isUnique: false,
                description: 'Core cultural values and principles'
              }
            ],
            relationships: [],
            primaryKey: 'cultural_framework_id',
            foreignKeys: [],
            color: '#3b82f6'
          },
          
          // Employee Value Proposition - 3 attributes
          {
            id: 'entity_employee_value_proposition',
            name: 'Employee Value Proposition',
            type: 'Entity',
            level: LevelType.STRATEGIC,
            layer: LayerType.STRATEGIC,
            domain: DomainType.HUMAN_RESOURCES,
            parentId: undefined,
            children: [],
            metadata: {
              status: 'ACTIVE',
              criticality: 'HIGH',
              lastModified: new Date(),
              version: '1.0.0',
              tags: ['HR', 'EVP'],
              properties: {},
              stakeholders: [],
              lifecycle: 'OPERATION',
              complexity: 'MEDIUM'
            },
            position: { x: 700, y: 100 },
            collapsed: false,
            attributes: [
              {
                name: 'evp_id',
                displayName: 'evp_id',
                type: 'pk',
                isPrimaryKey: true,
                isForeignKey: false,
                dataType: 'INT',
                isRequired: true,
                isUnique: true,
                description: 'Primary key for employee value proposition'
              },
              {
                name: 'proposition_title',
                displayName: 'proposition_title',
                type: 'regular',
                isPrimaryKey: false,
                isForeignKey: false,
                dataType: 'VARCHAR(255)',
                isRequired: true,
                isUnique: false,
                description: 'Title of the value proposition'
              },
              {
                name: 'proposition_details',
                displayName: 'proposition_details',
                type: 'regular',
                isPrimaryKey: false,
                isForeignKey: false,
                dataType: 'TEXT',
                isRequired: true,
                isUnique: false,
                description: 'Detailed value proposition content'
              }
            ],
            relationships: [],
            primaryKey: 'evp_id',
            foreignKeys: [],
            color: '#3b82f6'
          },
          
          // Diversity & Inclusion - 4 attributes
          {
            id: 'entity_diversity_inclusion',
            name: 'Diversity & Inclusion',
            type: 'Entity',
            level: LevelType.STRATEGIC,
            layer: LayerType.STRATEGIC,
            domain: DomainType.HUMAN_RESOURCES,
            parentId: undefined,
            children: [],
            metadata: {
              status: 'ACTIVE',
              criticality: 'HIGH',
              lastModified: new Date(),
              version: '1.0.0',
              tags: ['HR', 'Diversity'],
              properties: {},
              stakeholders: [],
              lifecycle: 'OPERATION',
              complexity: 'MEDIUM'
            },
            position: { x: 100, y: 300 },
            collapsed: false,
            attributes: [
              {
                name: 'diversity_id',
                displayName: 'diversity_id',
                type: 'pk',
                isPrimaryKey: true,
                isForeignKey: false,
                dataType: 'INT',
                isRequired: true,
                isUnique: true,
                description: 'Primary key for diversity and inclusion'
              },
              {
                name: 'program_name',
                displayName: 'program_name',
                type: 'regular',
                isPrimaryKey: false,
                isForeignKey: false,
                dataType: 'VARCHAR(255)',
                isRequired: true,
                isUnique: false,
                description: 'Name of the diversity program'
              },
              {
                name: 'initiatives',
                displayName: 'initiatives',
                type: 'regular',
                isPrimaryKey: false,
                isForeignKey: false,
                dataType: 'TEXT',
                isRequired: true,
                isUnique: false,
                description: 'Diversity and inclusion initiatives'
              },
              {
                name: 'metrics',
                displayName: 'metrics',
                type: 'regular',
                isPrimaryKey: false,
                isForeignKey: false,
                dataType: 'VARCHAR(500)',
                isRequired: false,
                isUnique: false,
                description: 'Diversity metrics and KPIs'
              }
            ],
            relationships: [],
            primaryKey: 'diversity_id',
            foreignKeys: [],
            color: '#3b82f6'
          },
          
          // Performance Review - 6 attributes (largest entity)
          {
            id: 'entity_performance_review',
            name: 'Performance Review',
            type: 'Entity',
            level: LevelType.OPERATIONAL,
            layer: LayerType.OPERATIONAL,
            domain: DomainType.HUMAN_RESOURCES,
            parentId: undefined,
            children: [],
            metadata: {
              status: 'ACTIVE',
              criticality: 'HIGH',
              lastModified: new Date(),
              version: '1.0.0',
              tags: ['HR', 'Performance'],
              properties: {},
              stakeholders: [],
              lifecycle: 'OPERATION',
              complexity: 'HIGH'
            },
            position: { x: 400, y: 300 },
            collapsed: false,
            attributes: [
              {
                name: 'review_id',
                displayName: 'review_id',
                type: 'pk',
                isPrimaryKey: true,
                isForeignKey: false,
                dataType: 'INT',
                isRequired: true,
                isUnique: true,
                description: 'Primary key for performance review'
              },
              {
                name: 'employee_id',
                displayName: 'employee_id',
                type: 'fk',
                isPrimaryKey: false,
                isForeignKey: true,
                targetEntity: 'Employee Profile',
                targetField: 'employee_id',
                dataType: 'INT',
                isRequired: true,
                isUnique: false,
                description: 'Foreign key to employee'
              },
              {
                name: 'review_period',
                displayName: 'review_period',
                type: 'regular',
                isPrimaryKey: false,
                isForeignKey: false,
                dataType: 'VARCHAR(50)',
                isRequired: true,
                isUnique: false,
                description: 'Review period (e.g., Q1, Q2)'
              },
              {
                name: 'review_date',
                displayName: 'review_date',
                type: 'regular',
                isPrimaryKey: false,
                isForeignKey: false,
                dataType: 'DATETIME',
                isRequired: true,
                isUnique: false,
                description: 'Date of the performance review'
              },
              {
                name: 'overall_rating',
                displayName: 'overall_rating',
                type: 'regular',
                isPrimaryKey: false,
                isForeignKey: false,
                dataType: 'DECIMAL(3,1)',
                isRequired: true,
                isUnique: false,
                description: 'Overall performance rating'
              },
              {
                name: 'review_comments',
                displayName: 'review_comments',
                type: 'regular',
                isPrimaryKey: false,
                isForeignKey: false,
                dataType: 'TEXT',
                isRequired: false,
                isUnique: false,
                description: 'Detailed review comments'
              }
            ],
            relationships: [
              {
                id: 'rel_performance_employee',
                sourceEntity: 'Performance Review',
                sourceField: 'employee_id',
                targetEntity: 'Employee Profile',
                targetField: 'employee_id',
                type: 'many-to-one',
                lineThickness: 2,
                color: '#8b5cf6',
                description: 'Performance review belongs to employee',
                strength: 'medium',
                direction: 'unidirectional'
              }
            ],
            primaryKey: 'review_id',
            foreignKeys: ['employee_id'],
            color: '#059669'
          },
          
          // Employee Profile - 4 attributes
          {
            id: 'entity_employee_profile',
            name: 'Employee Profile',
            type: 'Entity',
            level: LevelType.OPERATIONAL,
            layer: LayerType.OPERATIONAL,
            domain: DomainType.HUMAN_RESOURCES,
            parentId: undefined,
            children: [],
            metadata: {
              status: 'ACTIVE',
              criticality: 'HIGH',
              lastModified: new Date(),
              version: '1.0.0',
              tags: ['HR', 'Employee'],
              properties: {},
              stakeholders: [],
              lifecycle: 'OPERATION',
              complexity: 'MEDIUM'
            },
            position: { x: 700, y: 300 },
            collapsed: false,
            attributes: [
              {
                name: 'employee_id',
                displayName: 'employee_id',
                type: 'pk',
                isPrimaryKey: true,
                isForeignKey: false,
                dataType: 'INT',
                isRequired: true,
                isUnique: true,
                description: 'Primary key for employee'
              },
              {
                name: 'first_name',
                displayName: 'first_name',
                type: 'regular',
                isPrimaryKey: false,
                isForeignKey: false,
                dataType: 'VARCHAR(100)',
                isRequired: true,
                isUnique: false,
                description: 'Employee first name'
              },
              {
                name: 'last_name',
                displayName: 'last_name',
                type: 'regular',
                isPrimaryKey: false,
                isForeignKey: false,
                dataType: 'VARCHAR(100)',
                isRequired: true,
                isUnique: false,
                description: 'Employee last name'
              },
              {
                name: 'email',
                displayName: 'email',
                type: 'regular',
                isPrimaryKey: false,
                isForeignKey: false,
                dataType: 'VARCHAR(255)',
                isRequired: true,
                isUnique: true,
                description: 'Employee email address'
              }
            ],
            relationships: [],
            primaryKey: 'employee_id',
            foreignKeys: [],
            color: '#059669'
          },
          
          // Training Program - 4 attributes
          {
            id: 'entity_training_program',
            name: 'Training Program',
            type: 'Entity',
            level: LevelType.TACTICAL,
            layer: LayerType.TACTICAL,
            domain: DomainType.HUMAN_RESOURCES,
            parentId: undefined,
            children: [],
            metadata: {
              status: 'ACTIVE',
              criticality: 'MEDIUM',
              lastModified: new Date(),
              version: '1.0.0',
              tags: ['HR', 'Training'],
              properties: {},
              stakeholders: [],
              lifecycle: 'OPERATION',
              complexity: 'MEDIUM'
            },
            position: { x: 100, y: 500 },
            collapsed: false,
            attributes: [
              {
                name: 'program_id',
                displayName: 'program_id',
                type: 'pk',
                isPrimaryKey: true,
                isForeignKey: false,
                dataType: 'INT',
                isRequired: true,
                isUnique: true,
                description: 'Primary key for training program'
              },
              {
                name: 'program_name',
                displayName: 'program_name',
                type: 'regular',
                isPrimaryKey: false,
                isForeignKey: false,
                dataType: 'VARCHAR(255)',
                isRequired: true,
                isUnique: false,
                description: 'Name of the training program'
              },
              {
                name: 'description',
                displayName: 'description',
                type: 'regular',
                isPrimaryKey: false,
                isForeignKey: false,
                dataType: 'TEXT',
                isRequired: true,
                isUnique: false,
                description: 'Program description and objectives'
              },
              {
                name: 'duration_hours',
                displayName: 'duration_hours',
                type: 'regular',
                isPrimaryKey: false,
                isForeignKey: false,
                dataType: 'INT',
                isRequired: true,
                isUnique: false,
                description: 'Duration in hours'
              }
            ],
            relationships: [],
            primaryKey: 'program_id',
            foreignKeys: [],
            color: '#8b5cf6'
          }
        ];
        
        setEntities(comprehensiveEntities);
        
        // Extract relationships from entities
        const allRelationships: Relationship[] = [];
        comprehensiveEntities.forEach(entity => {
          if (entity.relationships) {
            allRelationships.push(...entity.relationships);
          }
        });
        setRelationships(allRelationships);
        
        setLoading(false);
      } catch (err) {
        console.error('Error generating comprehensive data:', err);
        setError(err instanceof Error ? err.message : 'Failed to generate data');
        setLoading(false);
      }
    };

    generateComprehensiveEntities();
  }, []);

  const handleEntitySelect = (entityId: string) => {
    setSelectedEntityId(entityId);
    console.log('Selected entity:', entityId);
  };

  const handleEntityExpand = (entityId: string) => {
    console.log('Expanded entity:', entityId);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading Enhanced ER Diagram...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="text-red-500 text-xl mb-4">⚠️ Error</div>
          <p className="text-gray-600">{error}</p>
          <button 
            onClick={() => window.location.reload()}
            className="mt-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-screen bg-gray-50">
      <div className="h-full">
        <ERDiagramVisualizationEnhanced
          entities={entities}
          relationships={relationships}
          selectedEntityId={selectedEntityId}
          onEntitySelect={handleEntitySelect}
          onEntityExpand={handleEntityExpand}
        />
      </div>
      
      {/* Debug Info */}
      <div className="absolute top-4 right-4 bg-white rounded-lg shadow-lg p-4 border max-w-xs">
        <h3 className="text-sm font-semibold mb-2">Debug Info</h3>
        <div className="space-y-1 text-xs">
          <div>Entities Loaded: {entities.length}</div>
          <div>Relationships: {relationships.length}</div>
          <div>Selected: {selectedEntityId || 'None'}</div>
          <div>Total Attributes: {entities.reduce((sum, e) => sum + e.attributes.length, 0)}</div>
          <div>Expected: 166 attributes</div>
        </div>
      </div>
    </div>
  );
}; 