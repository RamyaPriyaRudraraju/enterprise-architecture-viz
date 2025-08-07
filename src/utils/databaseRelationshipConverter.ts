import { EntityNode } from '@/types';
import { 
  RelationshipType as EntityRelationshipType, 
  RelationshipCategory,
  RelationshipStrength,
  RelationshipDirection
} from '@/types';

// Define the types that were missing from ERDRelationshipConnector
export type RelationshipType = 'ONE_TO_ONE' | 'ONE_TO_MANY' | 'MANY_TO_ONE' | 'MANY_TO_MANY';
export type CardinalityType = '1' | 'M';
export type RelationshipEnd = {
  cardinality: CardinalityType;
  isOptional: boolean;
  isIdentifying: boolean;
  participation: 'TOTAL' | 'PARTIAL';
  role?: string;
};
export type CascadeOption = {
  onDelete: 'CASCADE' | 'SET_NULL' | 'RESTRICT' | 'NO_ACTION';
  onUpdate: 'CASCADE' | 'SET_NULL' | 'RESTRICT' | 'NO_ACTION';
};

export interface DatabaseRelationshipData {
  id: string;
  sourceId: string;
  targetId: string;
  sourcePosition: { x: number; y: number };
  targetPosition: { x: number; y: number };
  relationshipType: RelationshipType;
  sourceEnd: RelationshipEnd;
  targetEnd: RelationshipEnd;
  label?: string;
  foreignKey?: string;
  cascadeOptions?: CascadeOption;
  isIdentifying: boolean;
  isWeakRelationship: boolean;
  isSelfReferencing: boolean;
  constraintName?: string;
  description?: string;
}

