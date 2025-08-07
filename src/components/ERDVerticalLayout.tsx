import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { EntityNode, DomainType, LayerType } from '@/types';
import { ERDEntityCard } from './ERDEntityCard';
import { ERDSection } from './ERDSection';
import { ERDRelationshipConnector } from './ERDRelationshipConnector';
import { ERDRelationshipOverlay } from './ERDRelationshipOverlay';
import { convertEntitiesToDatabaseFormat } from '@/utils/databaseEntityConverter';
import { convertRelationshipsToDatabaseFormat } from '@/utils/databaseRelationshipConverter';

interface ERDVerticalLayoutProps {
  entities: EntityNode[];
  className?: string;
}

interface EREntity {
  id: string;
  name: string;
  domain: DomainType;
  layer: LayerType;
  attributes: EntityAttribute[];
  isSelected: boolean;
  isEditing: boolean;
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
  strength: number;
  flowDirection: 'forward' | 'backward' | 'bidirectional';
}

// Layer organization
const LAYER_ORDER = [LayerType.STRATEGIC, LayerType.TACTICAL, LayerType.OPERATIONAL];

// Layer color schemes
const LAYER_COLORS = {
  [LayerType.STRATEGIC]: {
    gradient: 'linear-gradient(135deg, #3B82F6 0%, #2563EB 100%)',
    border: '#2563EB',
    text: '#ffffff',
    bg: 'rgba(59, 130, 246, 0.1)'
  },
  [LayerType.TACTICAL]: {
    gradient: 'linear-gradient(135deg, #8B5CF6 0%, #7C3AED 100%)',
    border: '#7C3AED',
    text: '#ffffff',
    bg: 'rgba(139, 92, 246, 0.1)'
  },
  [LayerType.OPERATIONAL]: {
    gradient: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
    border: '#059669',
    text: '#ffffff',
    bg: 'rgba(16, 185, 129, 0.1)'
  },
      [LayerType.CROSS_CUTTING]: {
    gradient: 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)',
    border: '#D97706',
    text: '#ffffff',
    bg: 'rgba(245, 158, 11, 0.1)'
  }
};

