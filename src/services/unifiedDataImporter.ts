import { EntityNode } from '@/types';
import { DatabaseSchemaParser, DDLParseResult, DatabaseConnection } from './databaseSchemaParser';
import { ExcelParserService, ParseResult } from './excelParser';

export interface ImportSource {
  type: 'excel' | 'ddl' | 'database' | 'documentation';
  content?: string;
  file?: File;
  connection?: DatabaseConnection;
  vendor?: string;
  options?: ImportOptions;
}

export interface ImportOptions {
  autoDetectRelationships?: boolean;
  inferDataTypes?: boolean;
  validateConstraints?: boolean;
  generateIndexes?: boolean;
  mergeDuplicates?: boolean;
  preserveComments?: boolean;
}

export interface UnifiedImportResult {
  entities: EntityNode[];
  relationships: any[];
  errors: any[];
  warnings: any[];
  statistics: {
    totalEntities: number;
    totalRelationships: number;
    sourceBreakdown: {
      excel: number;
      ddl: number;
      database: number;
      documentation: number;
    };
    entityTypes: {
      tables: number;
      views: number;
      procedures: number;
      functions: number;
      triggers: number;
    };
  };
  metadata: {
    importDate: string;
    sources: ImportSource[];
    processingTime: number;
    vendor: string;
  };
}

export class UnifiedDataImporter {
  private excelParser: ExcelParserService;
  private dbSchemaParser: DatabaseSchemaParser;
  private mergeStrategy: 'append' | 'replace' | 'merge' = 'merge';

  constructor() {
    this.excelParser = new ExcelParserService();
    this.dbSchemaParser = new DatabaseSchemaParser();
  }

  /**
   * Import data from multiple sources
   */
  async importFromMultipleSources(sources: ImportSource[]): Promise<UnifiedImportResult> {
    const startTime = Date.now();
    const allEntities: EntityNode[] = [];
    const allRelationships: any[] = [];
    const allErrors: any[] = [];
    const allWarnings: any[] = [];
    const sourceBreakdown = { excel: 0, ddl: 0, database: 0, documentation: 0 };

    for (const source of sources) {
      try {
        const result = await this.importFromSource(source);
        
        allEntities.push(...result.entities);
        // ParseResult doesn't have relationships, so we'll extract them from entities
        const entityRelationships = result.entities.flatMap(entity => entity.relationships || []);
        allRelationships.push(...entityRelationships);
        allErrors.push(...result.errors);
        allWarnings.push(...result.warnings);
        
        // Update source breakdown
        switch (source.type) {
          case 'excel':
            sourceBreakdown.excel += result.entities.length;
            break;
          case 'ddl':
            sourceBreakdown.ddl += result.entities.length;
            break;
          case 'database':
            sourceBreakdown.database += result.entities.length;
            break;
          case 'documentation':
            sourceBreakdown.documentation += result.entities.length;
            break;
        }
      } catch (error) {
        allErrors.push({
          source: source.type,
          message: error instanceof Error ? error.message : 'Unknown error',
          timestamp: new Date().toISOString(),
        });
      }
    }

    // Merge and deduplicate entities
    const mergedEntities = this.mergeEntities(allEntities);
    const mergedRelationships = this.mergeRelationships(allRelationships);

    // Generate statistics
    const statistics = this.generateStatistics(mergedEntities, mergedRelationships, sourceBreakdown);

    return {
      entities: mergedEntities,
      relationships: mergedRelationships,
      errors: allErrors,
      warnings: allWarnings,
      statistics,
      metadata: {
        importDate: new Date().toISOString(),
        sources,
        processingTime: Date.now() - startTime,
        vendor: this.detectVendor(sources),
      },
    };
  }

  /**
   * Import from a single source
   */
  private async importFromSource(source: ImportSource): Promise<{
    entities: EntityNode[];
    relationships: any[];
    errors: any[];
    warnings: any[];
  }> {
    switch (source.type) {
      case 'excel':
        return this.importFromExcel(source);
      case 'ddl':
        return this.importFromDDL(source);
      case 'database':
        return this.importFromDatabase(source);
      case 'documentation':
        return this.importFromDocumentation(source);
      default:
        throw new Error(`Unsupported import source type: ${source.type}`);
    }
  }