export const convertToDatabaseRelationship = (
  sourceEntity: EntityNode,
  targetEntity: EntityNode,
  relationshipData: any
): DatabaseRelationshipData => {
  console.log('🔍 [Relationship Converter] convertToDatabaseRelationship called with:');
  console.log('  Source Entity:', sourceEntity.name);
  console.log('  Target Entity:', targetEntity.name);
  console.log('  Relationship Data:', relationshipData);
  
  // Determine relationship type based on metadata and relationshipData
  let relationshipType: RelationshipType = 'ONE_TO_MANY';
  let sourceCardinality: CardinalityType = '1';
  let targetCardinality: CardinalityType = 'M';
  let isIdentifying = true;
  let isWeakRelationship = false;
  let isSelfReferencing = sourceEntity.id === targetEntity.id;
  
  // Use relationshipData if provided (from Excel parsing)
  if (relationshipData && relationshipData.type) {
    console.log(`  🔍 Using relationship type from Excel: ${relationshipData.type}`);
    switch (relationshipData.type) {
      case 'one-to-one':
        relationshipType = 'ONE_TO_ONE';
        sourceCardinality = '1';
        targetCardinality = '1';
        break;
      case 'one-to-many':
        relationshipType = 'ONE_TO_MANY';
        sourceCardinality = '1';
        targetCardinality = 'M';
        break;
      case 'many-to-one':
        relationshipType = 'MANY_TO_ONE';
        sourceCardinality = 'M';
        targetCardinality = '1';
        break;
      case 'many-to-many':
        relationshipType = 'MANY_TO_MANY';
        sourceCardinality = 'M';
        targetCardinality = 'M';
        isIdentifying = false;
        isWeakRelationship = true;
        break;
    }
  }

  // Analyze relationship based on entity metadata
  if (sourceEntity.metadata && targetEntity.metadata) {
    const sourceFields = (sourceEntity.metadata as any).properties?.fields || [];
    const targetFields = (targetEntity.metadata as any).properties?.fields || [];
    const sourceFKs = (sourceEntity.metadata as any).properties?.fkIntegrations || [];
    const targetFKs = (targetEntity.metadata as any).properties?.fkIntegrations || [];

    // Check for foreign key relationships
    const sourceHasFK = sourceFKs.some((fk: any) => fk.targetEntity === targetEntity.name);
    const targetHasFK = targetFKs.some((fk: any) => fk.targetEntity === sourceEntity.name);

    if (sourceHasFK && targetHasFK) {
      // Many-to-many relationship
      relationshipType = 'MANY_TO_MANY';
      sourceCardinality = 'M';
      targetCardinality = 'M';
      isIdentifying = false;
      isWeakRelationship = true;
    } else if (sourceHasFK) {
      // One-to-many (source has FK to target)
      relationshipType = 'MANY_TO_ONE';
      sourceCardinality = 'M';
      targetCardinality = '1';
    } else if (targetHasFK) {
      // One-to-many (target has FK to source)
      relationshipType = 'ONE_TO_MANY';
      sourceCardinality = '1';
      targetCardinality = 'M';
    } else {
      // Default to one-to-many
      relationshipType = 'ONE_TO_MANY';
      sourceCardinality = '1';
      targetCardinality = 'M';
    }

    // Check for one-to-one relationships
    const sourceUniqueFields = sourceFields.filter((f: any) => f.isUnique && !f.isPrimaryKey);
    const targetUniqueFields = targetFields.filter((f: any) => f.isUnique && !f.isPrimaryKey);
    
    if (sourceUniqueFields.length > 0 && targetUniqueFields.length > 0) {
      relationshipType = 'ONE_TO_ONE';
      sourceCardinality = '1';
      targetCardinality = '1';
    }
  }

  // Determine foreign key field from relationships array
  let foreignKey: string | undefined;
  if (sourceEntity.relationships && Array.isArray(sourceEntity.relationships)) {
    const relationshipToTarget = sourceEntity.relationships.find((rel: any) => 
      rel.targetEntity === targetEntity.name || rel.targetEntity === targetEntity.id
    );
    if (relationshipToTarget) {
      foreignKey = relationshipToTarget.sourceField;
      console.log(`  🔍 Found foreign key: ${foreignKey} for relationship to ${targetEntity.name}`);
    }
  }
  
  // Use relationshipData if provided (from Excel parsing)
  if (relationshipData && relationshipData.sourceField) {
    foreignKey = relationshipData.sourceField;
    console.log(`  🔍 Using foreign key from relationshipData: ${foreignKey}`);
  }

  // Fallback to metadata approach
  if (!foreignKey && sourceEntity.metadata) {
    const sourceFKs = (sourceEntity.metadata as any).properties?.fkIntegrations || [];
    const fkToTarget = sourceFKs.find((fk: any) => fk.targetEntity === targetEntity.name);
    if (fkToTarget) {
      foreignKey = fkToTarget.sourceField;
    }
  }

  if (!foreignKey && targetEntity.metadata) {
    const targetFKs = (targetEntity.metadata as any).properties?.fkIntegrations || [];
    const fkToSource = targetFKs.find((fk: any) => fk.targetEntity === sourceEntity.name);
    if (fkToSource) {
      foreignKey = fkToSource.sourceField;
    }
  }

  // Generate cascade options
  const cascadeOptions: CascadeOption = {
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE'
  };

  // Determine if relationship is identifying
  if (relationshipType === 'MANY_TO_MANY' || isWeakRelationship) {
    isIdentifying = false;
  }

  // Create relationship ends
  const sourceEnd: RelationshipEnd = {
    cardinality: sourceCardinality as CardinalityType,
    isOptional: false, // Default to required
    isIdentifying,
    participation: isIdentifying ? 'TOTAL' : 'PARTIAL',
    role: relationshipData?.sourceRole || undefined
  };

  const targetEnd: RelationshipEnd = {
    cardinality: targetCardinality as CardinalityType,
    isOptional: false, // Default to required
    isIdentifying,
    participation: isIdentifying ? 'TOTAL' : 'PARTIAL',
    role: relationshipData?.targetRole || undefined
  };
  
  console.log(`  🔍 Created relationship ends:`, { sourceEnd, targetEnd });

  // Generate relationship label
  let label = relationshipData?.label;
  if (!label) {
    const sourceName = sourceEntity.name.toLowerCase().replace(/\s+/g, '_');
    const targetName = targetEntity.name.toLowerCase().replace(/\s+/g, '_');
    
    if (isSelfReferencing) {
      label = `${sourceName}_self`;
    } else {
      label = `${sourceName}_to_${targetName}`;
    }
  }

  // Generate constraint name
  const constraintName = relationshipData?.constraintName || 
    `fk_${sourceEntity.name.toLowerCase().replace(/\s+/g, '_')}_${targetEntity.name.toLowerCase().replace(/\s+/g, '_')}`;

  // Use entity positions if available, otherwise use fallback
  const sourcePosition = sourceEntity.position || { x: 0, y: 0 };
  const targetPosition = targetEntity.position || { x: 0, y: 0 };

  const result = {
    id: relationshipData?.id || `rel_${sourceEntity.id}_${targetEntity.id}`,
    sourceId: sourceEntity.id,
    targetId: targetEntity.id,
    sourcePosition,
    targetPosition,
    relationshipType,
    sourceEnd,
    targetEnd,
    label,
    foreignKey,
    cascadeOptions,
    isIdentifying,
    isWeakRelationship,
    isSelfReferencing,
    constraintName,
    description: relationshipData?.description || `Relationship between ${sourceEntity.name} and ${targetEntity.name}`
  };
  
  console.log(`  ✅ Final database relationship result:`, result);
  return result;
};

