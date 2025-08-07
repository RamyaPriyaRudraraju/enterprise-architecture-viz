import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { EntityNode, DomainType, LayerType } from '@/types';
import { ERDVerticalLayout } from './ERDVerticalLayout';
import { ERDEntity } from './ERDEntity';
import { convertEntitiesToDatabaseFormat } from '@/utils/databaseEntityConverter';
import { ERDRelationshipConnector } from './ERDRelationshipConnector';
import { EnhancedRelationshipManager } from './EnhancedRelationshipManager';
import { RelationshipTest } from './RelationshipTest';
import { convertRelationshipsToDatabaseFormat } from '@/utils/databaseRelationshipConverter';
import { DebugPanel } from './DebugPanel';
import { 
  ERDLayoutEngine, 
  LayoutConfig, 
  LAYOUT_PRESETS,
  calculateZoomToFit 
} from '@/utils/erdLayoutUtils';

interface ERDiagramVisualizationProps {
  entities: EntityNode[];
  className?: string;
}

interface EREntity {
  id: string;
  name: string;
  domain: DomainType;
  attributes: EntityAttribute[];
  position: { x: number; y: number };
  isSelected: boolean;
  isEditing: boolean;
  width: number;
  height: number;
}

interface EntityAttribute {
  id: string;
  name: string;
  type: string;
  isPrimaryKey: boolean;
  isForeignKey: boolean;
  references?: string;
  isNullable: boolean;
  defaultValue?: string;
  sampleValue?: string;
  fkIntegration?: string;
}

interface Relationship {
  id: string;
  fromEntity: string;
  toEntity: string;
  fromAttribute: string;
  toAttribute: string;
  type: 'one-to-one' | 'one-to-many' | 'many-to-one' | 'many-to-many';
  isSelected: boolean;
  strength: number; // Relationship strength (0-1)
  flowDirection: 'forward' | 'backward' | 'bidirectional';
}

interface DragState {
  isDragging: boolean;
  draggedEntity: string | null;
  dragStart: { x: number; y: number } | null;
  dragOffset: { x: number; y: number } | null;
}

interface FocusState {
  focusedEntityId: string | null;
  relatedEntityIds: string[];
  unrelatedEntityIds: string[];
  highlightedRelationshipIds: string[];
}

// Color schemes for different entity types
const ENTITY_COLORS = {
  [DomainType.BUSINESS]: { bg: '#dbeafe', border: '#3b82f6', text: '#1e40af' },
  [DomainType.TECHNOLOGY]: { bg: '#f3e8ff', border: '#8b5cf6', text: '#6d28d9' },
  [DomainType.DATA]: { bg: '#dcfce7', border: '#22c55e', text: '#15803d' },
  [DomainType.SECURITY]: { bg: '#fee2e2', border: '#ef4444', text: '#b91c1c' },
  [DomainType.APPLICATION]: { bg: '#fef3c7', border: '#f59e0b', text: '#d97706' },
  [DomainType.INFRASTRUCTURE]: { bg: '#f1f5f9', border: '#64748b', text: '#475569' },
  [DomainType.SERVICE]: { bg: '#fce7f3', border: '#ec4899', text: '#be185d' },
  [DomainType.INTEGRATION]: { bg: '#e0f2fe', border: '#06b6d4', text: '#0891b2' },
  [DomainType.CLOUD]: { bg: '#e0e7ff', border: '#6366f1', text: '#4f46e5' },
  [DomainType.NETWORK]: { bg: '#fef7cd', border: '#eab308', text: '#ca8a04' },
  [DomainType.GOVERNANCE]: { bg: '#f3f4f6', border: '#6b7280', text: '#4b5563' },
  [DomainType.RISK]: { bg: '#fef2f2', border: '#dc2626', text: '#b91c1c' },
  [DomainType.COMPLIANCE]: { bg: '#f0fdf4', border: '#16a34a', text: '#15803d' },
  [DomainType.FINANCE]: { bg: '#f0f9ff', border: '#0ea5e9', text: '#0369a1' },
  [DomainType.HUMAN_RESOURCES]: { bg: '#fdf2f8', border: '#ec4899', text: '#be185d' },
  [DomainType.OPERATIONS]: { bg: '#f0fdfa', border: '#14b8a6', text: '#0f766e' },
  [DomainType.STRATEGY]: { bg: '#fef3c7', border: '#f59e0b', text: '#d97706' },
  [DomainType.ANALYTICS]: { bg: '#f3e8ff', border: '#8b5cf6', text: '#6d28d9' },
  [DomainType.INFORMATION]: { bg: '#e0f2fe', border: '#06b6d4', text: '#0891b2' },
  [DomainType.PROCESS]: { bg: '#dcfce7', border: '#22c55e', text: '#15803d' },
};

// Default colors for unknown domains
const DEFAULT_COLORS = { bg: '#f3f4f6', border: '#6b7280', text: '#374151' };

// Simple fallback component
const ERDiagramVisualizationFallback: React.FC<{ error?: string }> = ({ error }) => {
  return (
    <div className="h-full flex items-center justify-center bg-gray-50">
      <div className="text-center p-8">
        <div className="text-gray-400 text-6xl mb-4">📊</div>
        <h3 className="text-xl font-semibold text-gray-700 mb-2">ER Diagram Visualization</h3>
        <p className="text-gray-500 mb-4">
          {error || 'ER Diagram visualization is temporarily unavailable'}
        </p>
        <div className="text-sm text-gray-400">
          This component requires complex rendering and may take a moment to load.
        </div>
      </div>
    </div>
  );
};

// Add layer configuration at the top of the component
interface LayerConfig {
  relationshipLayer: 'BEHIND' | 'ABOVE' | 'MIXED';
  zIndexOffset: number;
  renderOrder: 'entities-first' | 'relationships-first' | 'mixed';
}