  /**
   * Import from Excel file
   */
  private async importFromExcel(source: ImportSource): Promise<{
    entities: EntityNode[];
    relationships: any[];
    errors: any[];
    warnings: any[];
  }> {
    if (!source.file) {
      throw new Error('Excel import requires a file');
    }

    const result = await this.excelParser.parseExcelFile(source.file);
    
    return {
      entities: result.entities,
      relationships: result.entities.flatMap(entity => entity.relationships || []),
      errors: result.errors,
      warnings: result.warnings,
    };
  }

  /**
   * Import from DDL content
   */
  private async importFromDDL(source: ImportSource): Promise<{
    entities: EntityNode[];
    relationships: any[];
    errors: any[];
    warnings: any[];
  }> {
    if (!source.content) {
      throw new Error('DDL import requires content');
    }

    const vendor = source.vendor || 'postgresql';
    const result = await this.dbSchemaParser.parseDDLFile(source.content, vendor);
    
    return {
      entities: result.entities,
      relationships: result.relationships,
      errors: result.errors,
      warnings: result.warnings,
    };
  }

  /**
   * Import from database connection
   */
  private async importFromDatabase(source: ImportSource): Promise<{
    entities: EntityNode[];
    relationships: any[];
    errors: any[];
    warnings: any[];
  }> {
    if (!source.connection) {
      throw new Error('Database import requires connection details');
    }

    // This would require proper database connection handling
    // For now, return empty result with security warning
    return {
      entities: [],
      relationships: [],
      errors: [{
        message: 'Database connection import requires proper security implementation',
        severity: 'warning',
      }],
      warnings: [],
    };
  }

  /**
   * Import from documentation
   */
  private async importFromDocumentation(source: ImportSource): Promise<{
    entities: EntityNode[];
    relationships: any[];
    errors: any[];
    warnings: any[];
  }> {
    if (!source.content) {
      throw new Error('Documentation import requires content');
    }

    const result = await this.dbSchemaParser.parseDocumentationFile(source.content);
    
    return {
      entities: result.entities,
      relationships: result.relationships,
      errors: result.errors,
      warnings: result.warnings,
    };
  }

  /**
   * Merge entities from multiple sources
   */
  private mergeEntities(entities: EntityNode[]): EntityNode[] {
    const entityMap = new Map<string, EntityNode>();

    for (const entity of entities) {
      const existing = entityMap.get(entity.id);
      
      if (existing) {
        // Merge entity data
        entityMap.set(entity.id, this.mergeEntityData(existing, entity));
      } else {
        entityMap.set(entity.id, entity);
      }
    }

    return Array.from(entityMap.values());
  }

  /**
   * Merge entity data from different sources
   */
  private mergeEntityData(existing: EntityNode, incoming: EntityNode): EntityNode {
    const merged: EntityNode = {
      ...existing,
      metadata: {
        ...existing.metadata,
        ...incoming.metadata,
        properties: {
          fields: this.mergeFields(
            existing.metadata?.properties?.fields || [],
            incoming.metadata?.properties?.fields || []
          ),
          sampleValues: {
            ...existing.metadata?.properties?.sampleValues,
            ...incoming.metadata?.properties?.sampleValues,
          },
          fkIntegrations: [
            ...(existing.metadata?.properties?.fkIntegrations || []),
            ...(incoming.metadata?.properties?.fkIntegrations || []),
          ],
        },
        customFields: {
          ...existing.metadata?.customFields,
          ...incoming.metadata?.customFields,
          sources: [
            ...(existing.metadata?.customFields?.sources || []),
            incoming.metadata?.customFields?.source || 'unknown',
          ],
        },
      },
    };

    return merged;
  }

