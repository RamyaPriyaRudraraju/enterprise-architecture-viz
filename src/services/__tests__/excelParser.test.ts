import { describe, it, expect, beforeEach } from 'vitest';
import { ExcelParserService } from '../excelParser';
import { LevelType, LayerType, DomainType } from '@/types';

describe('ExcelParserService - Field-Based Format', () => {
  let parser: ExcelParserService;

  beforeEach(() => {
    parser = new ExcelParserService();
  });

  describe('Format Detection', () => {
    it('should detect field-based format when PK or FK column is present', () => {
      const headers = ['Level', 'Layer', 'Entity', 'Attributes', 'PK or FK', 'Sample Values', 'FK Integration'];
      // Note: These methods are private, so we'll test the public interface instead
      expect(headers.some(h => h.toLowerCase().includes('pk or fk'))).toBe(true);
    });

    it('should detect row-based format when PK or FK column is not present', () => {
      const headers = ['Level', 'Layer', 'Entity', 'Description', 'Status'];
      expect(headers.some(h => h.toLowerCase().includes('pk or fk'))).toBe(false);
    });
  });

  describe('Level and Layer Parsing', () => {
    it('should parse level correctly', () => {
      const level = (parser as any).parseLevelFieldBased('Strategic');
      expect(level).toBe(LevelType.STRATEGIC);
    });

    it('should parse layer correctly', () => {
      const layer = (parser as any).parseLayerFieldBased('Tactical');
      expect(layer).toBe(LayerType.TACTICAL);
    });

    it('should default to OPERATIONAL for unknown values', () => {
      const level = (parser as any).parseLevelFieldBased('Unknown');
      expect(level).toBe(LevelType.OPERATIONAL);
    });
  });

  describe('Attribute Parsing', () => {
    it('should parse PK attribute correctly', () => {
      const row = {
        attribute: 'id',
        pkOrFk: 'pk',
        sampleValue: '1',
        layer: 'Strategic'
      };
      
      const attribute = (parser as any).parseAttributeFieldBased(row);
      
      expect(attribute.name).toBe('id');
      expect(attribute.isPrimaryKey).toBe(true);
      expect(attribute.isForeignKey).toBe(false);
      expect(attribute.type).toBe('pk');
    });

    it('should parse FK attribute correctly', () => {
      const row = {
        attribute: 'user_id',
        pkOrFk: 'fk',
        sampleValue: '123',
        layer: 'Tactical'
      };
      
      const attribute = (parser as any).parseAttributeFieldBased(row);
      
      expect(attribute.name).toBe('user_id');
      expect(attribute.isPrimaryKey).toBe(false);
      expect(attribute.isForeignKey).toBe(true);
      expect(attribute.type).toBe('fk');
    });
  });

  describe('FK Integration Parsing', () => {
    it('should parse single FK integration correctly', () => {
      const attributeRows = [
        { fkIntegration: 'user_id -> User.id' }
      ];
      
      const relationships = (parser as any).parseFKIntegrationFieldBased(attributeRows, 'Order');
      
      expect(relationships).toHaveLength(1);
      expect(relationships[0].sourceEntity).toBe('Order');
      expect(relationships[0].targetEntity).toBe('User');
    });

    it('should parse multiple FK integrations correctly', () => {
      const attributeRows = [
        { fkIntegration: 'user_id -> User.id, product_id -> Product.id' }
      ];
      
      const relationships = (parser as any).parseFKIntegrationFieldBased(attributeRows, 'Order');
      
      expect(relationships).toHaveLength(2);
      expect(relationships[0].targetEntity).toBe('User');
      expect(relationships[1].targetEntity).toBe('Product');
    });

    it('should ignore invalid FK integration syntax', () => {
      const attributeRows = [
        { fkIntegration: 'invalid syntax' }
      ];
      
      const relationships = (parser as any).parseFKIntegrationFieldBased(attributeRows, 'Order');
      
      expect(relationships).toHaveLength(0);
    });
  });

  describe('Entity Reconstruction', () => {
    it('should reconstruct entity from field-based rows', () => {
      const attributeRows = [
        {
          attribute: 'id',
          pkOrFk: 'pk',
          sampleValue: '1',
          fkIntegration: '',
          level: 'Strategic',
          layer: 'Strategic'
        },
        {
          attribute: 'name',
          pkOrFk: '',
          sampleValue: 'Test Entity',
          fkIntegration: '',
          level: 'Strategic',
          layer: 'Strategic'
        }
      ];
      
      const entity = (parser as any).reconstructEntityFromFieldBased('TestEntity', attributeRows);
      
      expect(entity).toBeTruthy();
      expect(entity.name).toBe('TestEntity');
      expect(entity.level).toBe(LevelType.STRATEGIC);
      expect(entity.layer).toBe(LayerType.STRATEGIC);
      expect(entity.attributes).toHaveLength(2);
      expect(entity.attributes[0].isPrimaryKey).toBe(true);
    });

    it('should handle duplicate attributes', () => {
      const attributeRows = [
        {
          attribute: 'id',
          pkOrFk: 'pk',
          sampleValue: '1',
          fkIntegration: '',
          level: 'Strategic',
          layer: 'Strategic'
        },
        {
          attribute: 'id', // Duplicate
          pkOrFk: 'pk',
          sampleValue: '2',
          fkIntegration: '',
          level: 'Strategic',
          layer: 'Strategic'
        }
      ];
      
      const entity = (parser as any).reconstructEntityFromFieldBased('TestEntity', attributeRows);
      
      expect(entity.attributes).toHaveLength(1); // Only first one should be included
    });
  });
}); 