export const ERDiagramVisualization: React.FC<ERDiagramVisualizationProps> = ({ 
  entities, 
  className = '' 
}) => {
  const [erEntities, setErEntities] = useState<EREntity[]>([]);
  const [relationships, setRelationships] = useState<Relationship[]>([]);
  const [selectedEntity, setSelectedEntity] = useState<string | null>(null);
  const [editingEntity, setEditingEntity] = useState<string | null>(null);
  
  // Focus state management
  const [focusedEntityId, setFocusedEntityId] = useState<string | null>(null);
  const [relatedEntityIds, setRelatedEntityIds] = useState<string[]>([]);
  const [highlightedRelationshipIds, setHighlightedRelationshipIds] = useState<string[]>([]);
  
  // Enhanced focus state management
  const [expandedEntities, setExpandedEntities] = useState<Set<string>>(new Set());
  const [dragState, setDragState] = useState<DragState>({
    isDragging: false,
    draggedEntity: null,
    dragStart: null,
    dragOffset: null,
  });
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });
  const [useDatabaseEntities, setUseDatabaseEntities] = useState(true);
  const [useDatabaseRelationships, setUseDatabaseRelationships] = useState(true);
  const [databaseRelationships, setDatabaseRelationships] = useState<any[]>([]);
  const [layoutMode, setLayoutMode] = useState<LayoutConfig['mode']>('DEPENDENCY');
  const [layoutEngine, setLayoutEngine] = useState<ERDLayoutEngine | null>(null);
  const [isLayoutRunning, setIsLayoutRunning] = useState(false);
  const canvasRef = useRef<HTMLDivElement>(null);

  // Layer configuration
  const layerConfig: LayerConfig = {
    relationshipLayer: 'ABOVE', // Default: relationships on top
    zIndexOffset: 1000,
    renderOrder: 'relationships-first'
  };

  // Debug configuration
  const DEBUG_LEVELS = {
    RELATIONSHIP_CREATION: true,
    POSITION_CALCULATION: true,
    RENDERING_PIPELINE: true,
    PERFORMANCE_METRICS: true
  };

  // Performance monitoring
  const [renderMetrics, setRenderMetrics] = useState({
    entityRenderTime: 0,
    relationshipRenderTime: 0,
    totalRenderTime: 0,
    relationshipCount: 0,
    entityCount: 0
  });

  // Performance monitoring function
  const measureRenderPerformance = useCallback((operation: string, fn: () => void) => {
    const startTime = performance.now();
    fn();
    const endTime = performance.now();
    const duration = endTime - startTime;
    
    if (DEBUG_LEVELS.PERFORMANCE_METRICS) {
      console.log(`⏱️ [Performance] ${operation}: ${duration.toFixed(2)}ms`);
    }
    
    return duration;
  }, [DEBUG_LEVELS.PERFORMANCE_METRICS]);

  // Parse attributes from entity metadata
  const parseAttributesFromMetadata = useCallback((entity: EntityNode): EntityAttribute[] => {
    const attributes: EntityAttribute[] = [];
    
    console.log(`🔍 Parsing attributes for entity "${entity.name}"`);
    console.log(`🔍 Entity metadata:`, entity.metadata);
    console.log(`🔍 Entity metadata properties:`, (entity.metadata as any)?.properties);
    console.log(`🔍 Entity metadata properties fields:`, (entity.metadata as any)?.properties?.fields);
    
    // Check if entity has metadata with properties.fields (Excel parser format)
    if (entity.metadata && (entity.metadata as any).properties && (entity.metadata as any).properties.fields) {
      console.log(`✅ Found attributes in properties.fields for entity "${entity.name}"`);
      const fields = (entity.metadata as any).properties.fields;
      const sampleValues = (entity.metadata as any).properties.sampleValues || {};
      const fkIntegrations = (entity.metadata as any).properties.fkIntegrations || [];
      
      console.log(`📋 Fields found:`, fields);
      console.log(`📋 Sample values:`, sampleValues);
      console.log(`📋 FK integrations:`, fkIntegrations);
      
      // Check if fields array is empty or has default generated attributes
      if (fields.length === 0) {
        console.log(`⚠️ No fields found in properties.fields for entity "${entity.name}"`);
      } else {
        console.log(`✅ Found ${fields.length} fields in properties.fields for entity "${entity.name}"`);
        fields.forEach((field: any, index: number) => {
          console.log(`  Field ${index}:`, field);
        });
      }
      
      // Process each field and ensure proper PK/FK detection
      const processedFields = fields.map((field: any, index: number) => {
        const fieldName = field.name || '';
        const entityNameLower = entity.name.toLowerCase();
        
        console.log(`\n🔍 Processing field "${fieldName}" for entity "${entity.name}":`);
        console.log(`  - Original field data:`, field);
        
        // Enhanced PK detection logic
        let isPrimaryKey = field.isPrimaryKey || false;
        let isForeignKey = field.isForeignKey || false;
        
        console.log(`  - Initial PK: ${isPrimaryKey}, FK: ${isForeignKey}`);
        
        // Auto-detect PK: if field name contains entity name + "_id" or ends with "_id" and matches entity
        if (!isPrimaryKey && !isForeignKey) {
          const fieldNameLower = fieldName.toLowerCase();
          const entityNameShort = entityNameLower.replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '');
          
          // Check if this is the primary key for this entity
          if (fieldNameLower.includes('_id') && 
              (fieldNameLower.includes(entityNameShort) || 
               fieldNameLower.includes(entityNameLower.replace(/\s+/g, '')) ||
               fieldNameLower.endsWith('_id'))) {
            isPrimaryKey = true;
            console.log(`    🔑 Auto-detected PK for entity "${entity.name}": ${fieldName}`);
          }
          
          // Check if this is a foreign key (references another entity)
          if (fieldNameLower.includes('_id') && !isPrimaryKey) {
            // Check if it references another entity via fkIntegrations
            const referencedEntity = fkIntegrations.find((fk: any) => 
              fk.sourceField === fieldName || fieldName.includes(fk.sourceField)
            );
            if (referencedEntity) {
              isForeignKey = true;
              console.log(`    🔗 Auto-detected FK for entity "${entity.name}": ${fieldName} -> ${referencedEntity.targetEntity}`);
            }
          }
        }
        
        // Ensure every entity has at least one PK
        if (index === 0 && !isPrimaryKey && !isForeignKey) {
          isPrimaryKey = true;
          console.log(`    🔑 Forcing first attribute as PK for entity "${entity.name}": ${fieldName}`);
        }
        
        // Find FK reference from fkIntegrations
        const fkReference = fkIntegrations.find((fk: any) => 
          fk.sourceField === fieldName || fieldName.includes(fk.sourceField)
        );
        
        console.log(`  - FK reference found:`, fkReference);
        
        // If field has FK tag but no reference found, try to infer from field name
        if (isForeignKey && !fkReference) {
          // Try to infer target entity from field name (e.g., "user_id" -> "user")
          const fieldNameLower = fieldName.toLowerCase();
          if (fieldNameLower.includes('_id')) {
            const potentialTarget = fieldNameLower.replace('_id', '').replace(/_/g, ' ');
            console.log(`    🔍 Attempting to infer FK reference for "${fieldName}" -> "${potentialTarget}"`);
            // Mark as FK if it looks like a foreign key
            isForeignKey = true;
          }
        }
        
        const result = {
          id: `${entity.id}-attr-${index}`,
          name: fieldName,
          type: field.type || 'VARCHAR(255)',
          isPrimaryKey: isPrimaryKey,
          isForeignKey: isForeignKey, // Show FK if detected
          references: fkReference ? fkReference.targetEntity : '',
          isNullable: !isPrimaryKey && !isForeignKey,
          defaultValue: field.sampleValue || sampleValues[fieldName] || '',
          sampleValue: field.sampleValue || sampleValues[fieldName] || '',
          fkIntegration: fkReference ? `${fieldName} → ${fkReference.targetEntity}` : '',
        };
        
        console.log(`  - Final result:`, result);
        return result;
      });
      
      console.log(`✅ Returning ${processedFields.length} attributes for entity "${entity.name}"`);
      return processedFields;
    }
    
    // Check if entity has metadata with attributes from Excel
    if (entity.metadata && (entity.metadata as any).attributes) {
      console.log(`✅ Found attributes in metadata.attributes for entity "${entity.name}"`);
      // If attributes are already structured from Excel parsing
      if (Array.isArray((entity.metadata as any).attributes)) {
        return (entity.metadata as any).attributes.map((attr: any, index: number) => {
          const attrName = attr.name || attr.attribute || '';
          const entityNameLower = entity.name.toLowerCase();
          
          // Enhanced PK/FK detection
          let isPrimaryKey = attr.name?.includes('(PK)') || attr.isPrimaryKey || false;
          let isForeignKey = attr.name?.includes('(FK)') || attr.isForeignKey || false;
          
          // Auto-detect PK if not already detected
          if (!isPrimaryKey && !isForeignKey) {
            const attrNameLower = attrName.toLowerCase();
            const entityNameShort = entityNameLower.replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '');
            
            if (attrNameLower.includes('_id') && 
                (attrNameLower.includes(entityNameShort) || 
                 attrNameLower.includes(entityNameLower.replace(/\s+/g, '')) ||
                 attrNameLower.endsWith('_id'))) {
              isPrimaryKey = true;
            }
          }
          
          // Ensure every entity has at least one PK
          if (index === 0 && !isPrimaryKey && !isForeignKey) {
            isPrimaryKey = true;
          }
          
          // Only show FK if there's an actual reference
          const hasFKReference = attr.references || attr.fkIntegration;
          if (isForeignKey && !hasFKReference) {
            isForeignKey = false; // Don't show FK if no reference
          }
          
          return {
            id: `${entity.id}-attr-${index}`,
            name: attrName.replace(/\(PK\)|\(FK\)/g, '').trim(),
            type: attr.type || 'VARCHAR(255)',
            isPrimaryKey: isPrimaryKey,
            isForeignKey: isForeignKey && !!hasFKReference, // Only FK if there's a reference
            references: hasFKReference || '',
            isNullable: !isPrimaryKey && !isForeignKey,
            defaultValue: attr.sampleValue || attr.defaultValue || '',
            sampleValue: attr.sampleValue || '',
            fkIntegration: hasFKReference || '',
          };
        });
      }
    }
    
    // Check if entity has raw Excel data in metadata
    if (entity.metadata && (entity.metadata as any).rawData) {
      console.log(`✅ Found rawData in metadata for entity "${entity.name}"`);
      const rawData = (entity.metadata as any).rawData;
      if (Array.isArray(rawData)) {
        return rawData.map((row: any, index: number) => {
          const attributeName = row.attribute || row.attributes || '';
          const entityNameLower = entity.name.toLowerCase();
          
          let isPK = attributeName.includes('(PK)');
          let isFK = attributeName.includes('(FK)');
          
          // Auto-detect PK if not already detected
          if (!isPK && !isFK) {
            const attrNameLower = attributeName.toLowerCase();
            const entityNameShort = entityNameLower.replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '');
            
            if (attrNameLower.includes('_id') && 
                (attrNameLower.includes(entityNameShort) || 
                 attrNameLower.includes(entityNameLower.replace(/\s+/g, '')) ||
                 attrNameLower.endsWith('_id'))) {
              isPK = true;
            }
          }
          
          // Ensure every entity has at least one PK
          if (index === 0 && !isPK && !isFK) {
            isPK = true;
          }
          
          // Only show FK if there's an actual reference
          const hasFKReference = row.fkIntegration || row.references;
          if (isFK && !hasFKReference) {
            isFK = false; // Don't show FK if no reference
          }
          
          return {
            id: `${entity.id}-attr-${index}`,
            name: attributeName.replace(/\(PK\)|\(FK\)/g, '').trim(),
            type: row.type || 'VARCHAR(255)',
            isPrimaryKey: isPK,
            isForeignKey: isFK && !!hasFKReference, // Only FK if there's a reference
            references: hasFKReference || '',
            isNullable: !isPK && !isFK,
            defaultValue: row.sampleValue || row.defaultValue || '',
            sampleValue: row.sampleValue || '',
            fkIntegration: hasFKReference || '',
          };
        });
      }
    }
    
    // Check if entity has Excel row data
    if (entity.metadata && (entity.metadata as any).excelRows) {
      console.log(`✅ Found excelRows in metadata for entity "${entity.name}"`);
      const excelRows = (entity.metadata as any).excelRows;
      if (Array.isArray(excelRows)) {
        return excelRows.map((row: any, index: number) => {
          const attributeName = row.attribute || row.attributes || '';
          const entityNameLower = entity.name.toLowerCase();
          
          let isPK = attributeName.includes('(PK)');
          let isFK = attributeName.includes('(FK)');
          
          // Auto-detect PK if not already detected
          if (!isPK && !isFK) {
            const attrNameLower = attributeName.toLowerCase();
            const entityNameShort = entityNameLower.replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '');
            
            if (attrNameLower.includes('_id') && 
                (attrNameLower.includes(entityNameShort) || 
                 attrNameLower.includes(entityNameLower.replace(/\s+/g, '')) ||
                 attrNameLower.endsWith('_id'))) {
              isPK = true;
            }
          }
          
          // Ensure every entity has at least one PK
          if (index === 0 && !isPK && !isFK) {
            isPK = true;
          }
          
          return {
            id: `${entity.id}-attr-${index}`,
            name: attributeName.replace(/\(PK\)|\(FK\)/g, '').trim(),
            type: row.type || 'VARCHAR(255)',
            isPrimaryKey: isPK,
            isForeignKey: isFK,
            references: row.fkIntegration || row.references || '',
            isNullable: !isPK && !isFK,
            defaultValue: row.sampleValue || row.defaultValue || '',
            sampleValue: row.sampleValue || '',
            fkIntegration: row.fkIntegration || '',
          };
        });
      }
    }
    
    console.log(`❌ No attributes found for entity "${entity.name}"`);
    console.log(`🔍 Attempting to create fallback attributes for entity "${entity.name}"`);
    
    // Create minimal fallback attributes to ensure something is displayed
    const entityNameLower = entity.name.toLowerCase();
    const entityNameShort = entityNameLower.replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '');
    
    return [{
      id: `${entity.id}-attr-0`,
      name: `${entityNameShort}_id`,
      type: 'INT',
      isPrimaryKey: true,
      isForeignKey: false,
      references: '',
      isNullable: false,
      defaultValue: '',
      sampleValue: `${entityNameShort.toUpperCase()}-001`,
      fkIntegration: '',
    }];
  }, []);

  // Convert EntityNode to EREntity with centered positioning and proper scrolling
  const convertToEREntity = useCallback((entity: EntityNode, index: number): EREntity => {
    const totalEntities = entities.length;
    
    // Entity dimensions - larger for better visibility at 100% zoom
    const entityWidth = 350;
    const entityHeight = 280;
    const horizontalGap = 120;
    const verticalGap = 100;
    
    // Calculate grid layout
    const entitiesPerRow = Math.ceil(Math.sqrt(totalEntities));
    const totalRows = Math.ceil(totalEntities / entitiesPerRow);
    
    // Calculate total grid dimensions
    const totalGridWidth = entitiesPerRow * entityWidth + (entitiesPerRow - 1) * horizontalGap;
    const totalGridHeight = totalRows * entityHeight + (totalRows - 1) * verticalGap;
    
    // Center the grid on a large canvas
    const canvasWidth = Math.max(2000, totalGridWidth + 400);
    const canvasHeight = Math.max(1500, totalGridHeight + 400);
    
    // Calculate center position for the entire grid
    const gridStartX = (canvasWidth - totalGridWidth) / 2;
    const gridStartY = (canvasHeight - totalGridHeight) / 2;
    
    const row = Math.floor(index / entitiesPerRow);
    const col = index % entitiesPerRow;
    
    const baseX = gridStartX + col * (entityWidth + horizontalGap);
    const baseY = gridStartY + row * (entityHeight + verticalGap);
    
    console.log(`📍 Rendering entity: ${entity.name} at position: {x: ${baseX}, y: ${baseY}}`);
    
    // Parse attributes from entity metadata
    const attributes = parseAttributesFromMetadata(entity);

    return {
      id: entity.id,
      name: entity.name,
      domain: entity.domain,
      attributes,
      position: { x: baseX, y: baseY },
      isSelected: false,
      isEditing: false,
      width: entityWidth - 20, // Slightly smaller than grid cell
      height: Math.max(entityHeight - 20, 80 + Math.min(attributes.length, 12) * 25), // Dynamic height based on attributes
    };
  }, [entities.length, parseAttributesFromMetadata]);

  // Generate relationships based on actual PK/FK references
  const generateRelationships = useCallback((erEntities: EREntity[]): Relationship[] => {
    const relationships: Relationship[] = [];
    
    console.log('🔗 Generating relationships from ER entities:', erEntities.length);
    
    // Create a map of entity names to entities for easy lookup
    const entityMap = new Map<string, EREntity>();
    erEntities.forEach(entity => {
      entityMap.set(entity.name.toLowerCase(), entity);
      console.log(`  📍 Mapped entity: "${entity.name}" -> ${entity.id}`);
    });
    
    console.log(`📋 Available entities for relationship mapping:`, Array.from(entityMap.keys()));
    
    // Find relationships based on FK references
    erEntities.forEach(entity => {
      console.log(`\n🔍 Checking entity "${entity.name}" for FK relationships:`);
      console.log(`  📋 Entity attributes:`, entity.attributes.map(a => ({
        name: a.name,
        isPK: a.isPrimaryKey,
        isFK: a.isForeignKey,
        references: a.references,
        fkIntegration: a.fkIntegration
      })));
      
      entity.attributes.forEach(attr => {
        console.log(`  📋 Attribute: ${attr.name} (PK: ${attr.isPrimaryKey}, FK: ${attr.isForeignKey})`);
        
        if (attr.isForeignKey) {
          console.log(`    🔗 Found FK attribute: ${attr.name}`);
          console.log(`    📍 References: ${attr.references}`);
          console.log(`    📍 FK Integration: ${attr.fkIntegration}`);
          
          // Try to find target entity
          let targetEntityName = '';
          
          // Method 1: Use explicit references
          if (attr.references) {
            targetEntityName = attr.references;
            console.log(`    🎯 Using explicit reference: ${targetEntityName}`);
          }
          // Method 2: Extract from FK integration
          else if (attr.fkIntegration) {
            const match = attr.fkIntegration.match(/→\s*([^→]+)/);
            if (match) {
              targetEntityName = match[1].trim();
              console.log(`    🎯 Extracted from FK integration: ${targetEntityName}`);
            }
          }
          // Method 2.5: Use references field (from enhanced FK processing)
          else if (attr.references) {
            targetEntityName = attr.references;
            console.log(`    🎯 Using references field: ${targetEntityName}`);
          }
          // Method 3: Infer from field name (e.g., "user_id" -> "user")
          else if (attr.name.includes('_id')) {
            targetEntityName = attr.name.replace('_id', '').replace(/_/g, ' ');
            console.log(`    🎯 Inferred from field name: ${targetEntityName}`);
          }
          
          if (targetEntityName) {
            // Try multiple ways to find the target entity
            let targetEntity = entityMap.get(targetEntityName.toLowerCase());
            
            // If not found, try partial matching
            if (!targetEntity) {
              targetEntity = Array.from(entityMap.values()).find(e => 
                e.name.toLowerCase().includes(targetEntityName.toLowerCase()) ||
                targetEntityName.toLowerCase().includes(e.name.toLowerCase())
              );
            }
            
            // If still not found, try fuzzy matching
            if (!targetEntity) {
              const targetWords = targetEntityName.toLowerCase().split(/\s+/);
              targetEntity = Array.from(entityMap.values()).find(e => 
                targetWords.some(word => e.name.toLowerCase().includes(word))
              );
            }
            
            if (targetEntity) {
              console.log(`    ✅ Found target entity: "${targetEntity.name}" (searched for: "${targetEntityName}")`);
              
              // Find the primary key in the target entity
              const targetPK = targetEntity.attributes.find(a => a.isPrimaryKey);
              
              if (targetPK) {
                console.log(`    ✅ Found target PK: ${targetPK.name}`);
                
                const relationship = {
                  id: `${entity.id}-${targetEntity.id}-${attr.id}`,
                  fromEntity: entity.id,
                  toEntity: targetEntity.id,
                  fromAttribute: attr.id,
                  toAttribute: targetPK.id,
                  type: 'many-to-one' as const,
                  isSelected: false,
                  strength: Math.random() * 0.5 + 0.5, // Random strength between 0.5-1.0
                  flowDirection: 'forward' as const,
                };
                
                relationships.push(relationship);
                console.log(`    ✅ Created relationship: ${entity.name}.${attr.name} -> ${targetEntity.name}.${targetPK.name}`);
              } else {
                console.log(`    ❌ No PK found in target entity "${targetEntity.name}"`);
              }
            } else {
              console.log(`    ❌ Target entity not found: "${targetEntityName}"`);
              console.log(`    📍 Available entities:`, Array.from(entityMap.keys()));
              console.log(`    🔍 Attempted to find: "${targetEntityName}"`);
              console.log(`    💡 Suggestions:`, Array.from(entityMap.keys()).filter(name => 
                name.includes(targetEntityName.toLowerCase().split(' ')[0]) ||
                targetEntityName.toLowerCase().includes(name.split(' ')[0])
              ));
            }
          } else {
            console.log(`    ❌ Could not determine target entity for FK: ${attr.name}`);
          }
        }
      });
    });
    
    // Remove duplicate relationships
    const uniqueRelationships = relationships.filter((rel, index, self) => 
      index === self.findIndex(r => 
        (r.fromEntity === rel.fromEntity && r.toEntity === rel.toEntity) ||
        (r.fromEntity === rel.toEntity && r.toEntity === rel.fromEntity)
      )
    );
    
    console.log(`\n📊 Relationship Summary:`);
    console.log(`  Total relationships found: ${relationships.length}`);
    console.log(`  Unique relationships: ${uniqueRelationships.length}`);
    uniqueRelationships.forEach((rel, index) => {
      const fromEntity = erEntities.find(e => e.id === rel.fromEntity);
      const toEntity = erEntities.find(e => e.id === rel.toEntity);
      console.log(`  ${index + 1}. ${fromEntity?.name} -> ${toEntity?.name}`);
    });
    
    return uniqueRelationships;
  }, []);

  // Initialize ER entities and relationships
  useEffect(() => {
    if (entities && entities.length > 0) {
      console.log('=== ER DIAGRAM DEBUG START ===');
      console.log('ERDiagramVisualization - Processing entities:', entities.length);
      console.log('ERDiagramVisualization - Entity names:', entities.map(e => e.name));
      
      // Detailed entity analysis
      entities.forEach((entity, index) => {
        console.log(`\n🔍 Entity ${index + 1}: "${entity.name}"`);
        console.log(`  - ID: ${entity.id}`);
        console.log(`  - Level: ${entity.level}`);
        console.log(`  - Domain: ${entity.domain}`);
        console.log(`  - Has metadata: ${!!entity.metadata}`);
        
        if (entity.metadata) {
          console.log(`  - Metadata keys:`, Object.keys(entity.metadata));
          
          if ((entity.metadata as any).properties) {
            console.log(`  - Has properties: true`);
            console.log(`  - Properties keys:`, Object.keys((entity.metadata as any).properties));
            
            if ((entity.metadata as any).properties.fields) {
              const fields = (entity.metadata as any).properties.fields;
              console.log(`  - Fields count: ${fields.length}`);
              console.log(`  - Fields:`, fields.map((f: any) => ({
                name: f.name,
                type: f.type,
                isPK: f.isPrimaryKey,
                isFK: f.isForeignKey
              })));
            }
            
            if ((entity.metadata as any).properties.sampleValues) {
              console.log(`  - Sample values:`, (entity.metadata as any).properties.sampleValues);
            }
            
            if ((entity.metadata as any).properties.fkIntegrations) {
              console.log(`  - FK integrations:`, (entity.metadata as any).properties.fkIntegrations);
            }
          }
        }
      });
      
      const convertedEntities = entities.map((entity, index) => convertToEREntity(entity, index));
      console.log('\n=== CONVERTED ENTITIES ===');
      console.log('ERDiagramVisualization - Converted entities:', convertedEntities.length);
      
      convertedEntities.forEach((entity, index) => {
        console.log(`\n📋 Converted Entity ${index + 1}: "${entity.name}"`);
        console.log(`  - Attributes count: ${entity.attributes.length}`);
        console.log(`  - Attributes:`, entity.attributes.map(a => ({
          name: a.name,
          type: a.type,
          isPK: a.isPrimaryKey,
          isFK: a.isForeignKey,
          fkIntegration: a.fkIntegration
        })));
        
        // Check if entity has PK
        const hasPK = entity.attributes.some(a => a.isPrimaryKey);
        console.log(`  - Has PK: ${hasPK}`);
        
        if (!hasPK && entity.attributes.length > 0) {
          console.log(`  ⚠️ WARNING: Entity "${entity.name}" has no PK!`);
        }
      });
      
      const generatedRelationships = generateRelationships(convertedEntities);
      console.log('\n=== RELATIONSHIPS ===');
      console.log('ERDiagramVisualization - Generated relationships:', generatedRelationships.length);
      console.log('ERDiagramVisualization - Relationships:', generatedRelationships);
      
      setErEntities(convertedEntities);
      setRelationships(generatedRelationships);
      
        // Auto-fit entities when they are loaded - optimized for 100% browser zoom
  if (convertedEntities.length > 0) {
    setTimeout(() => {
          // Calculate the bounding box of all entities
          let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
          
          convertedEntities.forEach(entity => {
            minX = Math.min(minX, entity.position.x);
            minY = Math.min(minY, entity.position.y);
            maxX = Math.max(maxX, entity.position.x + entity.width);
            maxY = Math.max(maxY, entity.position.y + entity.height);
          });
          
          // Add padding around the entities
          const padding = 300;
          const entityWidth = maxX - minX + padding * 2;
          const entityHeight = maxY - minY + padding * 2;
          
          // Get the viewport dimensions for 100% zoom
          const viewportWidth = 1400;
          const viewportHeight = 900;
          
          // Calculate optimal zoom to fit all entities with proper margin
          const zoomX = (viewportWidth * 0.8) / entityWidth;
          const zoomY = (viewportHeight * 0.8) / entityHeight;
          const optimalZoom = Math.min(zoomX, zoomY, 1.2); // Allow slight zoom in for better visibility
          
          // Calculate center position
          const centerX = (minX + maxX) / 2;
          const centerY = (minY + maxY) / 2;
          
          // Calculate pan to center the entities
          const panX = (viewportWidth / 2) - (centerX * optimalZoom);
          const panY = (viewportHeight / 2) - (centerY * optimalZoom);
          
          setZoom(optimalZoom);
          setPan({ x: panX, y: panY });
        }, 100);
      }
      
      console.log('=== ER DIAGRAM DEBUG END ===\n');
    }
  }, [entities, convertToEREntity, generateRelationships]);



  // Handle relationship click for selection
  const handleRelationshipClick = useCallback((relationshipId: string, event: React.MouseEvent) => {
    event?.stopPropagation();
    console.log('Relationship clicked:', relationshipId);
    // Add relationship selection logic here
  }, []);

  // Handle relationship double-click for editing
  const handleRelationshipDoubleClick = useCallback((relationshipId: string, event: React.MouseEvent) => {
    event?.stopPropagation();
    console.log('Relationship double-clicked:', relationshipId);
    // Add relationship editing logic here
  }, []);

  // Handle layout generation
  const handleLayoutGeneration = useCallback(async () => {
    if (!entities.length) return;
    
    setIsLayoutRunning(true);
    
    try {
      const databaseRelationships = convertRelationshipsToDatabaseFormat(entities);
      const config = LAYOUT_PRESETS[layoutMode] || LAYOUT_PRESETS.DEPENDENCY;
      
      const engine = new ERDLayoutEngine(entities, databaseRelationships, config);
      setLayoutEngine(engine);
      
      const layoutResult = engine.generateLayout();
      
      // Apply layout results to entities
      setErEntities(prev => prev.map(entity => {
        const positionedEntity = layoutResult.entities.find(pe => pe.id === entity.id);
        if (positionedEntity) {
          return {
            ...entity,
            position: positionedEntity.position
          };
        }
        return entity;
      }));
      
      // Calculate zoom to fit
      const { scale, centerX, centerY } = calculateZoomToFit(
        layoutResult.bounds,
        window.innerWidth,
        window.innerHeight,
        100
      );
      
      setZoom(scale);
      setPan({ x: centerX, y: centerY });
      
    } catch (error) {
      console.error('Layout generation failed:', error);
    } finally {
      setIsLayoutRunning(false);
    }
  }, [entities, layoutMode]);

  // Handle layout mode change
  const handleLayoutModeChange = useCallback((mode: LayoutConfig['mode']) => {
    setLayoutMode(mode);
  }, []);

  // Handle drag start
  const handleDragStart = useCallback((entityId: string, event: React.MouseEvent) => {
    event.stopPropagation();
    const rect = (event.target as HTMLElement).getBoundingClientRect();
    setDragState({
      isDragging: true,
      draggedEntity: entityId,
      dragStart: { x: event.clientX, y: event.clientY },
      dragOffset: { x: event.clientX - rect.left, y: event.clientY - rect.top },
    });
  }, []);

  // Handle drag move
  const handleDragMove = useCallback((event: MouseEvent) => {
    if (dragState.isDragging && dragState.draggedEntity && dragState.dragStart) {
      const deltaX = (event.clientX - dragState.dragStart.x) / zoom;
      const deltaY = (event.clientY - dragState.dragStart.y) / zoom;
      
      setErEntities(prev => prev.map(entity => 
        entity.id === dragState.draggedEntity
          ? { ...entity, position: { x: entity.position.x + deltaX, y: entity.position.y + deltaY } }
          : entity
      ));
      
      setDragState(prev => ({
        ...prev,
        dragStart: { x: event.clientX, y: event.clientY },
      }));
    }
  }, [dragState, zoom]);

  // Handle drag end
  const handleDragEnd = useCallback(() => {
    setDragState({
      isDragging: false,
      draggedEntity: null,
      dragStart: null,
      dragOffset: null,
    });
  }, []);

  // Handle pan start
  const handlePanStart = useCallback((event: React.MouseEvent) => {
    if (event.button === 1 || (event.button === 0 && event.altKey)) { // Middle click or Alt+Left click
      event.preventDefault();
      setIsPanning(true);
      setPanStart({ x: event.clientX, y: event.clientY });
    }
  }, []);

  // Handle pan move
  const handlePanMove = useCallback((event: MouseEvent) => {
    if (isPanning) {
      const deltaX = event.clientX - panStart.x;
      const deltaY = event.clientY - panStart.y;
      setPan(prev => ({ x: prev.x + deltaX, y: prev.y + deltaY }));
      setPanStart({ x: event.clientX, y: event.clientY });
    }
  }, [isPanning, panStart]);

  // Handle pan end
  const handlePanEnd = useCallback(() => {
    setIsPanning(false);
  }, []);

  // Handle zoom
  const handleZoom = useCallback((delta: number) => {
    setZoom(prev => Math.max(0.5, Math.min(2, prev + delta * 0.1)));
  }, []);

  // Handle wheel for zoom and pan
  const handleWheel = useCallback((event: React.WheelEvent) => {
    event.preventDefault();
    
    // Zoom with Ctrl + wheel
    if (event.ctrlKey) {
      handleZoom(event.deltaY > 0 ? -1 : 1);
    } 
    // Pan with regular wheel (horizontal and vertical)
    else {
      const panSpeed = 50; // Adjust pan sensitivity
      setPan(prev => ({
        x: prev.x - event.deltaX * panSpeed,
        y: prev.y - event.deltaY * panSpeed
      }));
    }
  }, [handleZoom]);

  // Add event listeners for drag and pan
  useEffect(() => {
    const handleMouseMove = (event: MouseEvent) => {
      handleDragMove(event);
      handlePanMove(event);
    };

    const handleMouseUp = () => {
      handleDragEnd();
      handlePanEnd();
    };

    // Add event listeners with passive: false to allow preventDefault
    document.addEventListener('mousemove', handleMouseMove, { passive: false });
    document.addEventListener('mouseup', handleMouseUp, { passive: false });

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [handleDragMove, handlePanMove, handleDragEnd, handlePanEnd]);

  // Cleanup layout engine on unmount
  useEffect(() => {
    return () => {
      if (layoutEngine) {
        layoutEngine.stopSimulation();
      }
    };
  }, [layoutEngine]);

  // Convert relationships to database format when entities change
  useEffect(() => {
    if (entities && entities.length > 0 && useDatabaseRelationships) {
      console.log('🔄 [ER Diagram] Converting relationships to database format...');
      console.log('🔄 [ER Diagram] Input entities count:', entities.length);
      
      // Check if entities have relationships
      const entitiesWithRelationships = entities.filter(e => e.relationships && e.relationships.length > 0);
      console.log('🔄 [ER Diagram] Entities with relationships:', entitiesWithRelationships.length);
      console.log('🔄 [ER Diagram] Sample entity relationships:', entitiesWithRelationships.slice(0, 3).map(e => ({
        name: e.name,
        relationshipsCount: e.relationships?.length || 0,
        relationships: e.relationships?.slice(0, 2) // Show first 2 relationships
      })));
      
      const convertedRelationships = convertRelationshipsToDatabaseFormat(entities);
      console.log('🔄 [ER Diagram] Converted relationships:', convertedRelationships);
      console.log('🔄 [ER Diagram] Converted relationships count:', convertedRelationships.length);
      
      // Check if converted relationships have valid positions
      const relationshipsWithValidPositions = convertedRelationships.filter(r => 
        r.sourcePosition && r.targetPosition && 
        typeof r.sourcePosition.x === 'number' && typeof r.sourcePosition.y === 'number' &&
        typeof r.targetPosition.x === 'number' && typeof r.targetPosition.y === 'number'
      );
      console.log('🔄 [ER Diagram] Relationships with valid positions:', relationshipsWithValidPositions.length);
      
      setDatabaseRelationships(convertedRelationships);
    }
  }, [entities, useDatabaseRelationships]);

  // Get entity colors
  const getEntityColors = useCallback((domain: DomainType) => {
    return (ENTITY_COLORS as Record<DomainType, any>)[domain] || DEFAULT_COLORS;
  }, []);

  // Enhanced Animated Relationship Component with curved paths and flow indicators
  const EnhancedAnimatedRelationship = useCallback(({ relationship, index }: { relationship: Relationship; index: number }) => {
    const fromEntity = erEntities.find(e => e.id === relationship.fromEntity);
    const toEntity = erEntities.find(e => e.id === relationship.toEntity);
    
    if (!fromEntity || !toEntity) return null;
    
    // Focus state styling for relationships - enhanced like HTML
    const isHighlighted = highlightedRelationshipIds.includes(relationship.id);
    const isDimmed = focusedEntityId && !isHighlighted;
    
    // Calculate visual effects based on focus state
    const opacity = isDimmed ? 0.1 : 1; // More aggressive dimming like HTML
    const strokeWidth = isHighlighted ? 3 : isDimmed ? 1 : 2;
    const strokeColor = isHighlighted ? '#e74c3c' : isDimmed ? '#9ca3af' : '#6b7280'; // Enhanced colors like HTML
    const zIndex = isHighlighted ? 6 : isDimmed ? 2 : 3; // Z-index for proper layering
    
    const fromX = fromEntity.position.x + fromEntity.width / 2;
    const fromY = fromEntity.position.y + fromEntity.height / 2;
    const toX = toEntity.position.x + toEntity.width / 2;
    const toY = toEntity.position.y + toEntity.height / 2;
    
    // Calculate control points for curved path
    const distance = Math.sqrt(Math.pow(toX - fromX, 2) + Math.pow(toY - fromY, 2));
    const curveIntensity = Math.min(distance * 0.3, 100); // Curvature based on distance
    
    // Create curved path with control points
    const midX = (fromX + toX) / 2;
    const midY = (fromY + toY) / 2;
    const angle = Math.atan2(toY - fromY, toX - fromX);
    const perpendicularAngle = angle + Math.PI / 2;
    
    const controlX1 = fromX + Math.cos(perpendicularAngle) * curveIntensity;
    const controlY1 = fromY + Math.sin(perpendicularAngle) * curveIntensity;
    const controlX2 = toX + Math.cos(perpendicularAngle) * curveIntensity;
    const controlY2 = toY + Math.sin(perpendicularAngle) * curveIntensity;
    
    // Create curved SVG path
    const curvedPath = `M ${fromX} ${fromY} Q ${controlX1} ${controlY1} ${midX} ${midY} T ${toX} ${toY}`;
    
    // Calculate thickness based on relationship strength
    const baseThickness = 3;
    const strengthMultiplier = relationship.strength;
    const thickness = baseThickness + (strengthMultiplier * 4); // 3-7px thickness
    
    // Calculate color based on strength
    const baseColor = "#ef4444";
    const strengthColor = relationship.strength > 0.8 ? "#dc2626" : 
                         relationship.strength > 0.6 ? "#ef4444" : "#f87171";
    
    return (
      <motion.g
        key={relationship.id}
        initial={{ 
          opacity: 0, 
          pathLength: 0,
          scale: 0.8
        }}
        animate={{ 
          opacity: 1, 
          pathLength: 1,
          scale: 1
        }}
        transition={{
          duration: 1.2,
          delay: index * 0.2, // Staggered entrance for relationships
          type: "spring",
          stiffness: 100,
          damping: 15
        }}
        whileHover={{
          scale: 1.1,
          filter: `drop-shadow(0 0 20px ${strengthColor}80)`,
          transition: {
            type: "spring",
            stiffness: 300,
            damping: 20
          }
        }}
      >
        {/* Main curved relationship line with animated stroke */}
        <motion.path
          d={curvedPath}
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          fill="none"
          strokeLinecap="round"
          opacity={opacity}
          style={{ zIndex }}
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{
            duration: 1.5,
            delay: index * 0.2,
            ease: "easeInOut"
          }}
          whileHover={{
            strokeWidth: strokeWidth + 2,
            stroke: "#e74c3c",
            transition: {
              type: "spring",
              stiffness: 300,
              damping: 20
            }
          }}
        />
        
        {/* Animated flow indicators moving along the path */}
        <motion.circle
          r="4"
          fill={strengthColor}
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{
            duration: 2,
            delay: index * 0.2 + 0.5,
            ease: "linear",
            repeat: Infinity,
            repeatDelay: 1
          }}
          style={{
            offsetPath: `path("${curvedPath}")`,
            offsetDistance: "0%"
          }}
          whileHover={{
            r: 6,
            fill: "#dc2626",
            transition: {
              type: "spring",
              stiffness: 400,
              damping: 25
            }
          }}
        />
        
        {/* Second flow indicator with different timing */}
        <motion.circle
          r="3"
          fill={strengthColor}
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{
            duration: 2.5,
            delay: index * 0.2 + 1,
            ease: "linear",
            repeat: Infinity,
            repeatDelay: 1.5
          }}
          style={{
            offsetPath: `path("${curvedPath}")`,
            offsetDistance: "0%"
          }}
          whileHover={{
            r: 5,
            fill: "#dc2626",
            transition: {
              type: "spring",
              stiffness: 400,
              damping: 25
            }
          }}
        />
        
        {/* Animated arrowhead at the end */}
        <motion.polygon
          points={`${toX - 12},${toY - 6} ${toX},${toY} ${toX - 12},${toY + 6}`}
          fill={strengthColor}
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{
            duration: 0.6,
            delay: index * 0.2 + 0.8,
            type: "spring",
            stiffness: 200
          }}
          whileHover={{
            fill: "#dc2626",
            scale: 1.3,
            transition: {
              type: "spring",
              stiffness: 400,
              damping: 25
            }
          }}
        />
        
        {/* Relationship label with strength indicator */}
        <motion.text
          x={midX}
          y={midY - 15}
          textAnchor="middle"
          fontSize="14"
          fontWeight="bold"
          fill={strengthColor}
          className="pointer-events-none"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.5,
            delay: index * 0.2 + 1.2,
            type: "spring",
            stiffness: 200
          }}
          whileHover={{
            fill: "#dc2626",
            scale: 1.1,
            transition: {
              type: "spring",
              stiffness: 400,
              damping: 25
            }
          }}
        >
          {relationship.type === 'many-to-one' ? 'N→1' : 
           relationship.type === 'one-to-many' ? '1→N' : 
           relationship.type === 'one-to-one' ? '1→1' : 'N→N'}
        </motion.text>
        
        {/* Strength indicator */}
        <motion.text
          x={midX}
          y={midY + 15}
          textAnchor="middle"
          fontSize="12"
          fill={strengthColor}
          className="pointer-events-none"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{
            duration: 0.5,
            delay: index * 0.2 + 1.4,
            type: "spring",
            stiffness: 200
          }}
        >
          {Math.round(relationship.strength * 100)}%
        </motion.text>
        
        {/* Flow direction indicator */}
        {relationship.flowDirection === 'bidirectional' && (
          <motion.g
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{
              duration: 0.5,
              delay: index * 0.2 + 1.6,
              type: "spring",
              stiffness: 200
            }}
          >
            <motion.circle
              cx={midX}
              cy={midY + 30}
              r="8"
              fill={strengthColor}
              animate={{
                scale: [1, 1.2, 1],
                opacity: [0.7, 1, 0.7]
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: "easeInOut"
              }}
            />
            <motion.text
              x={midX}
              y={midY + 35}
              textAnchor="middle"
              fontSize="10"
              fill="white"
              fontWeight="bold"
              className="pointer-events-none"
            >
              ↔
            </motion.text>
          </motion.g>
        )}
      </motion.g>
    );
  }, [erEntities]);

  // Layer-specific color schemes
  const LAYER_COLORS = {
    STRATEGIC: {
      gradient: 'linear-gradient(135deg, #9b59b6 0%, #8e44ad 100%)',
      border: '#8e44ad',
      text: '#ffffff'
    },
    TACTICAL: {
      gradient: 'linear-gradient(135deg, #e67e22 0%, #d35400 100%)',
      border: '#d35400',
      text: '#ffffff'
    },
    OPERATIONAL: {
      gradient: 'linear-gradient(135deg, #27ae60 0%, #229954 100%)',
      border: '#229954',
      text: '#ffffff'
    }
  };

  // Get layer color based on entity domain
  const getLayerColor = (domain: DomainType) => {
    if (domain === DomainType.STRATEGY || domain === DomainType.GOVERNANCE) {
      return LAYER_COLORS.STRATEGIC;
    } else if (domain === DomainType.TECHNOLOGY || domain === DomainType.APPLICATION) {
      return LAYER_COLORS.TACTICAL;
    } else {
      return LAYER_COLORS.OPERATIONAL;
    }
  };

  // Find related entities for focus mode
  const findRelatedEntities = useCallback((entityId: string): FocusState => {
    const focusedEntity = entities.find(e => e.id === entityId);
    if (!focusedEntity) {
      return {
        focusedEntityId: null,
        relatedEntityIds: [],
        unrelatedEntityIds: [],
        highlightedRelationshipIds: []
      };
    }

    const relatedIds = new Set<string>();
    const highlightedRelationships = new Set<string>();

    // Find direct relationships from the focused entity
    if (focusedEntity.relationships && Array.isArray(focusedEntity.relationships)) {
      focusedEntity.relationships.forEach(rel => {
        const targetEntity = entities.find(e => 
          e.name === rel.targetEntity || e.id === rel.targetEntity
        );
        if (targetEntity) {
          relatedIds.add(targetEntity.id);
          highlightedRelationships.add(rel.id);
        }
      });
    }

    // Find relationships where other entities reference the focused entity
    entities.forEach(entity => {
      if (entity.id !== entityId && entity.relationships && Array.isArray(entity.relationships)) {
        const hasRelationshipToFocused = entity.relationships.some(rel => 
          rel.targetEntity === focusedEntity.name || rel.targetEntity === focusedEntity.id
        );
        if (hasRelationshipToFocused) {
          relatedIds.add(entity.id);
          // Find the specific relationship
          const relationship = entity.relationships.find(rel => 
            rel.targetEntity === focusedEntity.name || rel.targetEntity === focusedEntity.id
          );
          if (relationship) {
            highlightedRelationships.add(relationship.id);
          }
        }
      }
    });

    const unrelatedIds = entities
      .filter(e => e.id !== entityId && !relatedIds.has(e.id))
      .map(e => e.id);

    return {
      focusedEntityId: entityId,
      relatedEntityIds: Array.from(relatedIds),
      unrelatedEntityIds: unrelatedIds,
      highlightedRelationshipIds: Array.from(highlightedRelationships)
    };
  }, [entities]);

  // Handle entity focus
  const handleEntityFocus = useCallback((entityId: string) => {
    console.log(`🎯 Focusing on entity: ${entityId}`);
    const focusState = findRelatedEntities(entityId);
    setFocusedEntityId(focusState.focusedEntityId);
    setRelatedEntityIds(focusState.relatedEntityIds);
    setHighlightedRelationshipIds(focusState.highlightedRelationshipIds);
  }, [findRelatedEntities]);

  // Expand entity
  const expandEntity = useCallback((entityId: string) => {
    setExpandedEntities(prev => new Set([...prev, entityId]));
  }, []);

  // Collapse entity
  const collapseEntity = useCallback((entityId: string) => {
    setExpandedEntities(prev => {
      const newSet = new Set(prev);
      newSet.delete(entityId);
      return newSet;
    });
  }, []);

  // Clear focus
  const clearFocus = useCallback(() => {
    console.log('🔄 Clearing focus');
    setFocusedEntityId(null);
    setRelatedEntityIds([]);
    setHighlightedRelationshipIds([]);
  }, []);

  // Handle keyboard events for focus
  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      clearFocus();
    }
  }, [clearFocus]);

  // Add keyboard event listener for focus management
  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleKeyDown]);



  // Enhanced entity click handler with two-stage behavior
  const handleEntityClick = useCallback((entityId: string, event: React.MouseEvent) => {
    event.stopPropagation();
    
    if (expandedEntities.has(entityId)) {
      // Second click on expanded entity → Focus mode
      if (focusedEntityId === entityId) {
        // Already focused → Clear focus only
        clearFocus();
      } else {
        // Focus on this entity
        handleEntityFocus(entityId);
      }
    } else {
      // First click → Expand entity
      expandEntity(entityId);
    }
  }, [expandedEntities, focusedEntityId, clearFocus, handleEntityFocus, expandEntity]);

  // Remove double-click handler since we're using single-click for both expand and focus
  const handleEntityDoubleClick = useCallback((entityId: string, event: React.MouseEvent) => {
    event.stopPropagation();
    // Double-click now just expands the entity (same as single click)
    if (!expandedEntities.has(entityId)) {
      expandEntity(entityId);
    }
  }, [expandedEntities, expandEntity]);

  // Render entity with professional ERD styling
  const renderEntity = useCallback((entity: EREntity) => {
    const { x, y } = entity.position;
    const { width, height } = entity;
    const domain = entity.domain;
    const colorScheme = (ENTITY_COLORS as Record<DomainType, any>)[domain] || DEFAULT_COLORS;
    const fillColor = colorScheme.bg || '#ffffff';
    const borderColor = colorScheme.border || '#374151';
    const textColor = colorScheme.text || '#1f2937';

    // Focus state styling - enhanced to match HTML effects
    const isFocused = focusedEntityId === entity.id;
    const isRelated = relatedEntityIds.includes(entity.id);
    const isUnrelated = !!(focusedEntityId && focusedEntityId !== entity.id && !relatedEntityIds.includes(entity.id));
    
    // Calculate visual effects based on focus state - enhanced like HTML
    const opacity = isUnrelated ? 0.15 : 1; // More aggressive blurring like HTML
    const scale = isFocused ? 1.08 : isRelated ? 1.02 : 1; // Enhanced scaling like HTML
    const strokeWidth = isFocused ? 4 : isRelated ? 3 : 2;
    const strokeColor = isFocused ? '#e74c3c' : isRelated ? '#60a5fa' : borderColor; // Enhanced colors like HTML
    const filter = isUnrelated ? 'grayscale(90%)' : 'none'; // More aggressive grayscale like HTML
    const zIndex = isFocused ? 15 : isRelated ? 10 : 1; // Z-index for proper layering

    return (
      <g 
        key={entity.id}
        style={{
          opacity,
          transform: `scale(${scale})`,
          filter,
          zIndex,
          transition: 'all 300ms ease-in-out'
        }}
      >
        {/* Entity box */}
        <rect
          x={x}
          y={y}
          width={width}
          height={height}
          fill={fillColor}
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          rx="8"
          className="cursor-pointer hover:stroke-blue-500"
          onClick={() => handleEntityClick(entity.id, undefined as any)}
          onDoubleClick={() => handleEntityDoubleClick(entity.id, undefined as any)}
          onMouseDown={(e) => handleDragStart(entity.id, e)}
        />
        
        {/* Entity name header */}
        <rect
          x={x}
          y={y}
          width={width}
          height="30"
          fill={borderColor}
          rx="8"
        />
        
        {/* Entity name */}
        <text
          x={x + width / 2}
          y={y + 20}
          textAnchor="middle"
          fontSize="16"
          fontWeight="bold"
          fill="#ffffff"
          className="pointer-events-none"
        >
          {entity.name}
        </text>
        
        {/* Attributes */}
        {entity.attributes.slice(0, 12).map((attr, index) => (
          <g key={index}>
            <text
              x={x + 15}
              y={y + 60 + index * 25}
              fontSize="14"
              fill="#374151"
              className="pointer-events-none"
            >
              {attr.name}: {attr.type}
            </text>
            {/* PK/FK indicators */}
            {(attr.isPrimaryKey || attr.isForeignKey) && (
              <text
                x={x + width - 15}
                y={y + 60 + index * 25}
                textAnchor="end"
                fontSize="12"
                fontWeight="bold"
                fill={attr.isPrimaryKey ? "#059669" : "#dc2626"}
                className="pointer-events-none"
              >
                {attr.isPrimaryKey ? "PK" : "FK"}
              </text>
            )}
          </g>
        ))}
        
        {/* Selection indicator */}
        {entity.isSelected && (
          <rect
            x={x - 2}
            y={y - 2}
            width={width + 4}
            height={height + 4}
            fill="none"
            stroke="#3b82f6"
            strokeWidth="2"
            rx="10"
          />
        )}
      </g>
    );
  }, [handleEntityClick, handleEntityDoubleClick, handleDragStart]);

  // Error handling
  if (!entities || entities.length === 0) {
    return <ERDiagramVisualizationFallback error="No entities to display" />;
  }

  return (
    <div className={`h-full bg-gray-50 ${className}`}>
      <style>{`
        .erd-svg {
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
        }
        
        @media (max-width: 1400px) {
          .erd-entity-box {
            min-width: 180px;
            max-width: 200px;
          }
          
          .erd-entity-header {
            font-size: 8px;
          }
          
          .erd-attribute-name {
            font-size: 6px;
          }
          
          .erd-attribute-value {
            font-size: 5px;
          }
        }
        
        @media (min-width: 1401px) {
          .erd-entity-box {
            min-width: 200px;
            max-width: 220px;
          }
          
          .erd-entity-header {
            font-size: 9px;
          }
          
          .erd-attribute-name {
            font-size: 7px;
          }
          
          .erd-attribute-value {
            font-size: 6px;
          }
        }
        
        .erd-entity-box {
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          box-shadow: 0 6px 20px rgba(0, 0, 0, 0.12);
        }
        
        .erd-entity-box:hover {
          transform: scale(1.05);
          box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
        }
        
        .erd-entity-box.selected {
          transform: scale(1.08);
          border-color: #28a745;
        }
        
        .erd-entity-box.blurred {
          opacity: 0.15;
          filter: grayscale(90%);
        }
      `}</style>
      {/* Toolbar */}
      <div className="bg-white border-b border-gray-200 p-4 flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <motion.h2 
            className="text-xl font-semibold text-gray-900"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
          >
            ER Diagram
          </motion.h2>
          <motion.span 
            className="text-sm text-gray-500"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            {erEntities.length} entities, {relationships.length} relationships
          </motion.span>
          <motion.span 
            className="text-sm text-blue-600 font-medium"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            {erEntities.reduce((total, entity) => total + entity.attributes.length, 0)} total attributes
          </motion.span>
        </div>
        
        <div className="flex items-center space-x-2">
          {/* Mouse Navigation Instructions */}
          <div className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
            🖱️ Mouse: Scroll to pan, Ctrl+Scroll to zoom
          </div>
          
          <motion.button
            onClick={() => {
              if (erEntities.length === 0) return;
              
              // Calculate the bounding box of all entities
              let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
              
              erEntities.forEach(entity => {
                minX = Math.min(minX, entity.position.x);
                minY = Math.min(minY, entity.position.y);
                maxX = Math.max(maxX, entity.position.x + entity.width);
                maxY = Math.max(maxY, entity.position.y + entity.height);
              });
              
              // Add padding around the entities
              const padding = 1000;
              const entityWidth = maxX - minX + padding * 2;
              const entityHeight = maxY - minY + padding * 2;
              
              // Get the viewport dimensions (approximate)
              const viewportWidth = 1200; // Approximate viewport width
              const viewportHeight = 800; // Approximate viewport height
              
              // Calculate optimal zoom to fit all entities with 10x bigger sizing
              const zoomX = (viewportWidth * 0.9) / entityWidth;
              const zoomY = (viewportHeight * 0.9) / entityHeight;
              const optimalZoom = Math.min(zoomX, zoomY, 0.1); // Much smaller zoom for 10x bigger entities
              
              // Calculate center position
              const centerX = (minX + maxX) / 2;
              const centerY = (minY + maxY) / 2;
              
              // Calculate pan to center the entities
              const panX = (viewportWidth / 2) - (centerX * optimalZoom);
              const panY = (viewportHeight / 2) - (centerY * optimalZoom);
              
              setZoom(optimalZoom);
              setPan({ x: panX, y: panY });
            }}
            className="px-3 py-1 text-sm bg-purple-100 text-purple-800 rounded hover:bg-purple-200"
            whileHover={{
              scale: 1.05,
              boxShadow: "0 10px 25px rgba(147, 51, 234, 0.3)",
              transition: {
                type: "spring",
                stiffness: 300,
                damping: 20
              }
            }}
            whileTap={{
              scale: 0.95,
              transition: {
                type: "spring",
                stiffness: 400,
                damping: 25
              }
            }}
          >
            Fit All Entities
          </motion.button>
          
          <motion.button
            onClick={() => {
              const totalEntities = erEntities.length;
              if (totalEntities === 0) return;
              
              const entitiesPerRow = Math.ceil(Math.sqrt(totalEntities * (16/9)));
              const totalRows = Math.ceil(totalEntities / entitiesPerRow);
              
              const entityWidth = 1200;
              const entityHeight = 900;
              const horizontalGap = 200;
              const verticalGap = 150;
              
              const totalGridWidth = entitiesPerRow * entityWidth + (entitiesPerRow - 1) * horizontalGap;
              const totalGridHeight = totalRows * entityHeight + (totalRows - 1) * verticalGap;
              
              const canvasWidth = Math.max(8000, totalGridWidth + 1000);
              const canvasHeight = Math.max(6000, totalGridHeight + 1000);
              const centerX = (canvasWidth - totalGridWidth) / 2;
              const centerY = (canvasHeight - totalGridHeight) / 2;
              
              // Calculate optimal zoom for full screen utilization
              const viewportWidth = 1200;
              const viewportHeight = 800;
              const zoomX = viewportWidth / totalGridWidth;
              const zoomY = viewportHeight / totalGridHeight;
              const optimalZoom = Math.min(zoomX, zoomY, 0.8); // Cap at 0.8 to ensure some margin
              
              setPan({ x: -centerX * optimalZoom, y: -centerY * optimalZoom });
              setZoom(optimalZoom);
            }}
            className="px-3 py-1 text-sm bg-orange-100 text-orange-800 rounded hover:bg-orange-200"
            whileHover={{
              scale: 1.05,
              boxShadow: "0 10px 25px rgba(249, 115, 22, 0.3)",
              transition: {
                type: "spring",
                stiffness: 300,
                damping: 20
              }
            }}
            whileTap={{
              scale: 0.95,
              transition: {
                type: "spring",
                stiffness: 400,
                damping: 25
              }
            }}
          >
            Center Entities
          </motion.button>
          
          <button
            onClick={() => {
              // Set appropriate default zoom for 10x bigger entities
              setZoom(0.1); // 10% zoom for 10x bigger entities
              setPan({ x: 0, y: 0 });
            }}
            className="px-3 py-1 text-sm bg-blue-100 text-blue-800 rounded hover:bg-blue-200"
          >
            Reset Zoom
          </button>
          
          <motion.button
            onClick={() => setPan({ x: 0, y: 0 })}
            className="px-3 py-1 text-sm bg-green-100 text-green-800 rounded hover:bg-green-200"
            whileHover={{
              scale: 1.05,
              boxShadow: "0 10px 25px rgba(34, 197, 94, 0.3)",
              transition: {
                type: "spring",
                stiffness: 300,
                damping: 20
              }
            }}
            whileTap={{
              scale: 0.95,
              transition: {
                type: "spring",
                stiffness: 400,
                damping: 25
              }
            }}
          >
            Reset Pan
          </motion.button>
          

          
          {/* Database Entity Toggle */}
          <motion.button
            onClick={() => setUseDatabaseEntities(!useDatabaseEntities)}
            className={`px-3 py-1 text-sm rounded font-medium ${
              useDatabaseEntities 
                ? 'bg-green-100 text-green-800 hover:bg-green-200' 
                : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
            }`}
            whileHover={{
              scale: 1.05,
              boxShadow: "0 10px 25px rgba(34, 197, 94, 0.3)",
              transition: {
                type: "spring",
                stiffness: 300,
                damping: 20
              }
            }}
            whileTap={{
              scale: 0.95,
              transition: {
                type: "spring",
                stiffness: 400,
                damping: 25
              }
            }}
          >
            {useDatabaseEntities ? '📊 Database View' : '🔧 Legacy View'}
          </motion.button>

          {/* Database Relationship Toggle */}
          <motion.button
            onClick={() => setUseDatabaseRelationships(!useDatabaseRelationships)}
            className={`px-3 py-1 text-sm rounded font-medium ${
              useDatabaseRelationships 
                ? 'bg-blue-100 text-blue-800 hover:bg-blue-200' 
                : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
            }`}
            whileHover={{
              scale: 1.05,
              boxShadow: "0 10px 25px rgba(59, 130, 246, 0.3)",
              transition: {
                type: "spring",
                stiffness: 300,
                damping: 20
              }
            }}
            whileTap={{
              scale: 0.95,
              transition: {
                type: "spring",
                stiffness: 400,
                damping: 25
              }
            }}
          >
            {useDatabaseRelationships ? '🔗 Database Relations' : '🔧 Legacy Relations'}
          </motion.button>

          {/* Layout Mode Selector */}
          <select
            value={layoutMode}
            onChange={(e) => handleLayoutModeChange(e.target.value as LayoutConfig['mode'])}
            className="px-3 py-1 text-sm rounded font-medium bg-purple-100 text-purple-800 hover:bg-purple-200 border-0 focus:ring-2 focus:ring-purple-500"
          >
            <option value="DEPENDENCY">🔗 Dependency Layout</option>
            <option value="SCHEMA">📊 Schema Layout</option>
            <option value="DOMAIN">🏢 Domain Layout</option>
            <option value="CIRCULAR">⭕ Circular Layout</option>
            <option value="HIERARCHICAL">📈 Hierarchical Layout</option>
          </select>

          {/* Auto Layout Button */}
          <motion.button
            onClick={handleLayoutGeneration}
            disabled={isLayoutRunning}
            className={`px-3 py-1 text-sm rounded font-medium ${
              isLayoutRunning 
                ? 'bg-gray-100 text-gray-500 cursor-not-allowed' 
                : 'bg-green-100 text-green-800 hover:bg-green-200'
            }`}
            whileHover={!isLayoutRunning ? {
              scale: 1.05,
              boxShadow: "0 10px 25px rgba(34, 197, 94, 0.3)",
              transition: {
                type: "spring",
                stiffness: 300,
                damping: 20
              }
            } : undefined}
            whileTap={!isLayoutRunning ? {
              scale: 0.95,
              transition: {
                type: "spring",
                stiffness: 400,
                damping: 25
              }
            } : undefined}
          >
            {isLayoutRunning ? '🔄 Generating...' : '🎯 Auto Layout'}
          </motion.button>
        </div>
      </div>

      {/* Canvas */}
      <div
        ref={canvasRef}
        className="flex-1 overflow-auto relative"
        onMouseDown={handlePanStart}
        onWheel={handleWheel}
        style={{ cursor: isPanning ? 'grabbing' : 'grab' }}
      >
        {/* Definitions for markers */}
        <defs>
          <marker
            id="arrowhead"
            markerWidth="10"
            markerHeight="7"
            refX="9"
            refY="3.5"
            orient="auto"
          >
            <polygon
              points="0 0, 10 3.5, 0 7"
              fill="#ef4444"
            />
          </marker>
        </defs>

        <svg
          width="100%"
          height="100%"
          viewBox={`0 0 ${Math.max(3000, erEntities.length * 500)} ${Math.max(2000, erEntities.length * 400)}`}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            transformOrigin: '0 0',
            pointerEvents: 'none',
            zIndex: layerConfig.relationshipLayer === 'ABOVE' ? layerConfig.zIndexOffset : 0
          }}
          className="erd-svg"
          onClick={(e) => {
            // Clear focus when clicking on empty space
            if (e.target === e.currentTarget) {
              clearFocus();
            }
          }}
        >
          {/* Background grid */}
          <defs>
            <pattern id="grid" width="50" height="50" patternUnits="userSpaceOnUse">
              <path d="M 50 0 L 0 0 0 50" fill="none" stroke="#e5e7eb" strokeWidth="1" opacity="0.3"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />

          {/* Render relationships FIRST for proper layering */}
          {layerConfig.renderOrder === 'relationships-first' && (
            <g style={{ zIndex: layerConfig.zIndexOffset }}>
              {/* Database Relationships */}
              {useDatabaseRelationships ? (
                (() => {
                  const relationshipRenderTime = measureRenderPerformance('Relationship Rendering', () => {
                    if (DEBUG_LEVELS.RELATIONSHIP_CREATION) {
                      console.log('🔍 [ER Diagram] Rendering database relationships:', databaseRelationships.length);
                      console.log('🔍 [ER Diagram] Layer config:', layerConfig);
                      console.log('🔍 [ER Diagram] Sample database relationship:', databaseRelationships[0]);
                    }
                  });
                  
                  // Update render metrics
                  setRenderMetrics(prev => ({
                    ...prev,
                    relationshipRenderTime,
                    relationshipCount: databaseRelationships.length
                  }));
                  
                  return databaseRelationships.map((dbRelationship) => {
                    const isHighlighted = highlightedRelationshipIds.includes(dbRelationship.id);
                    const isDimmed = focusedEntityId && !isHighlighted;
                    
                    if (DEBUG_LEVELS.RENDERING_PIPELINE) {
                      console.log(`🔍 [ER Diagram] Rendering relationship ${dbRelationship.id}:`, {
                        sourcePosition: dbRelationship.sourcePosition,
                        targetPosition: dbRelationship.targetPosition,
                        relationshipType: dbRelationship.relationshipType,
                        sourceEnd: dbRelationship.sourceEnd,
                        targetEnd: dbRelationship.targetEnd,
                        isHighlighted,
                        isDimmed,
                        zIndex: layerConfig.zIndexOffset
                      });
                    }
                    
                    return (
                      <ERDRelationshipConnector
                        key={dbRelationship.id}
                        {...dbRelationship}
                        isHighlighted={isHighlighted}
                        isDimmed={isDimmed}
                      />
                    );
                  });
                })()
              ) : (
                // Legacy relationships
                relationships.map((relationship, index) => (
                  <EnhancedAnimatedRelationship key={relationship.id} relationship={relationship} index={index} />
                ))
              )}
            </g>
          )}

          {/* Render entities */}
          <g style={{ zIndex: layerConfig.relationshipLayer === 'ABOVE' ? 0 : layerConfig.zIndexOffset }}>
            {/* Database Entities */}
            {useDatabaseEntities ? (
              (() => {
                const databaseEntities = convertEntitiesToDatabaseFormat(entities);
                return databaseEntities.map((dbEntity, index) => {
                  const erEntity = erEntities.find(e => e.id === dbEntity.id);
                  if (!erEntity) return null;
                  
                  return (
                    <ERDEntity
                      key={dbEntity.id}
                      {...dbEntity}
                      position={erEntity.position}
                      isSelected={!!erEntity.isSelected}
                      isExpanded={expandedEntities.has(dbEntity.id)}
                      isFocused={focusedEntityId === dbEntity.id}
                      isRelated={relatedEntityIds.includes(dbEntity.id)}
                      isUnrelated={!!(focusedEntityId && focusedEntityId !== dbEntity.id && !relatedEntityIds.includes(dbEntity.id))}
                      onSelect={(id: string) => handleEntityClick(id, undefined as any)}
                      onEdit={(id: string) => handleEntityDoubleClick(id, undefined as any)}
                    />
                  );
                });
              })()
            ) : (
              // Legacy entities
              erEntities.map((entity, index) => (
                <g key={entity.id}>
                  {renderEntity(entity)}
                </g>
              ))
            )}
          </g>

          {/* Render relationships AFTER entities if configured */}
          {layerConfig.renderOrder === 'entities-first' && (
            <g style={{ zIndex: layerConfig.zIndexOffset }}>
              {/* Database Relationships */}
              {useDatabaseRelationships ? (
                (() => {
                  if (DEBUG_LEVELS.RELATIONSHIP_CREATION) {
                    console.log('🔍 [ER Diagram] Rendering database relationships (after entities):', databaseRelationships.length);
                  }
                  
                  return databaseRelationships.map((dbRelationship) => {
                    const isHighlighted = highlightedRelationshipIds.includes(dbRelationship.id);
                    const isDimmed = focusedEntityId && !isHighlighted;
                    
                    return (
                      <ERDRelationshipConnector
                        key={dbRelationship.id}
                        {...dbRelationship}
                        isHighlighted={isHighlighted}
                        isDimmed={isDimmed}
                      />
                    );
                  });
                })()
              ) : (
                // Legacy relationships
                relationships.map((relationship, index) => (
                  <EnhancedAnimatedRelationship key={relationship.id} relationship={relationship} index={index} />
                ))
              )}
            </g>
          )}
        </svg>

        {/* Zoom controls */}
        <div className="absolute bottom-4 right-4 flex flex-col space-y-2">
          <button
            onClick={() => handleZoom(1)}
            className="w-10 h-10 bg-white border border-gray-300 rounded-lg shadow-lg flex items-center justify-center hover:bg-gray-50"
          >
            +
          </button>
          <button
            onClick={() => handleZoom(-1)}
            className="w-10 h-10 bg-white border border-gray-300 rounded-lg shadow-lg flex items-center justify-center hover:bg-gray-50"
          >
            −
          </button>
        </div>

        {/* Debug Info Panel */}
        <div className="absolute bottom-4 left-4 bg-white bg-opacity-90 backdrop-blur-sm border border-gray-200 rounded-lg p-3 shadow-lg z-10 max-w-48">
          <div className="text-xs font-semibold text-gray-700 mb-2">Debug Info</div>
          <div className="space-y-1 text-xs text-gray-600">
            <div>Total entities: {erEntities.length}</div>
            <div>Rendered entities: {erEntities.length}</div>
            <div>Relationships: {relationships.length}</div>
            <div>Database Relationships: {databaseRelationships.length}</div>
            <div>Zoom: {zoom.toFixed(2)}x</div>
            <div>Pan: ({pan.x}, {pan.y})</div>
            <div>Layer: {layerConfig.relationshipLayer}</div>
            <div>Render Order: {layerConfig.renderOrder}</div>
            <div>Relationship Render Time: {renderMetrics.relationshipRenderTime.toFixed(2)}ms</div>
            <div>Valid Relationships: {databaseRelationships.filter(r => 
              r.sourcePosition && r.targetPosition && 
              typeof r.sourcePosition.x === 'number' && typeof r.sourcePosition.y === 'number' &&
              typeof r.targetPosition.x === 'number' && typeof r.targetPosition.y === 'number'
            ).length}</div>
          </div>
        </div>

        {/* Enhanced Relationship Manager */}
        <EnhancedRelationshipManager
          entities={entities}
          isVisible={true}
          onRelationshipClick={(relationshipId, sourceEntity, targetEntity) => {
            console.log('Relationship clicked:', { relationshipId, sourceEntity, targetEntity });
          }}
        />
        
        {/* Test Relationship Component */}
        <RelationshipTest />
        
        {/* Debug: Log entity data structure */}
        {(() => {
          console.log('🔍 ERDiagramVisualization - Entity data:', entities.map(e => ({
            id: e.id,
            name: e.name,
            hasMetadata: !!e.metadata,
            hasProperties: !!(e.metadata as any)?.properties,
            hasFkIntegrations: !!(e.metadata as any)?.properties?.fkIntegrations,
            fkIntegrations: (e.metadata as any)?.properties?.fkIntegrations || []
          })));
          return null;
        })()}

        {/* Debug Panel */}
        <DebugPanel 
          entities={entities}
          relationships={relationships}
          databaseRelationships={databaseRelationships}
          useDatabaseRelationships={useDatabaseRelationships}
        />

        {/* Info panel */}
        {selectedEntity && (
          <div className="absolute top-4 left-64 bg-white border border-gray-300 rounded-lg shadow-lg p-4 max-w-sm">
            <h3 className="font-semibold text-gray-900 mb-2">Selected Entity</h3>
            <p className="text-sm text-gray-600">
              {erEntities.find(e => e.id === selectedEntity)?.name}
            </p>
            <p className="text-xs text-gray-500 mt-1">
              Double-click to edit
            </p>
          </div>
        )}
      </div>

      {/* Relationship Legend */}
      <motion.div
        className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm border border-gray-200 rounded-lg p-4 shadow-lg"
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5, delay: 0.5 }}
      >
        <h3 className="text-sm font-semibold text-gray-800 mb-2">Relationship Legend</h3>
        <div className="space-y-2">
          <div className="flex items-center space-x-2">
            <div className="w-4 h-1 bg-red-400 rounded"></div>
            <span className="text-xs text-gray-600">Weak (50-60%)</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-2 bg-red-500 rounded"></div>
            <span className="text-xs text-gray-600">Medium (60-80%)</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-3 bg-red-600 rounded"></div>
            <span className="text-xs text-gray-600">Strong (80-100%)</span>
          </div>
          <div className="flex items-center space-x-2 mt-3">
            <motion.div
              className="w-3 h-3 bg-red-500 rounded-full"
              animate={{
                scale: [1, 1.2, 1],
                opacity: [0.7, 1, 0.7]
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: "easeInOut"
              }}
            />
            <span className="text-xs text-gray-600">Flow Indicator</span>
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-xs text-gray-600">↔ Bidirectional</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}; 