  /**
   * Merge fields from different sources
   */
  private mergeFields(existing: any[], incoming: any[]): any[] {
    const fieldMap = new Map<string, any>();

    // Add existing fields
    for (const field of existing) {
      fieldMap.set(field.name, field);
    }

    // Merge incoming fields
    for (const field of incoming) {
      const existingField = fieldMap.get(field.name);
      
      if (existingField) {
        // Merge field properties
        fieldMap.set(field.name, {
          ...existingField,
          ...field,
          dataType: field.dataType || existingField.dataType,
          isPrimaryKey: existingField.isPrimaryKey || field.isPrimaryKey,
          isForeignKey: existingField.isForeignKey || field.isForeignKey,
          isNullable: existingField.isNullable && field.isNullable,
          hasDefault: existingField.hasDefault || field.hasDefault,
          defaultValue: field.defaultValue || existingField.defaultValue,
          description: field.description || existingField.description,
        });
      } else {
        fieldMap.set(field.name, field);
      }
    }

    return Array.from(fieldMap.values());
  }

  /**
   * Merge relationships from multiple sources
   */
  private mergeRelationships(relationships: any[]): any[] {
    const relationshipMap = new Map<string, any>();

    for (const relationship of relationships) {
      const key = `${relationship.fromEntity}.${relationship.fromAttribute}_${relationship.toEntity}.${relationship.toAttribute}`;
      
      if (!relationshipMap.has(key)) {
        relationshipMap.set(key, relationship);
      }
    }

    return Array.from(relationshipMap.values());
  }

  /**
   * Generate comprehensive statistics
   */
  private generateStatistics(
    entities: EntityNode[],
    relationships: any[],
    sourceBreakdown: any
  ): UnifiedImportResult['statistics'] {
    const entityTypes = {
      tables: entities.filter(e => e.metadata?.customFields?.entityType === 'TABLE').length,
      views: entities.filter(e => e.metadata?.customFields?.entityType === 'VIEW').length,
      procedures: entities.filter(e => e.metadata?.customFields?.entityType === 'STORED_PROCEDURE').length,
      functions: entities.filter(e => e.metadata?.customFields?.entityType === 'FUNCTION').length,
      triggers: entities.filter(e => e.metadata?.customFields?.entityType === 'TRIGGER').length,
    };

    return {
      totalEntities: entities.length,
      totalRelationships: relationships.length,
      sourceBreakdown,
      entityTypes,
    };
  }

  /**
   * Detect vendor from sources
   */
  private detectVendor(sources: ImportSource[]): string {
    for (const source of sources) {
      if (source.vendor) {
        return source.vendor;
      }
    }
    return 'postgresql'; // Default vendor
  }

  /**
   * Validate import sources
   */
  validateSources(sources: ImportSource[]): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    for (const source of sources) {
      switch (source.type) {
        case 'excel':
          if (!source.file) {
            errors.push('Excel source requires a file');
          }
          break;
        case 'ddl':
          if (!source.content) {
            errors.push('DDL source requires content');
          }
          break;
        case 'database':
          if (!source.connection) {
            errors.push('Database source requires connection details');
          }
          break;
        case 'documentation':
          if (!source.content) {
            errors.push('Documentation source requires content');
          }
          break;
      }
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }

  /**
   * Export unified data to different formats
   */
  async exportToFormat(
    data: UnifiedImportResult,
    format: 'json' | 'excel' | 'ddl' | 'erd'
  ): Promise<string | Blob> {
    switch (format) {
      case 'json':
        return this.exportToJSON(data);
      case 'excel':
        return this.exportToExcel(data);
      case 'ddl':
        return this.exportToDDL(data);
      case 'erd':
        return this.exportToERD(data);
      default:
        throw new Error(`Unsupported export format: ${format}`);
    }
  }

  /**
   * Export to JSON format
   */
  private exportToJSON(data: UnifiedImportResult): string {
    return JSON.stringify(data, null, 2);
  }