export const generateRelationshipsFromEntities = (entities: EntityNode[]): DatabaseRelationshipData[] => {
  const relationships: DatabaseRelationshipData[] = [];
  
  console.log(`🔍 generateRelationshipsFromEntities: Processing ${entities.length} entities (FK Integration only)`);
  
  // Use the EXACT same position calculation logic as ERDiagramVisualization.convertToEREntity
  const calculateEntityPosition = (entity: EntityNode, index: number) => {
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
    
    console.log(`📍 [Relationship Generator] Entity "${entity.name}" position: {x: ${baseX}, y: ${baseY}}`);
    
    return { x: baseX, y: baseY };
  };

  // Create a map of entity names to their indices for position calculation
  const entityIndexMap = new Map<string, number>();
  entities.forEach((entity, index) => {
    entityIndexMap.set(entity.name.toLowerCase(), index);
    entityIndexMap.set(entity.id, index);
  });

  // Process each entity for FK relationships
  entities.forEach((entity, entityIndex) => {
    console.log(`🔍 Checking entity "${entity.name}" for FK relationships`);
    
    if (entity.relationships && Array.isArray(entity.relationships)) {
      entity.relationships.forEach((rel, relIndex) => {
        console.log(`  🔗 Processing FK relationship ${relIndex + 1}:`, rel);
        
        // Find target entity
        const targetEntityName = rel.targetEntity || rel.sourceEntity;
        const targetEntity = entities.find(e => 
          e.name.toLowerCase() === targetEntityName?.toLowerCase() || 
          e.id === targetEntityName
        );
        
        if (targetEntity) {
          const sourceIndex = entityIndex;
          const targetIndex = entityIndexMap.get(targetEntity.name.toLowerCase()) || entityIndexMap.get(targetEntity.id) || 0;
          
          const sourcePosition = calculateEntityPosition(entity, sourceIndex);
          const targetPosition = calculateEntityPosition(targetEntity, targetIndex);
          
          const relationship = convertToDatabaseRelationship(entity, targetEntity, rel);
          relationship.sourcePosition = sourcePosition;
          relationship.targetPosition = targetPosition;
          
          console.log(`✅ Created FK relationship: ${entity.name} → ${targetEntity.name}`);
          console.log(`📍 Source position:`, sourcePosition);
          console.log(`📍 Target position:`, targetPosition);
          
          relationships.push(relationship);
        } else {
          console.warn(`⚠️ Could not find target entity "${targetEntityName}" for relationship from "${entity.name}"`);
        }
      });
    }
  });

  console.log(`🎯 Generated ${relationships.length} relationships from entities`);
  return relationships;
};

