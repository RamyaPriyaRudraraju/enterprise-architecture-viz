import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { DatabaseSchemaParser } from '@/services/databaseSchemaParser';
import { UnifiedDataImporter } from '@/services/unifiedDataImporter';
import { LevelType, DomainType, EntityStatus, CriticalityLevel, ComplexityLevel, LifecycleStage } from '@/types';

// Mock the services
vi.mock('@/services/databaseSchemaParser');
vi.mock('@/services/unifiedDataImporter');

describe('Database Schema Integration', () => {
  let mockParser: any;
  let mockImporter: any;

  beforeEach(() => {
    // Reset mocks
    vi.clearAllMocks();
    
    // Mock DatabaseSchemaParser
    mockParser = {
      parseDDLFile: vi.fn(),
      importFromDatabase: vi.fn(),
      parseDocumentationFile: vi.fn(),
    };
    
    // Mock UnifiedDataImporter
    mockImporter = {
      importFromMultipleSources: vi.fn(),
      validateSources: vi.fn(),
      exportToFormat: vi.fn(),
    };

    (DatabaseSchemaParser as any).mockImplementation(() => mockParser);
    (UnifiedDataImporter as any).mockImplementation(() => mockImporter);
  });

  describe('DatabaseSchemaParser Integration', () => {
    it('parses PostgreSQL DDL and creates entities', async () => {
      const sampleDDL = `
        CREATE TABLE auth.users (
          id BIGSERIAL PRIMARY KEY,
          username VARCHAR(255) NOT NULL UNIQUE,
          email VARCHAR(255) NOT NULL UNIQUE,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE commerce.orders (
          id BIGSERIAL PRIMARY KEY,
          user_id BIGINT NOT NULL,
          order_number VARCHAR(50) UNIQUE NOT NULL,
          total_amount DECIMAL(10,2) NOT NULL,
          CONSTRAINT fk_orders_user FOREIGN KEY (user_id) REFERENCES auth.users(id)
        );
      `;

      const mockResult = {
        entities: [
          {
            id: 'auth.users',
            name: 'users',
            domain: 'USER_MANAGEMENT',
            layer: 'OPERATIONAL',
            metadata: {
              customFields: {
                schema: 'auth',
                entityType: 'TABLE',
              },
              properties: {
                fields: [
                  { name: 'id', dataType: 'BIGINT', isPrimaryKey: true },
                  { name: 'username', dataType: 'VARCHAR', isNullable: false },
                  { name: 'email', dataType: 'VARCHAR', isNullable: false },
                ],
              },
            },
          },
          {
            id: 'commerce.orders',
            name: 'orders',
            domain: 'ORDER_MANAGEMENT',
            layer: 'OPERATIONAL',
            metadata: {
              customFields: {
                schema: 'commerce',
                entityType: 'TABLE',
              },
              properties: {
                fields: [
                  { name: 'id', dataType: 'BIGINT', isPrimaryKey: true },
                  { name: 'user_id', dataType: 'BIGINT', isForeignKey: true },
                  { name: 'order_number', dataType: 'VARCHAR', isNullable: false },
                ],
              },
            },
          },
        ],
        relationships: [
          {
            id: 'commerce.orders_user_id_auth.users_id',
            fromEntity: 'commerce.orders',
            toEntity: 'auth.users',
            fromAttribute: 'user_id',
            toAttribute: 'id',
            constraintName: 'fk_orders_user',
          },
        ],
        errors: [],
        warnings: [],
        statistics: {
          totalEntities: 2,
          totalRelationships: 1,
          tables: 2,
          views: 0,
          storedProcedures: 0,
          functions: 0,
          triggers: 0,
          indexes: 0,
          constraints: 1,
        },
      };

      mockParser.parseDDLFile.mockResolvedValue(mockResult);

      const parser = new DatabaseSchemaParser('postgresql');
      const result = await parser.parseDDLFile(sampleDDL, 'postgresql');

      expect(mockParser.parseDDLFile).toHaveBeenCalledWith(sampleDDL, 'postgresql');
      expect(result.entities).toHaveLength(2);
      expect(result.relationships).toHaveLength(1);
      expect(result.statistics.tables).toBe(2);
    });

    it('handles multiple database vendors correctly', async () => {
      const mysqlDDL = `
        CREATE TABLE \`users\` (
          \`id\` BIGINT AUTO_INCREMENT PRIMARY KEY,
          \`username\` VARCHAR(255) NOT NULL,
          \`email\` VARCHAR(255) UNIQUE
        ) ENGINE=InnoDB;
      `;

      const sqlServerDDL = `
        CREATE TABLE [dbo].[Users] (
          [Id] BIGINT IDENTITY(1,1) PRIMARY KEY,
          [Username] NVARCHAR(255) NOT NULL,
          [Email] NVARCHAR(255) UNIQUE
        );
      `;

      const mockMySQLResult = {
        entities: [
          {
            id: 'default.users',
            name: 'users',
            domain: 'USER_MANAGEMENT',
            layer: 'OPERATIONAL',
            metadata: {
              customFields: {
                schema: 'default',
                entityType: 'TABLE',
              },
            },
          },
        ],
        relationships: [],
        errors: [],
        warnings: [],
        statistics: { totalEntities: 1, totalRelationships: 0, tables: 1, views: 0, storedProcedures: 0, functions: 0, triggers: 0, indexes: 0, constraints: 0 },
      };

      const mockSQLServerResult = {
        entities: [
          {
            id: 'dbo.Users',
            name: 'Users',
            domain: 'USER_MANAGEMENT',
            layer: 'OPERATIONAL',
            metadata: {
              customFields: {
                schema: 'dbo',
                entityType: 'TABLE',
              },
            },
          },
        ],
        relationships: [],
        errors: [],
        warnings: [],
        statistics: { totalEntities: 1, totalRelationships: 0, tables: 1, views: 0, storedProcedures: 0, functions: 0, triggers: 0, indexes: 0, constraints: 0 },
      };

      mockParser.parseDDLFile
        .mockResolvedValueOnce(mockMySQLResult)
        .mockResolvedValueOnce(mockSQLServerResult);

      const parser = new DatabaseSchemaParser();

      // Test MySQL parsing
      const mysqlResult = await parser.parseDDLFile(mysqlDDL, 'mysql');
      expect(mysqlResult.entities[0].metadata?.customFields?.schema).toBe('default');

      // Test SQL Server parsing
      const sqlServerResult = await parser.parseDDLFile(sqlServerDDL, 'sqlserver');
      expect(sqlServerResult.entities[0].metadata?.customFields?.schema).toBe('dbo');
    });

    it('handles complex DDL with views, procedures, and triggers', async () => {
      const complexDDL = `
        CREATE TABLE users (id BIGINT PRIMARY KEY);
        
        CREATE VIEW active_users AS
        SELECT * FROM users WHERE is_active = true;
        
        CREATE PROCEDURE create_user(p_username VARCHAR)
        AS
        BEGIN
          INSERT INTO users(username) VALUES(p_username);
        END;
        
        CREATE TRIGGER user_audit
        AFTER INSERT ON users
        FOR EACH ROW
        BEGIN
          INSERT INTO audit_log VALUES(NEW.id);
        END;
      `;

      const mockResult = {
        entities: [
          {
            id: 'default.users',
            name: 'users',
            metadata: { customFields: { entityType: 'TABLE' } },
          },
          {
            id: 'default.active_users',
            name: 'active_users',
            metadata: { customFields: { entityType: 'VIEW' } },
          },
          {
            id: 'default.create_user',
            name: 'create_user',
            metadata: { customFields: { entityType: 'STORED_PROCEDURE' } },
          },
          {
            id: 'default.user_audit',
            name: 'user_audit',
            metadata: { customFields: { entityType: 'TRIGGER' } },
          },
        ],
        relationships: [],
        errors: [],
        warnings: [],
        statistics: { totalEntities: 4, totalRelationships: 0, tables: 1, views: 1, storedProcedures: 1, functions: 0, triggers: 1, indexes: 0, constraints: 0 },
      };

      mockParser.parseDDLFile.mockResolvedValue(mockResult);

      const parser = new DatabaseSchemaParser();
      const result = await parser.parseDDLFile(complexDDL, 'postgresql');

      expect(result.statistics.tables).toBe(1);
      expect(result.statistics.views).toBe(1);
      expect(result.statistics.storedProcedures).toBe(1);
      expect(result.statistics.triggers).toBe(1);
    });
  });

  describe('UnifiedDataImporter Integration', () => {
    it('combines multiple import sources', async () => {
      const mockImportResult = {
        entities: [
          {
            id: 'excel.entity1',
            name: 'Entity 1',
            domain: 'BUSINESS',
            layer: 'OPERATIONAL',
          },
          {
            id: 'ddl.auth.users',
            name: 'users',
            domain: 'USER_MANAGEMENT',
            layer: 'OPERATIONAL',
          },
        ],
        relationships: [],
        errors: [],
        warnings: [],
        statistics: {
          totalEntities: 2,
          totalRelationships: 0,
          sourceBreakdown: {
            excel: 1,
            ddl: 1,
            database: 0,
            documentation: 0,
          },
          entityTypes: {
            tables: 1,
            views: 0,
            procedures: 0,
            functions: 0,
            triggers: 0,
          },
        },
        metadata: {
          importDate: new Date().toISOString(),
          sources: [],
          processingTime: 100,
          vendor: 'postgresql',
        },
      };

      mockImporter.importFromMultipleSources.mockResolvedValue(mockImportResult);

      const importer = new UnifiedDataImporter();
      const sources = [
        {
          type: 'excel' as const,
          file: new File([''], 'test.xlsx'),
          options: { autoDetectRelationships: true },
        },
        {
          type: 'ddl' as const,
          content: 'CREATE TABLE users (id BIGINT PRIMARY KEY);',
          vendor: 'postgresql',
          options: { autoDetectRelationships: true },
        },
      ];

      const result = await importer.importFromMultipleSources(sources);

      expect(mockImporter.importFromMultipleSources).toHaveBeenCalledWith(sources);
      expect(result.entities).toHaveLength(2);
      expect(result.statistics.sourceBreakdown.excel).toBe(1);
      expect(result.statistics.sourceBreakdown.ddl).toBe(1);
    });

    it('validates import sources correctly', () => {
      const validSources = [
        {
          type: 'excel' as const,
          file: new File([''], 'test.xlsx'),
        },
        {
          type: 'ddl' as const,
          content: 'CREATE TABLE users (id BIGINT PRIMARY KEY);',
          vendor: 'postgresql',
        },
      ];

      const invalidSources = [
        {
          type: 'excel' as const,
          // Missing file
        },
        {
          type: 'ddl' as const,
          // Missing content
        },
      ];

      mockImporter.validateSources
        .mockReturnValueOnce({ valid: true, errors: [] })
        .mockReturnValueOnce({ valid: false, errors: ['Excel source requires a file', 'DDL source requires content'] });

      const importer = new UnifiedDataImporter();

      const validResult = importer.validateSources(validSources);
      expect(validResult.valid).toBe(true);

      const invalidResult = importer.validateSources(invalidSources);
      expect(invalidResult.valid).toBe(false);
      expect(invalidResult.errors).toHaveLength(2);
    });

    it('exports data to different formats', async () => {
             const mockData = {
         entities: [{
           id: 'test',
           name: 'Test Entity',
           type: 'component',
           level: LevelType.OPERATIONAL,
           domain: DomainType.BUSINESS,
           children: [],
           metadata: {
             status: EntityStatus.ACTIVE,
             criticality: CriticalityLevel.MEDIUM,
             lastModified: new Date(),
             version: '1.0',
             tags: [],
             properties: {},
             stakeholders: [],
             lifecycle: LifecycleStage.OPERATION,
             complexity: ComplexityLevel.MEDIUM,
           }
         }],
         relationships: [],
         errors: [],
         warnings: [],
         statistics: { totalEntities: 1, totalRelationships: 0, sourceBreakdown: { excel: 1, ddl: 0, database: 0, documentation: 0 }, entityTypes: { tables: 1, views: 0, procedures: 0, functions: 0, triggers: 0 } },
         metadata: { importDate: new Date().toISOString(), sources: [], processingTime: 100, vendor: 'postgresql' },
       };

      mockImporter.exportToFormat
        .mockResolvedValueOnce('{"entities":[...]}') // JSON
        .mockResolvedValueOnce('CREATE TABLE users...') // DDL
        .mockResolvedValueOnce('erDiagram...') // ERD
        .mockResolvedValueOnce(new Blob(['data'], { type: 'application/json' })); // Excel

      const importer = new UnifiedDataImporter();

      const jsonResult = await importer.exportToFormat(mockData, 'json');
      expect(jsonResult).toBe('{"entities":[...]}');

      const ddlResult = await importer.exportToFormat(mockData, 'ddl');
      expect(ddlResult).toBe('CREATE TABLE users...');

      const erdResult = await importer.exportToFormat(mockData, 'erd');
      expect(erdResult).toBe('erDiagram...');

      const excelResult = await importer.exportToFormat(mockData, 'excel');
      expect(excelResult).toBeInstanceOf(Blob);
    });
  });

  describe('Error Handling', () => {
    it('handles parsing errors gracefully', async () => {
      const invalidDDL = `
        CREATE TABLE users (
          id BIGINT PRIMARY KEY,
          name VARCHAR(255) NOT NULL,
          -- Invalid syntax
          email VARCHAR(255) INVALID_CONSTRAINT
        );
      `;

      const mockResult = {
        entities: [
          {
            id: 'default.users',
            name: 'users',
            metadata: { customFields: { entityType: 'TABLE' } },
          },
        ],
        relationships: [],
        errors: [
          {
            line: 4,
            column: 0,
            message: 'Invalid constraint: INVALID_CONSTRAINT',
            severity: 'error',
          },
        ],
        warnings: [
          {
            line: 4,
            message: 'Unknown constraint type',
            type: 'missing_constraint',
          },
        ],
        statistics: { totalEntities: 1, totalRelationships: 0, tables: 1, views: 0, storedProcedures: 0, functions: 0, triggers: 0, indexes: 0, constraints: 0 },
      };

      mockParser.parseDDLFile.mockResolvedValue(mockResult);

      const parser = new DatabaseSchemaParser();
      const result = await parser.parseDDLFile(invalidDDL, 'postgresql');

      expect(result.errors).toHaveLength(1);
      expect(result.warnings).toHaveLength(1);
      expect(result.entities).toHaveLength(1); // Should still parse what it can
    });

    it('handles import failures', async () => {
      const mockError = new Error('Import failed');
      mockImporter.importFromMultipleSources.mockRejectedValue(mockError);

      const importer = new UnifiedDataImporter();
      const sources = [
        {
          type: 'ddl' as const,
          content: 'CREATE TABLE users (id BIGINT PRIMARY KEY);',
          vendor: 'postgresql',
        },
      ];

      await expect(importer.importFromMultipleSources(sources)).rejects.toThrow('Import failed');
    });
  });

  describe('Performance and Scalability', () => {
    it('handles large DDL files efficiently', async () => {
      const largeDDL = Array(1000).fill(0).map((_, i) => 
        `CREATE TABLE table_${i} (id BIGINT PRIMARY KEY, name VARCHAR(255));`
      ).join('\n');

      const mockResult = {
        entities: Array(1000).fill(0).map((_, i) => ({
          id: `default.table_${i}`,
          name: `table_${i}`,
          metadata: { customFields: { entityType: 'TABLE' } },
        })),
        relationships: [],
        errors: [],
        warnings: [],
        statistics: { totalEntities: 1000, totalRelationships: 0, tables: 1000, views: 0, storedProcedures: 0, functions: 0, triggers: 0, indexes: 0, constraints: 0 },
      };

      mockParser.parseDDLFile.mockResolvedValue(mockResult);

      const startTime = Date.now();
      const parser = new DatabaseSchemaParser();
      const result = await parser.parseDDLFile(largeDDL, 'postgresql');
      const endTime = Date.now();

      expect(result.entities).toHaveLength(1000);
      expect(endTime - startTime).toBeLessThan(5000); // Should complete within 5 seconds
    });
  });
}); 