  /**
   * Export to Excel format
   */
  private exportToExcel(data: UnifiedImportResult): Blob {
    // Implementation would create Excel file with entities and relationships
    // This is a placeholder
    const content = JSON.stringify(data.entities, null, 2);
    return new Blob([content], { type: 'application/json' });
  }

  /**
   * Export to DDL format
   */
  private exportToDDL(data: UnifiedImportResult): string {
    let ddl = '';
    
    for (const entity of data.entities) {
      const entityType = entity.metadata?.customFields?.entityType || 'TABLE';
      
      if (entityType === 'TABLE') {
        ddl += this.generateCreateTableDDL(entity);
      } else if (entityType === 'VIEW') {
        ddl += this.generateCreateViewDDL(entity);
      }
    }

    // Add foreign key constraints
    for (const relationship of data.relationships) {
      ddl += this.generateForeignKeyDDL(relationship);
    }

    return ddl;
  }

  /**
   * Export to ERD format
   */
  private exportToERD(data: UnifiedImportResult): string {
    // Generate ERD-specific format (e.g., Mermaid, PlantUML)
    let erd = 'erDiagram\n';
    
    for (const entity of data.entities) {
      erd += `    ${entity.name} {\n`;
      
      const fields = entity.metadata?.properties?.fields || [];
      for (const field of fields as any[]) {
        const pk = field.isPrimaryKey ? ' PK' : '';
        const fk = field.isForeignKey ? ' FK' : '';
        const nullable = field.isNullable ? '' : ' NOT NULL';
        erd += `        ${field.dataType} ${field.name}${pk}${fk}${nullable}\n`;
      }
      
      erd += '    }\n';
    }

    // Add relationships
    for (const relationship of data.relationships) {
      erd += `    ${relationship.fromEntity} ||--o{ ${relationship.toEntity} : "${relationship.constraintName}"\n`;
    }

    return erd;
  }

  /**
   * Generate CREATE TABLE DDL
   */
  private generateCreateTableDDL(entity: EntityNode): string {
    const fields = entity.metadata?.properties?.fields || [];
    const schema = entity.metadata?.customFields?.schema || 'public';
    
    let ddl = `CREATE TABLE ${schema}.${entity.name} (\n`;
    
    const fieldDefinitions = fields.map(field => {
      let def = `  ${field.name} ${field.dataType}`;
      if (!field.isNullable) def += ' NOT NULL';
      if (field.hasDefault && field.defaultValue) def += ` DEFAULT ${field.defaultValue}`;
      if (field.isPrimaryKey) def += ' PRIMARY KEY';
      return def;
    });
    
    ddl += fieldDefinitions.join(',\n');
    ddl += '\n);\n\n';
    
    return ddl;
  }

  /**
   * Generate CREATE VIEW DDL
   */
  private generateCreateViewDDL(entity: EntityNode): string {
    const schema = entity.metadata?.customFields?.schema || 'public';
    return `CREATE VIEW ${schema}.${entity.name} AS\nSELECT * FROM ${entity.name};\n\n`;
  }

  /**
   * Generate FOREIGN KEY DDL
   */
  private generateForeignKeyDDL(relationship: { fromEntity: string; toEntity: string; constraintName: string; fromAttribute: string; toAttribute: string; onDelete?: string; onUpdate?: string }): string {
    const schema = relationship.fromEntity.split('.')[0] || 'public';
    const table = relationship.fromEntity.split('.')[1] || relationship.fromEntity;
    
    let ddl = `ALTER TABLE ${schema}.${table}\n`;
    ddl += `ADD CONSTRAINT ${relationship.constraintName}\n`;
    ddl += `FOREIGN KEY (${relationship.fromAttribute})\n`;
    ddl += `REFERENCES ${relationship.toEntity}(${relationship.toAttribute})`;
    
    if (relationship.onDelete) {
      ddl += ` ON DELETE ${relationship.onDelete}`;
    }
    if (relationship.onUpdate) {
      ddl += ` ON UPDATE ${relationship.onUpdate}`;
    }
    
    ddl += ';\n\n';
    return ddl;
  }
}

export default UnifiedDataImporter; 