const checkEntityRelationship = (sourceEntity: EntityNode, targetEntity: EntityNode): boolean => {
  // Check if source entity has relationships array with target entity
  if (sourceEntity.relationships && Array.isArray(sourceEntity.relationships)) {
    const hasRelationshipToTarget = sourceEntity.relationships.some((rel: any) => 
      rel.targetEntity === targetEntity.name || rel.targetEntity === targetEntity.id
    );
    if (hasRelationshipToTarget) return true;
  }

  // Check if target entity has relationships array with source entity
  if (targetEntity.relationships && Array.isArray(targetEntity.relationships)) {
    const hasRelationshipToSource = targetEntity.relationships.some((rel: any) => 
      rel.targetEntity === sourceEntity.name || rel.targetEntity === sourceEntity.id
    );
    if (hasRelationshipToSource) return true;
  }

  // Check if source entity has foreign key to target (legacy metadata approach)
  if (sourceEntity.metadata) {
    const sourceFKs = (sourceEntity.metadata as any).properties?.fkIntegrations || [];
    const hasFKToTarget = sourceFKs.some((fk: any) => fk.targetEntity === targetEntity.name);
    if (hasFKToTarget) return true;
  }

  // Check if target entity has foreign key to source (legacy metadata approach)
  if (targetEntity.metadata) {
    const targetFKs = (targetEntity.metadata as any).properties?.fkIntegrations || [];
    const hasFKToSource = targetFKs.some((fk: any) => fk.targetEntity === sourceEntity.name);
    if (hasFKToSource) return true;
  }

  // Check for shared domain or layer relationships
  if (sourceEntity.domain === targetEntity.domain || sourceEntity.layer === targetEntity.layer) {
    // Check if entities have similar naming patterns
    const sourceName = sourceEntity.name.toLowerCase();
    const targetName = targetEntity.name.toLowerCase();
    
    // Common relationship patterns
    const relationshipPatterns = [
      /user|account|profile/,
      /order|invoice|payment/,
      /product|item|category/,
      /customer|client|contact/,
      /employee|staff|manager/
    ];

    for (const pattern of relationshipPatterns) {
      if (pattern.test(sourceName) && pattern.test(targetName)) {
        return true;
      }
    }
  }

  return false;
};

