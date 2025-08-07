import { EntityNode } from '@/types';
import { DatabaseAttribute, DatabaseIndex, DatabaseConstraint } from '@/components/ERDEntity';

export interface DatabaseEntityData {
  id: string;
  name: string;
  entityType: 'TABLE' | 'VIEW' | 'STORED_PROCEDURE' | 'FUNCTION' | 'TRIGGER';
  schema?: string;
  attributes: DatabaseAttribute[];
  indexes: DatabaseIndex[];
  constraints: DatabaseConstraint[];
  description?: string;
  rowCount?: number;
  sizeEstimate?: string;
}

export const convertToDatabaseEntity = (entity: EntityNode): DatabaseEntityData => {
  // Parse attributes from entity metadata
  const attributes: DatabaseAttribute[] = [];
  
  if (entity.metadata && (entity.metadata as any).properties && (entity.metadata as any).properties.fields) {
    const fields = (entity.metadata as any).properties.fields;
    const sampleValues = (entity.metadata as any).properties.sampleValues || {};
    const fkIntegrations = (entity.metadata as any).properties.fkIntegrations || [];
    
    fields.forEach((field: any, index: number) => {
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
      const fkReference = fkIntegrations.find((fk: any) => 
        fk.sourceField === fieldName || fieldName.includes(fk.sourceField)
      );
      
      // If field has FK tag but no reference found, try to infer from field name
      if (isForeignKey && !fkReference) {
        // Try to infer target entity from field name (e.g., "user_id" -> "user")
        const fieldNameLower = fieldName.toLowerCase();
        if (fieldNameLower.includes('_id')) {
          const potentialTarget = fieldNameLower.replace('_id', '').replace(/_/g, ' ');
          // Mark as FK if it looks like a foreign key
          isForeignKey = true;
        }
      }
      
      // Determine data type
      let dataType = field.type || 'VARCHAR(255)';
      if (fieldName.toLowerCase().includes('id') && isPrimaryKey) {
        dataType = 'BIGINT';
      } else if (fieldName.toLowerCase().includes('date') || fieldName.toLowerCase().includes('time')) {
        dataType = 'DATETIME';
      } else if (fieldName.toLowerCase().includes('email')) {
        dataType = 'VARCHAR(255)';
      } else if (fieldName.toLowerCase().includes('phone')) {
        dataType = 'VARCHAR(20)';
      } else if (fieldName.toLowerCase().includes('amount') || fieldName.toLowerCase().includes('price')) {
        dataType = 'DECIMAL(10,2)';
      } else if (fieldName.toLowerCase().includes('is_') || fieldName.toLowerCase().includes('has_')) {
        dataType = 'BOOLEAN';
      }
      
      attributes.push({
        id: `${entity.id}-attr-${index}`,
        name: fieldName.replace(/\(PK\)|\(FK\)/g, '').trim(),
        dataType,
        isPrimaryKey: isPrimaryKey,
        isForeignKey: isForeignKey,
        isNullable: !isPrimaryKey && !isForeignKey,
        isUnique: isPrimaryKey || field.isUnique || false,
        hasDefault: !!field.defaultValue || !!sampleValues[fieldName],
        defaultValue: field.defaultValue || sampleValues[fieldName],
        checkConstraint: field.checkConstraint,
        references: fkReference ? fkReference.targetEntity : undefined,
        description: field.description,
        columnSize: field.size,
        precision: field.precision,
        scale: field.scale
      });
    });
  }
  
  // Generate indexes based on attributes
  const indexes: DatabaseIndex[] = [];
  
  // Primary key index
  const primaryKeys = attributes.filter(attr => attr.isPrimaryKey);
  if (primaryKeys.length > 0) {
    indexes.push({
      id: `${entity.id}-pk-index`,
      name: `PRIMARY`,
      type: 'PRIMARY',
      columns: primaryKeys.map(pk => pk.name),
      description: 'Primary key index'
    });
  }
  
  // Foreign key indexes
  const foreignKeys = attributes.filter(attr => attr.isForeignKey);
  foreignKeys.forEach((fk, index) => {
    indexes.push({
      id: `${entity.id}-fk-index-${index}`,
      name: `idx_${entity.name.toLowerCase()}_${fk.name}`,
      type: 'INDEX',
      columns: [fk.name],
      description: `Foreign key index for ${fk.name}`
    });
  });
  
  // Unique indexes
  const uniqueAttributes = attributes.filter(attr => attr.isUnique && !attr.isPrimaryKey);
  uniqueAttributes.forEach((attr, index) => {
    indexes.push({
      id: `${entity.id}-unique-index-${index}`,
      name: `uk_${entity.name.toLowerCase()}_${attr.name}`,
      type: 'UNIQUE',
      columns: [attr.name],
      description: `Unique constraint on ${attr.name}`
    });
  });
  
  // Generate constraints
  const constraints: DatabaseConstraint[] = [];
  
  // NOT NULL constraints
  attributes.filter(attr => !attr.isNullable).forEach((attr, index) => {
    constraints.push({
      id: `${entity.id}-not-null-${index}`,
      name: `nn_${entity.name.toLowerCase()}_${attr.name}`,
      type: 'NOT_NULL',
      description: `NOT NULL constraint on ${attr.name}`
    });
  });
  
  // DEFAULT constraints
  attributes.filter(attr => attr.hasDefault).forEach((attr, index) => {
    constraints.push({
      id: `${entity.id}-default-${index}`,
      name: `df_${entity.name.toLowerCase()}_${attr.name}`,
      type: 'DEFAULT',
      expression: attr.defaultValue,
      description: `DEFAULT constraint on ${attr.name}`
    });
  });
  
  // CHECK constraints
  attributes.filter(attr => attr.checkConstraint).forEach((attr, index) => {
    constraints.push({
      id: `${entity.id}-check-${index}`,
      name: `ck_${entity.name.toLowerCase()}_${attr.name}`,
      type: 'CHECK',
      expression: attr.checkConstraint,
      description: `CHECK constraint on ${attr.name}`
    });
  });
  
  // Determine entity type based on domain and name
  let entityType: 'TABLE' | 'VIEW' | 'STORED_PROCEDURE' | 'FUNCTION' | 'TRIGGER' = 'TABLE';
  
  if (entity.name.toLowerCase().includes('view')) {
    entityType = 'VIEW';
  } else if (entity.name.toLowerCase().includes('proc') || entity.name.toLowerCase().includes('sp_')) {
    entityType = 'STORED_PROCEDURE';
  } else if (entity.name.toLowerCase().includes('func') || entity.name.toLowerCase().includes('fn_')) {
    entityType = 'FUNCTION';
  } else if (entity.name.toLowerCase().includes('trigger')) {
    entityType = 'TRIGGER';
  }
  
  // Generate row count and size estimate
  const rowCount = Math.floor(Math.random() * 100000) + 1000; // Simulated data
  const sizeEstimate = `${(Math.random() * 100 + 10).toFixed(1)} MB`;
  
  return {
    id: entity.id,
    name: entity.name,
    entityType,
    schema: entity.domain || 'default',
    attributes,
    indexes,
    constraints,
    description: `Database entity for ${entity.name}`,
    rowCount,
    sizeEstimate
  };
};

export const convertEntitiesToDatabaseFormat = (entities: EntityNode[]): DatabaseEntityData[] => {
  return entities.map(convertToDatabaseEntity);
}; 