export const ERDVerticalLayout: React.FC<ERDVerticalLayoutProps> = ({ 
  entities, 
  className = '' 
}) => {
  const [erEntities, setErEntities] = useState<EREntity[]>([]);
  const [relationships, setRelationships] = useState<Relationship[]>([]);
  const [selectedEntity, setSelectedEntity] = useState<string | null>(null);
  const [editingEntity, setEditingEntity] = useState<string | null>(null);
  const [selectedLayer, setSelectedLayer] = useState<LayerType | 'ALL'>('ALL');
  const [selectedDomain, setSelectedDomain] = useState<DomainType | 'ALL'>('ALL');
  const [showRelationships, setShowRelationships] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [entityPositions, setEntityPositions] = useState<Map<string, { id: string; x: number; y: number; width: number; height: number }>>(new Map());
  const [highlightedEntities, setHighlightedEntities] = useState<Set<string>>(new Set());

  // Parse attributes from entity metadata
  const parseAttributesFromMetadata = useCallback((entity: EntityNode): EntityAttribute[] => {
    const attributes: EntityAttribute[] = [];
    
    console.log(`🔍 Parsing attributes for entity "${entity.name}"`);
    console.log(`🔍 Entity metadata:`, entity.metadata);
    console.log(`🔍 Entity metadata properties:`, (entity.metadata as any)?.properties);
    console.log(`🔍 Entity metadata properties fields:`, (entity.metadata as any)?.properties?.fields);
    
    // Check if entity has metadata with properties.fields (Excel parser format)
    if (entity.metadata && (entity.metadata as any).properties && (entity.metadata as any).properties.fields) {
      const fields = (entity.metadata as any).properties.fields;
      const sampleValues = (entity.metadata as any).properties.sampleValues || {};
      const fkIntegrations = (entity.metadata as any).properties.fkIntegrations || [];
      
      console.log(`🔍 Converting entity "${entity.name}" - Fields:`, fields);
      console.log(`🔍 Converting entity "${entity.name}" - FK Integrations:`, fkIntegrations);
      
      if (Array.isArray(fields) && fields.length > 0) {
        const processedFields = fields.map((field: any, index: number) => {
          const fieldName = field.name || '';
          const entityNameLower = entity.name.toLowerCase();
          
          // Enhanced PK detection logic
          let isPrimaryKey = field.isPrimaryKey || false;
          let isForeignKey = field.isForeignKey || false;
          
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
            }
            
            // Check if this is a foreign key (references another entity)
            if (fieldNameLower.includes('_id') && !isPrimaryKey) {
              // Check if it references another entity via fkIntegrations
              const referencedEntity = fkIntegrations.find((fk: any) => 
                fk.sourceField === fieldName || fieldName.includes(fk.sourceField)
              );
              if (referencedEntity) {
                isForeignKey = true;
              }
            }
          }
          
          // Ensure every entity has at least one PK
          if (index === 0 && !isPrimaryKey && !isForeignKey) {
            isPrimaryKey = true;
          }
          
          // Find FK reference from fkIntegrations
          // First try exact match with sourceField
          let fkReference = fkIntegrations.find((fk: any) => 
            fk.sourceField && fk.sourceField === fieldName
          );
          
          // If no exact match, try to find FK where sourceField is empty (arrow format)
          if (!fkReference) {
            fkReference = fkIntegrations.find((fk: any) => 
              !fk.sourceField || fk.sourceField === ''
            );
          }
          
          // If this field is a foreign key, mark it as such
          if (fkReference) {
            isForeignKey = true;
            console.log(`🔗 Found FK reference for field "${fieldName}":`, fkReference);
          }
          
          return {
            id: `${entity.id}-attr-${index}`,
            name: fieldName,
            type: field.type || 'VARCHAR(255)',
            isPrimaryKey: isPrimaryKey,
            isForeignKey: isForeignKey,
            references: fkReference ? fkReference.targetEntity : '',
            isNullable: !isPrimaryKey && !isForeignKey,
            defaultValue: field.sampleValue || sampleValues[fieldName] || '',
            sampleValue: field.sampleValue || sampleValues[fieldName] || '',
            fkIntegration: fkReference ? `${fieldName} → ${fkReference.targetEntity}` : '',
          };
        });
        
        console.log(`✅ Returning ${processedFields.length} attributes for entity "${entity.name}"`);
        return processedFields;
      } else {
        console.log(`⚠️ No fields found in metadata for entity "${entity.name}"`);
      }
    }
    
    // Check if entity has metadata with attributes from Excel
    if (entity.metadata && (entity.metadata as any).attributes) {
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
          
          // Clean attribute name more conservatively
          let cleanName = attrName;
          if (isPrimaryKey) {
            cleanName = attrName.replace(/\(PK\)/g, '').trim();
          }
          if (isForeignKey) {
            cleanName = attrName.replace(/\(FK.*?\)/g, '').trim();
          }
          
          return {
            id: `${entity.id}-attr-${index}`,
            name: cleanName,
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
          
          // Clean attribute name more conservatively
          let cleanName = attributeName;
          if (isPK) {
            cleanName = attributeName.replace(/\(PK\)/g, '').trim();
          }
          if (isFK) {
            cleanName = attributeName.replace(/\(FK.*?\)/g, '').trim();
          }
          
          return {
            id: `${entity.id}-attr-${index}`,
            name: cleanName,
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
    
    // Fallback: Create minimal attributes to ensure something is displayed
    if (attributes.length === 0) {
      console.log(`⚠️ No attributes found for entity "${entity.name}", creating fallback`);
      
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
    }
    
    return attributes;
  }, []);

  // Convert EntityNode to EREntity
  const convertToEREntity = useCallback((entity: EntityNode): EREntity => {
    console.log(`🔄 Converting entity "${entity.name}" to EREntity`);
    const attributes = parseAttributesFromMetadata(entity);
    console.log(`📊 Entity "${entity.name}" - Parsed ${attributes.length} attributes:`, attributes.map(attr => attr.name));
    
    return {
      id: entity.id,
      name: entity.name,
      domain: entity.domain,
      layer: entity.layer || (entity.level as unknown as LayerType), // Use layer if available, otherwise use level
      attributes,
      isSelected: false,
      isEditing: false,
    };
  }, [parseAttributesFromMetadata]);

  // Generate relationships based on FK Integration data from Excel
  const generateRelationships = useCallback((erEntities: EREntity[]): Relationship[] => {
    // Type annotation for the find function
    const findPrimaryKey = (attributes: EntityAttribute[]): EntityAttribute | undefined => 
      attributes.find((a: EntityAttribute) => a.isPrimaryKey);
    const relationships: Relationship[] = [];
    
    // Create a map of entity names to entities for easy lookup
    const entityMap = new Map<string, EREntity>();
    erEntities.forEach(entity => {
      entityMap.set(entity.name.toLowerCase(), entity);
      entityMap.set(entity.name.toLowerCase().replace(/\s+/g, ''), entity);
      entityMap.set(entity.name.toLowerCase().replace(/\s+/g, '_'), entity);
    });
    
    // Find relationships based on FK Integration data
    erEntities.forEach(entity => {
      console.log(`🔍 Processing entity "${entity.name}" for relationships`);
      console.log(`🔍 Entity attributes:`, entity.attributes.map(attr => ({
        name: attr.name,
        isFK: attr.isForeignKey,
        fkIntegration: attr.fkIntegration
      })));
      
      entity.attributes.forEach(attr => {
        if (attr.isForeignKey && attr.fkIntegration) {
          console.log(`🔗 Processing FK Integration for ${entity.name}.${attr.name}: "${attr.fkIntegration}"`);
          
          // Parse FK Integration like "strategic_plan_id -> Strategic Plan" or "→ Strategic Plan"
          const fkIntegrations = attr.fkIntegration.split(',').map(integration => integration.trim());
          
          fkIntegrations.forEach(integration => {
            console.log(`  Processing integration: "${integration}"`);
            
            // Handle Excel format: "strategic_plan_id -> Strategic Plan"
            const excelMatch = integration.match(/^([^\s]+)\s*->\s*([^,]+)$/);
            if (excelMatch) {
              const sourceField = excelMatch[1].trim();
              const targetEntityName = excelMatch[2].trim();
              
                             console.log(`    Excel format detected: sourceField="${sourceField}", targetEntity="${targetEntityName}"`);
               
               // Try to find target entity with enhanced name matching
               const targetEntity = findEntityByName(targetEntityName, entityMap);
              
              if (targetEntity) {
                console.log(`    Found target entity: "${targetEntity.name}"`);
                
                // Find the primary key in the target entity
                const targetPK = targetEntity.attributes.find(a => a.isPrimaryKey);
                
                if (targetPK) {
                  console.log(`    Found target PK: "${targetPK.name}"`);
                  
                  const relationship = {
                    id: `${entity.id}-${targetEntity.id}-${attr.id}`,
                    fromEntity: entity.id,
                    toEntity: targetEntity.id,
                    fromAttribute: attr.id,
                    toAttribute: targetPK.id,
                    type: 'many-to-one' as const,
                    isSelected: false,
                    strength: Math.random() * 0.5 + 0.5,
                    flowDirection: 'forward' as const,
                  };
                  
                  relationships.push(relationship);
                  console.log(`    ✅ Created relationship: ${entity.name} -> ${targetEntity.name}`);
                } else {
                  console.log(`    ❌ No PK found in target entity "${targetEntity.name}"`);
                }
              } else {
                console.log(`    ❌ Target entity not found: "${targetEntityName}"`);
                console.log(`    Available entities:`, Array.from(entityMap.keys()));
              }
            }
            
            // Handle HTML format: "→ Strategic Plan"
            const htmlMatch = integration.match(/→\s*([^,]+)/);
            if (htmlMatch) {
              const targetEntityName = htmlMatch[1].trim();
              
                             console.log(`    HTML format detected: targetEntity="${targetEntityName}"`);
               
               // Try to find target entity with enhanced name matching
               const targetEntity = findEntityByName(targetEntityName, entityMap);
              
              if (targetEntity) {
                console.log(`    Found target entity: "${targetEntity.name}"`);
                
                // Find the primary key in the target entity
                const targetPK = targetEntity.attributes.find(a => a.isPrimaryKey);
                
                if (targetPK) {
                  console.log(`    Found target PK: "${targetPK.name}"`);
                  
                  const relationship = {
                    id: `${entity.id}-${targetEntity.id}-${attr.id}`,
                    fromEntity: entity.id,
                    toEntity: targetEntity.id,
                    fromAttribute: attr.id,
                    toAttribute: targetPK.id,
                    type: 'many-to-one' as const,
                    isSelected: false,
                    strength: Math.random() * 0.5 + 0.5,
                    flowDirection: 'forward' as const,
                  };
                  
                  relationships.push(relationship);
                  console.log(`    ✅ Created relationship: ${entity.name} -> ${targetEntity.name}`);
                } else {
                  console.log(`    ❌ No PK found in target entity "${targetEntity.name}"`);
                }
              } else {
                console.log(`    ❌ Target entity not found: "${targetEntityName}"`);
                console.log(`    Available entities:`, Array.from(entityMap.keys()));
              }
            }
          });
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
    
    console.log('🔗 Generated relationships:', uniqueRelationships);
    return uniqueRelationships;
  }, []);

  // Helper method to find entity by name with enhanced matching
  const findEntityByName = useCallback((targetName: string, entityMap: Map<string, EREntity>): EREntity | undefined => {
    // Try exact match first
    let targetEntity = entityMap.get(targetName.toLowerCase());
    
    if (!targetEntity) {
      // Try variations
      const variations = [
        targetName.toLowerCase(),
        targetName.toLowerCase().replace(/\s+/g, ''),
        targetName.toLowerCase().replace(/\s+/g, '_'),
        targetName.toLowerCase().replace(/\s+/g, '-'),
        targetName.toLowerCase().replace(/\s+/g, '').replace(/[^a-z0-9]/g, ''),
        targetName.toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '')
      ];
      
      for (const variation of variations) {
        targetEntity = entityMap.get(variation);
        if (targetEntity) {
          console.log(`    Found entity with variation: "${variation}" -> "${targetEntity.name}"`);
          break;
        }
      }
    }
    
    return targetEntity;
  }, []);

  // Interactive highlighting functions
  const handleEntityClick = useCallback((entityId: string) => {
    setSelectedEntity(entityId);
    
    // Find all connected entities
    const connectedEntities = new Set<string>();
    connectedEntities.add(entityId);
    
    relationships.forEach(relationship => {
      if (relationship.fromEntity === entityId) {
        connectedEntities.add(relationship.toEntity);
      } else if (relationship.toEntity === entityId) {
        connectedEntities.add(relationship.fromEntity);
      }
    });
    
    setHighlightedEntities(connectedEntities);
  }, [relationships]);

  const handleEntityDoubleClick = useCallback((entityId: string) => {
    setEditingEntity(entityId);
  }, []);

  const handleRelationshipClick = useCallback((relationshipId: string) => {
    const relationship = relationships.find(r => r.id === relationshipId);
    if (relationship) {
      const connectedEntities = new Set<string>();
      connectedEntities.add(relationship.fromEntity);
      connectedEntities.add(relationship.toEntity);
      setHighlightedEntities(connectedEntities);
    }
  }, [relationships]);

  const handleRelationshipDoubleClick = useCallback((relationshipId: string) => {
    console.log('Relationship double-clicked:', relationshipId);
  }, []);

  // Clear highlighting when clicking elsewhere
  const handleBackgroundClick = useCallback(() => {
    setSelectedEntity(null);
    setHighlightedEntities(new Set());
  }, []);

  // Initialize ER entities and relationships
  useEffect(() => {
    if (entities && entities.length > 0) {
      console.log(`🔄 Processing ${entities.length} entities for ER conversion`);
      
      const convertedEntities = entities.map(entity => convertToEREntity(entity));
      
      // Debug: Check total attributes
      const totalAttributes = convertedEntities.reduce((total, entity) => total + entity.attributes.length, 0);
      console.log(`📊 Total attributes after conversion: ${totalAttributes}`);
      
      const generatedRelationships = generateRelationships(convertedEntities);
      
      setErEntities(convertedEntities);
      setRelationships(generatedRelationships);
    }
  }, [entities, convertToEREntity, generateRelationships]);

  // Filter entities based on search, layer, and domain
  const filteredEntities = erEntities.filter(entity => {
    const matchesSearch = searchTerm === '' || 
      entity.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      entity.attributes.some(attr => 
        attr.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
    
    const matchesLayer = selectedLayer === 'ALL' || entity.layer === selectedLayer;
    const matchesDomain = selectedDomain === 'ALL' || entity.domain === selectedDomain;
    
    return matchesSearch && matchesLayer && matchesDomain;
  });

  // Group entities by layer
  const entitiesByLayer = LAYER_ORDER.reduce((acc, layer) => {
    acc[layer] = filteredEntities.filter(entity => entity.layer === layer);
    return acc;
  }, {} as Record<LayerType, EREntity[]>);



  // Get layer statistics
  const getLayerStats = useCallback((layer: LayerType) => {
    const layerEntities = entitiesByLayer[layer] || [];
    const totalAttributes = layerEntities.reduce((total, entity) => total + entity.attributes.length, 0);
    const pkCount = layerEntities.reduce((total, entity) => 
      total + entity.attributes.filter(attr => attr.isPrimaryKey).length, 0);
    const fkCount = layerEntities.reduce((total, entity) => 
      total + entity.attributes.filter(attr => attr.isForeignKey).length, 0);
    
    return {
      entityCount: layerEntities.length,
      totalAttributes,
      pkCount,
      fkCount
    };
  }, [entitiesByLayer]);

  // Get overall statistics
  const getOverallStats = useCallback(() => {
    const totalEntities = erEntities.length;
    const totalAttributes = erEntities.reduce((total, entity) => total + entity.attributes.length, 0);
    const totalRelationships = relationships.length;
    const pkCount = erEntities.reduce((total, entity) => 
      total + entity.attributes.filter(attr => attr.isPrimaryKey).length, 0);
    const fkCount = erEntities.reduce((total, entity) => 
      total + entity.attributes.filter(attr => attr.isForeignKey).length, 0);
    
    return {
      totalEntities,
      totalAttributes,
      totalRelationships,
      pkCount,
      fkCount
    };
  }, [erEntities, relationships]);

  const overallStats = getOverallStats();

  return (
    <div className={`h-full bg-gray-50 ${className}`}>
      {/* Header with controls */}
      <div className="bg-white border-b border-gray-200 p-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-4">
            <motion.h2 
              className="text-xl font-semibold text-gray-900"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
            >
              ER Diagram - Vertical Layout
            </motion.h2>
            <motion.span 
              className="text-sm text-gray-500"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              {overallStats.totalEntities} entities, {overallStats.totalRelationships} relationships
            </motion.span>
            <motion.span 
              className="text-sm text-blue-600 font-medium"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              {overallStats.totalAttributes} total attributes
            </motion.span>
          </div>
          
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setShowRelationships(!showRelationships)}
              className={`px-3 py-1 text-sm rounded font-medium ${
                showRelationships 
                  ? 'bg-blue-100 text-blue-800 hover:bg-blue-200' 
                  : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
              }`}
            >
              {showRelationships ? '🔗 Hide Relationships' : '🔗 Show Relationships'}
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="flex items-center space-x-4">
          {/* Search */}
          <div className="flex-1 max-w-md">
            <input
              type="text"
              placeholder="Search entities and attributes..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* Layer Filter */}
          <select
            value={selectedLayer}
            onChange={(e) => setSelectedLayer(e.target.value as LayerType | 'ALL')}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="ALL">All Layers</option>
            <option value={LayerType.STRATEGIC}>Strategic</option>
            <option value={LayerType.TACTICAL}>Tactical</option>
            <option value={LayerType.OPERATIONAL}>Operational</option>
          </select>

          {/* Domain Filter */}
          <select
            value={selectedDomain}
            onChange={(e) => setSelectedDomain(e.target.value as DomainType | 'ALL')}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="ALL">All Domains</option>
            {Object.values(DomainType).map(domain => (
              <option key={domain} value={domain}>{domain}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Main content - Vertical scrolling layout */}
      <div className="flex-1 overflow-auto relative">
        <div className="max-w-7xl mx-auto p-6">
          {/* Overall Statistics */}
          <motion.div 
            className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Overall Statistics</h3>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">{overallStats.totalEntities}</div>
                <div className="text-sm text-gray-600">Entities</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">{overallStats.totalAttributes}</div>
                <div className="text-sm text-gray-600">Attributes</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">{overallStats.totalRelationships}</div>
                <div className="text-sm text-gray-600">Relationships</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-yellow-600">{overallStats.pkCount}</div>
                <div className="text-sm text-gray-600">Primary Keys</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-red-600">{overallStats.fkCount}</div>
                <div className="text-sm text-gray-600">Foreign Keys</div>
              </div>
            </div>
          </motion.div>

          {/* Layer Sections */}
          <AnimatePresence>
            {LAYER_ORDER.map((layer, layerIndex) => {
              const layerEntities = entitiesByLayer[layer];
              const layerStats = getLayerStats(layer);
              const layerColors = LAYER_COLORS[layer];
              
              if (layerEntities.length === 0) return null;
              
              return (
                <motion.div
                  key={layer}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: layerIndex * 0.1 }}
                  className="mb-8"
                >
                  <ERDSection
                    layer={layer}
                    entities={layerEntities}
                    relationships={showRelationships ? relationships : []}
                    layerStats={layerStats}
                    layerColors={layerColors}
                    selectedEntity={selectedEntity}
                    editingEntity={editingEntity}
                    highlightedEntities={highlightedEntities}
                    onEntityClick={handleEntityClick}
                    onEntityDoubleClick={handleEntityDoubleClick}
                    onRelationshipClick={handleRelationshipClick}
                    onRelationshipDoubleClick={handleRelationshipDoubleClick}
                  />
                </motion.div>
              );
            })}
          </AnimatePresence>

          {/* Relationship Overlay */}
          {showRelationships && relationships.length > 0 && (
            <ERDRelationshipOverlay
              relationships={relationships.map(rel => ({
                id: rel.id,
                sourceEntityId: rel.fromEntity,
                targetEntityId: rel.toEntity,
                sourceField: rel.fromAttribute,
                targetField: rel.toAttribute,
                cardinality: rel.type
              }))}
              entityPositions={entityPositions}
              selectedEntityId={selectedEntity || undefined}
              onRelationshipClick={handleRelationshipClick}
              onRelationshipDoubleClick={handleRelationshipDoubleClick}
            />
          )}

          {/* No results message */}
          {filteredEntities.length === 0 && (
            <motion.div 
              className="text-center py-12"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5 }}
            >
              <div className="text-gray-400 text-6xl mb-4">🔍</div>
              <h3 className="text-xl font-semibold text-gray-700 mb-2">No entities found</h3>
              <p className="text-gray-500">
                Try adjusting your search terms or filters to find what you're looking for.
              </p>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ERDVerticalLayout; 