export const convertRelationshipsToDatabaseFormat = (
  entities: EntityNode[],
  existingRelationships: any[] = []
): DatabaseRelationshipData[] => {
  console.log(`🔧 convertRelationshipsToDatabaseFormat: Starting conversion`);
  console.log(`📊 Input: ${entities.length} entities, ${existingRelationships.length} existing relationships`);
  
  // Debug: Check if entities have relationships
  const entitiesWithRelationships = entities.filter(e => e.relationships && e.relationships.length > 0);
  console.log(`🔍 Entities with relationships: ${entitiesWithRelationships.length}`);
  entitiesWithRelationships.forEach((entity, index) => {
    console.log(`  📋 Entity "${entity.name}" has ${entity.relationships?.length || 0} relationships:`, 
      entity.relationships?.map(r => `${r.sourceEntity} → ${r.targetEntity}`));
  });
  
  const relationships: DatabaseRelationshipData[] = [];

  // Use the EXACT same position calculation logic as ERDiagramVisualization.convertToEREntity
  const calculateEntityPosition = (entity: EntityNode, index: number) => {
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
    
    console.log(`📍 [Relationship Converter] Entity "${entity.name}" position: {x: ${baseX}, y: ${baseY}}`);
    
    return { x: baseX, y: baseY };
  };

  // Create a map of entity names to their indices for position calculation
  const entityIndexMap = new Map<string, number>();
  entities.forEach((entity, index) => {
    entityIndexMap.set(entity.name.toLowerCase(), index);
    entityIndexMap.set(entity.id, index);
  });

  // Process existing relationships
  existingRelationships.forEach((rel, index) => {
    console.log(`🔗 Processing existing relationship ${index + 1}:`, rel);
    
    const sourceEntity = entities.find(e => e.name.toLowerCase() === rel.fromEntity?.toLowerCase() || e.id === rel.fromEntity);
    const targetEntity = entities.find(e => e.name.toLowerCase() === rel.toEntity?.toLowerCase() || e.id === rel.toEntity);
    
    if (sourceEntity && targetEntity) {
      const sourceIndex = entityIndexMap.get(sourceEntity.name.toLowerCase()) || entityIndexMap.get(sourceEntity.id) || 0;
      const targetIndex = entityIndexMap.get(targetEntity.name.toLowerCase()) || entityIndexMap.get(targetEntity.id) || 0;
      
      const sourcePosition = calculateEntityPosition(sourceEntity, sourceIndex);
      const targetPosition = calculateEntityPosition(targetEntity, targetIndex);
      
      const relationship = convertToDatabaseRelationship(sourceEntity, targetEntity, rel);
      relationship.sourcePosition = sourcePosition;
      relationship.targetPosition = targetPosition;
      
      console.log(`✅ Created relationship: ${sourceEntity.name} → ${targetEntity.name}`);
      console.log(`📍 Source position:`, sourcePosition);
      console.log(`📍 Target position:`, targetPosition);
      
      relationships.push(relationship);
    } else {
      console.warn(`⚠️ Could not find entities for relationship:`, rel);
    }
  });

  // Process FK Integration relationships from entity metadata
  entities.forEach((entity, entityIndex) => {
    console.log(`🔍 Checking entity "${entity.name}" for FK relationships`);
    
    if (entity.relationships && Array.isArray(entity.relationships)) {
      console.log(`  📋 Entity "${entity.name}" has ${entity.relationships.length} relationships`);
      
      entity.relationships.forEach((rel, relIndex) => {
        console.log(`  🔗 Processing FK relationship ${relIndex + 1}:`, rel);
        
        // Find target entity
        const targetEntityName = rel.targetEntity || rel.sourceEntity;
        const targetEntity = entities.find(e => 
          e.name.toLowerCase() === targetEntityName?.toLowerCase() || 
          e.id === targetEntityName
        );
        
        if (targetEntity) {
          const sourceIndex = entityIndex;
          const targetIndex = entityIndexMap.get(targetEntity.name.toLowerCase()) || entityIndexMap.get(targetEntity.id) || 0;
          
          const sourcePosition = calculateEntityPosition(entity, sourceIndex);
          const targetPosition = calculateEntityPosition(targetEntity, targetIndex);
          
          const relationship = convertToDatabaseRelationship(entity, targetEntity, rel);
          relationship.sourcePosition = sourcePosition;
          relationship.targetPosition = targetPosition;
          
          console.log(`✅ Created FK relationship: ${entity.name} → ${targetEntity.name}`);
          console.log(`📍 Source position:`, sourcePosition);
          console.log(`📍 Target position:`, targetPosition);
          
          // Validate relationship data
          const isValid = relationship.sourcePosition && relationship.targetPosition && 
            typeof relationship.sourcePosition.x === 'number' && typeof relationship.sourcePosition.y === 'number' &&
            typeof relationship.targetPosition.x === 'number' && typeof relationship.targetPosition.y === 'number';
          
          console.log(`✅ Relationship data validation: ${isValid ? 'PASS' : 'FAIL'}`);
          
          relationships.push(relationship);
        } else {
          console.warn(`⚠️ Could not find target entity "${targetEntityName}" for relationship from "${entity.name}"`);
          console.warn(`  Available entities:`, entities.map(e => e.name));
        }
      });
    } else {
      console.log(`  ⚠️ Entity "${entity.name}" has no relationships array`);
    }
  });

  console.log(`🎯 Final relationship count: ${relationships.length}`);
  console.log(`🔍 Relationship summary:`, relationships.map(r => ({
    id: r.id,
    source: r.sourceId,
    target: r.targetId,
    sourcePos: r.sourcePosition,
    targetPos: r.targetPosition,
    valid: r.sourcePosition && r.targetPosition && 
           typeof r.sourcePosition.x === 'number' && typeof r.sourcePosition.y === 'number' &&
           typeof r.targetPosition.x === 'number' && typeof r.targetPosition.y === 'number'
  })));
  
  return relationships;
}; 