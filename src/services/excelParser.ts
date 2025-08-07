import * as XLSX from 'xlsx';
import { 
  EntityNode, 
  LevelType,
  LayerType, 
  DomainType, 
  ExcelDataRow,
  EntityStatus,
  CriticalityLevel,
  ComplexityLevel,
  LifecycleStage,
  Relationship,
  Attribute,
  ENTITY_COLORS
} from '@/types';

// Configuration interface
export interface ExcelParserConfig {
  maxFileSize: number; // in MB
  maxEntities: number;
  allowedFileTypes: string[];
  strictValidation: boolean;
  autoDetectColumns: boolean;
  defaultLevel: LevelType;
  defaultDomain: DomainType;
  preferFieldBasedFormat: boolean; // New option to prioritize field-based format
}

// Default configuration
const DEFAULT_CONFIG: ExcelParserConfig = {
  maxFileSize: 50, // 50MB
  maxEntities: 10000,
  allowedFileTypes: ['.xlsx', '.xls'],
  strictValidation: false,
  autoDetectColumns: true,
  defaultLevel: LevelType.OPERATIONAL,
  defaultDomain: DomainType.BUSINESS,
  preferFieldBasedFormat: true, // Default to field-based format for new migration
};

// Column mapping interface
export interface ColumnMapping {
  entityId: string[];
  entityName: string[];
  entityType: string[];
  layer: string[];
  domain: string[];
  parentId: string[];
  description: string[];
  status: string[];
  criticality: string[];
  complexity: string[];
  lifecycle: string[];
  owner: string[];
  department: string[];
  stakeholders: string[];
  technology: string[];
  version: string[];
  lastModified: string[];
  businessFunction: string[];
  businessCapability: string[];
  dataClassification: string[];
  annualCost: string[];
  maintenanceCost: string[];
  complexityScore: string[];
  dependencies: string[];
  dependents: string[];
  interfaces: string[];
  tags: string[];
  categories: string[];
  positionX: string[];
  positionY: string[];
  customField1: string[];
  customField2: string[];
  customField3: string[];
  notes: string[];
  attributes: string[];
}

// Default column mappings for auto-detection
const DEFAULT_COLUMN_MAPPING: Record<string, string[]> = {
  attributes: ['attributes', 'attribute', 'field', 'column', 'property'],
  level: ['layer', 'tier', 'level'],
  entity: ['name', 'entity', 'component'],
  'sample values': ['sample', 'value', 'example', 'data'],
  'fk integration': ['fk', 'foreign', 'integration', 'reference']
} as const;

// New field-based format column mappings with Data Types support
const FIELD_BASED_COLUMN_MAPPING: Record<string, string[]> = {
  level: ['level'],
  layer: ['layer'],
  entity: ['entity'],
  attributes: ['attributes', 'attribute'],
  dataTypes: ['data types', 'data type', 'type', 'field type', 'datatype'],
  sampleValues: ['sample values', 'sample', 'values'],
  pkOrFk: ['pk or fk', 'pk/fk', 'key type'],
  fkIntegration: ['fk integration', 'fk', 'integration']
} as const;

// Supported data types for dropdown
export const SUPPORTED_DATA_TYPES = [
  'string',
  'integer', 
  'decimal',
  'boolean',
  'date',
  'datetime',
  'text',
  'Enum',
  'Object',
  'Array',
  'MultiValue',
  'file',
  'image',
  'binary',
  'location',
  'json',
  'xml',
  'reference',
  'uuid'
] as const;

export type DataType = typeof SUPPORTED_DATA_TYPES[number];

// Enhanced format detection function with preference option
const detectFormat = (headers: string[], preferFieldBased: boolean = true): 'field-based' | 'row-based' => {
  const hasPkOrFkColumn = headers.some(h => 
    h.toLowerCase().includes('pk or fk')
  );
  const hasAttributesColumn = headers.some(h => 
    h.toLowerCase().includes('attributes')
  );
  const hasEntityColumn = headers.some(h => 
    h.toLowerCase().includes('entity')
  );
  
  // If field-based format is preferred and we have the key columns, use field-based
  if (preferFieldBased && hasPkOrFkColumn && hasAttributesColumn) {
    return 'field-based';
  }
  
  // If we have entity column but not field-based format, use row-based
  if (hasEntityColumn && !hasPkOrFkColumn) {
    return 'row-based';
  }
  
  // Default to field-based if preferred, otherwise row-based
  return preferFieldBased ? 'field-based' : 'row-based';
};

// Enhanced column mapping function
const getColumnMapping = (headers: string[], format: 'field-based' | 'row-based'): Record<string, number> => {
  const cleanHeaders = headers.map((header, index) => ({
    original: header,
    clean: String(header || '').trim(),
    normalized: String(header || '').trim().toLowerCase(),
    index
  }));

  if (format === 'field-based') {
    const mapping: Record<string, number> = {};
    Object.entries(FIELD_BASED_COLUMN_MAPPING).forEach(([fieldType, possibleNames]) => {
      for (const possibleName of possibleNames) {
        const normalizedPossibleName = possibleName.toLowerCase().trim();
        const match = cleanHeaders.find(header => {
          const headerNormalized = header.normalized;
          if (headerNormalized === normalizedPossibleName) { return true; }
          if (headerNormalized.includes(normalizedPossibleName) || normalizedPossibleName.includes(headerNormalized)) { return true; }
          const variations = [
            normalizedPossibleName.replace(/\s+/g, '_'), normalizedPossibleName.replace(/\s+/g, ''),
            normalizedPossibleName.replace(/_/g, ' '), normalizedPossibleName.replace(/\s+/g, '-')
          ];
          return variations.some(variation => headerNormalized === variation || headerNormalized.includes(variation) || variation.includes(headerNormalized));
        });
        if (match) { 
          mapping[fieldType] = match.index; 
          console.log(`Field-based format: Mapped ${fieldType} to column ${match.index} (${match.clean})`); 
          break; 
        }
      }
    });
    return mapping;
  } else {
    // Existing row-based mapping logic (similar to above)
    const mapping: Record<string, number> = {};
    const columnMapping = DEFAULT_COLUMN_MAPPING;
    Object.entries(columnMapping).forEach(([fieldType, possibleNames]) => {
      for (const possibleName of possibleNames) {
        const normalizedPossibleName = possibleName.toLowerCase().trim();
        const match = cleanHeaders.find(header => {
          const headerNormalized = header.normalized;
          if (headerNormalized === normalizedPossibleName) { return true; }
          if (headerNormalized.includes(normalizedPossibleName) || normalizedPossibleName.includes(headerNormalized)) { return true; }
          const variations = [
            normalizedPossibleName.replace(/\s+/g, '_'), normalizedPossibleName.replace(/\s+/g, ''),
            normalizedPossibleName.replace(/_/g, ' '), normalizedPossibleName.replace(/\s+/g, '-')
          ];
          return variations.some(variation => headerNormalized === variation || headerNormalized.includes(variation) || variation.includes(headerNormalized));
        });
        if (match) { 
          mapping[fieldType] = match.index; 
          console.log(`Row-based format: Mapped ${fieldType} to column ${match.index} (${match.clean})`); 
          break; 
        }
      }
    });
    return mapping;
  }
};

// Progress tracking interface
export interface ParseProgress {
  stage: 'validating' | 'reading' | 'parsing' | 'validating_data' | 'completing' | 'completed' | 'error';
  progress: number; // 0-100
  message: string;
  processedRows?: number;
  totalRows?: number;
  errors?: ParseError[];
  warnings?: ParseWarning[];
}

// Error and warning interfaces
export interface ParseError {
  row: number;
  column?: string;
  field?: string;
  message: string;
  severity: 'error' | 'warning';
  value?: any;
}

export interface ParseWarning {
  row: number;
  column?: string;
  field?: string;
  message: string;
  suggestion?: string;
}

// Parse result interface
export interface ParseResult {
  entities: EntityNode[];
  errors: ParseError[];
  warnings: ParseWarning[];
  summary: {
    totalRows: number;
    processedRows: number;
    validEntities: number;
    invalidRows: number;
    processingTime: number;
    entitiesByLevel: Record<LevelType, number>;
    entitiesByDomain: Record<DomainType, number>;
    relationshipsParsed: number; // Debug tracking
  };
  metadata?: {
    fileName: string;
    fileSize: number;
    lastModified: string;
    parsingStarted: string;
    parsingCompleted: string;
  };
  columnMapping?: Record<string, string>;
  sheets?: string[];
  debugInfo?: {
    relationshipsParsed: number;
    relationshipsByEntity: Record<string, number>;
  };
}

// Main Excel Parser Service
export class ExcelParserService {
  private config: ExcelParserConfig;
  private progressCallback?: (progress: ParseProgress) => void;
  private totalAttributesProcessed: number = 0;

  constructor(config: Partial<ExcelParserConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config };
  }

  // Set progress callback
  setProgressCallback(callback: (progress: ParseProgress) => void): void {
    this.progressCallback = callback;
  }

  // Enhanced progress reporting with UI updates
  private updateProgressWithUI = (progress: number, message: string, stage?: ParseProgress['stage']) => {
    // Update progress callback if provided
    if (this.progressCallback) {
      this.progressCallback({
        stage: stage || 'parsing',
        progress,
        message,
        processedRows: 0,
        totalRows: 0
      });
    }
    
    // Log progress for debugging
    console.log(`Progress: ${progress}% - ${message}`);
  };

  // Toast notification system
  private showToastNotification = (message: string, type: 'success' | 'error' | 'warning') => {
    // Dispatch toast notification event
    if (typeof window !== 'undefined' && window.dispatchEvent) {
      const toastEvent = new CustomEvent('showToast', {
        detail: { message, type, duration: 5000 }
      });
      window.dispatchEvent(toastEvent);
    }
    
    // Also log for debugging
    console.log(`Toast [${type}]: ${message}`);
  };

  // User-friendly error handling
  private handleError = (error: any, context: string): ParseError => {
    const userMessage = `Error in ${context}: ${error.message || error}`;
    this.showToastNotification(userMessage, 'error');
    
    return {
      row: 0,
      field: context,
      message: userMessage,
      severity: 'error',
      value: error
    };
  };

  // User-friendly warning handling
  private handleWarning = (warning: string, row: number): ParseWarning => {
    this.showToastNotification(warning, 'warning');
    
    return {
      row,
      message: warning,
      suggestion: 'Please review the data and try again'
    };
  };

  // Main parsing method
  async parseExcelFile(
    file: File,
    sheetName?: string,
    columnMapping?: Record<string, number>
  ): Promise<ParseResult> {
    const startTime = Date.now();
                const result: ParseResult = {
        entities: [],
        errors: [],
        warnings: [],
        summary: {
          totalRows: 0,
          processedRows: 0,
          validEntities: 0,
          invalidRows: 0,
          processingTime: 0,
          entitiesByLevel: {} as Record<LevelType, number>,
          entitiesByDomain: {} as Record<DomainType, number>,
          relationshipsParsed: 0
        },
        metadata: {
          fileName: file.name,
          fileSize: file.size,
          lastModified: new Date(file.lastModified).toISOString(),
          parsingStarted: new Date().toISOString(),
        parsingCompleted: new Date().toISOString()
        },
      columnMapping: {},
      sheets: []
      };

    try {
      this.updateProgressWithUI(0, 'Starting file validation...', 'validating');
      
      // Validate file
      await this.validateFile(file);
      
      this.updateProgressWithUI(10, 'Reading Excel file...', 'reading');
      
      // Read Excel file
      const workbook = await this.readExcelFile(file);
      
      // Select best sheet
      const selectedSheet = sheetName || this.selectBestSheet(workbook, Object.keys(workbook.Sheets));
      const worksheet = this.getWorksheet(workbook, selectedSheet);
      
      this.updateProgressWithUI(20, 'Extracting data...', 'reading');
      
      // Extract raw data
      const rawData = this.extractRawData(worksheet);

      if (rawData.length === 0) {
        throw new Error('No data found in the selected sheet');
      }

        const headers = rawData[0] || [];
      const format = detectFormat(headers, this.config.preferFieldBasedFormat);
      this.showToastNotification(`Detected ${format} format`, 'success');
      console.log(`Detected format: ${format} (preferFieldBased: ${this.config.preferFieldBasedFormat})`);

      // Add warning about header row processing
      if (format === 'field-based') {
        const headerWarning = 'Header row detected and will be skipped during processing';
        result.warnings.push({
          row: 0,
          message: headerWarning,
          suggestion: 'This is normal behavior for field-based format'
        });
        this.showToastNotification(headerWarning, 'warning');
      }

      if (format === 'field-based') {
        const fieldBasedResult = await this.parseFieldBasedFormat(rawData, headers);
        
        // Merge results
        result.entities = fieldBasedResult.entities;
        result.errors.push(...fieldBasedResult.errors);
        result.warnings.push(...fieldBasedResult.warnings);
        result.columnMapping = fieldBasedResult.columnMapping;
        result.sheets = [selectedSheet];
        
        // Update summary with processing time
        result.summary = {
          ...fieldBasedResult.summary,
          processingTime: Date.now() - startTime
        };
        
        result.metadata!.parsingCompleted = new Date().toISOString();
        
        console.log('Field-based parsing completed:', {
          entities: result.entities.length,
          errors: result.errors.length,
          warnings: result.warnings.length,
          processingTime: result.summary.processingTime
        });
      } else {
        // Existing row-based parsing logic
        this.updateProgressWithUI(30, 'Processing row-based format...', 'parsing');
        
        // Get column mapping
        const detectedMapping = columnMapping || this.detectColumnMapping(headers);
        result.columnMapping = this.getColumnMappingResult(detectedMapping, headers);
        
        // Group rows by entity
        const entityGroups = this.groupRowsByEntity(rawData, detectedMapping);
        
        this.updateProgressWithUI(50, `Found ${entityGroups.size} entities. Processing...`, 'parsing');
        
        // Process entities
      const entities: EntityNode[] = [];
        let processedRows = 0;

      for (const [entityName, entityRows] of entityGroups) {
        try {
          const entity = this.parseEntityFromRows(entityName, entityRows, processedRows);
          if (entity) {
            entities.push(entity);
          }
          processedRows += entityRows.length;
        } catch (error) {
            console.error(`Error processing entity ${entityName}:`, error);
          result.errors.push({
            row: processedRows,
            field: 'entity',
              message: `Failed to process entity ${entityName}: ${error}`,
              severity: 'error'
            });
          }
      }

      // Deduplicate entities by ID to prevent duplicates
      const uniqueEntities = new Map<string, EntityNode>();
      entities.forEach(entity => {
        if (!uniqueEntities.has(entity.id)) {
          uniqueEntities.set(entity.id, entity);
        } else {
          console.warn(`⚠️ Duplicate entity ID found: ${entity.id} (${entity.name}). Keeping first occurrence.`);
        }
      });
      
      result.entities = Array.from(uniqueEntities.values());
        result.sheets = [selectedSheet];
        
        // Generate summary
        result.summary = this.generateSummary(
          result.entities,
          rawData.length,
          result.errors,
          result.warnings
        );
      result.summary.processingTime = Date.now() - startTime;
        
        this.updateProgressWithUI(100, `Successfully processed ${entities.length} entities`, 'completed');
        this.showToastNotification(`Successfully parsed ${entities.length} entities`, 'success');
      }

      return result;
    } catch (error) {
      console.error('Excel parsing failed:', error);
      result.errors.push({
        row: 0,
        field: 'parsing',
        message: `Failed to parse Excel file: ${error}`,
        severity: 'error',
        value: error
      });
      
      this.updateProgressWithUI(0, 'Parsing failed', 'error');
      return result;
    }
  }

  // File validation
  private async validateFile(file: File): Promise<void> {
    // Check file type
    const fileExtension = '.' + file.name.split('.').pop()?.toLowerCase();
    if (!this.config.allowedFileTypes.includes(fileExtension)) {
      throw new Error(`Unsupported file type: ${fileExtension}. Supported types: ${this.config.allowedFileTypes.join(', ')}`);
    }

    // Check file size
    const fileSizeMB = file.size / (1024 * 1024);
    if (fileSizeMB > this.config.maxFileSize) {
      throw new Error(`File size (${fileSizeMB.toFixed(2)}MB) exceeds maximum limit of ${this.config.maxFileSize}MB`);
    }

    // Check if file is not empty
    if (file.size === 0) {
      throw new Error('File is empty');
    }
  }

  // Read Excel file
  private async readExcelFile(file: File): Promise<XLSX.WorkBook> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      
      reader.onload = (event) => {
        try {
          const data = new Uint8Array(event.target?.result as ArrayBuffer);
          const workbook = XLSX.read(data, { 
            type: 'array',
            cellDates: true,
            cellNF: false,
            cellText: false
          });
          resolve(workbook);
        } catch (error) {
          reject(new Error(`Failed to read Excel file: ${error instanceof Error ? error.message : 'Unknown error'}`));
        }
      };

      reader.onerror = () => {
        reject(new Error('Failed to read file'));
      };

      reader.readAsArrayBuffer(file);
    });
  }

  // Select the best sheet for parsing
  private selectBestSheet(workbook: XLSX.WorkBook, sheetNames: string[]): string {
    // Priority order for sheet selection
    const preferredNames = [
      'entities', 'components', 'architecture', 'systems', 'applications',
      'data', 'main', 'sheet1', 'sheet 1'
    ];

    for (const preferred of preferredNames) {
      const found = sheetNames.find(name => 
        name.toLowerCase().includes(preferred.toLowerCase())
      );
      if (found) return found;
    }

    // Return the first sheet with the most data
    let bestSheet = sheetNames[0];
    let maxRows = 0;

    for (const sheetName of sheetNames) {
      const worksheet = workbook.Sheets[sheetName];
      const range = XLSX.utils.decode_range(worksheet['!ref'] || 'A1');
      const rowCount = range.e.r + 1;
      
      if (rowCount > maxRows) {
        maxRows = rowCount;
        bestSheet = sheetName;
      }
    }

    return bestSheet;
  }

  // Detect column mapping
  private detectColumnMapping(
    headers: any[], 
    customMapping?: Partial<ColumnMapping>
  ): Record<string, number> {
    const mapping: Record<string, number> = {};
    const columnMapping = { ...DEFAULT_COLUMN_MAPPING, ...customMapping };

    // Convert headers to strings and trim whitespace with case-insensitive handling
    const cleanHeaders = headers.map((header, index) => ({
      original: header,
      clean: String(header || '').trim(),
      normalized: String(header || '').trim().toLowerCase(),
      index
    }));

    console.log('Detecting column mapping for headers:', cleanHeaders.map(h => h.clean));
    console.log('Raw headers:', headers);

    // For each field type, find the best matching column with improved case handling
    Object.entries(columnMapping as Record<string, string[]>).forEach(([fieldType, possibleNames]) => {
      for (const possibleName of possibleNames) {
        const normalizedPossibleName = possibleName.toLowerCase().trim();
        
        const match = cleanHeaders.find(header => {
          const headerNormalized = header.normalized;
          
          // Exact match (case-insensitive)
          if (headerNormalized === normalizedPossibleName) {
            return true;
          }
          
          // Contains match (case-insensitive)
          if (headerNormalized.includes(normalizedPossibleName) || 
              normalizedPossibleName.includes(headerNormalized)) {
            return true;
          }
          
          // Handle common variations
          const variations = [
            normalizedPossibleName.replace(/\s+/g, '_'),
            normalizedPossibleName.replace(/\s+/g, ''),
            normalizedPossibleName.replace(/_/g, ' '),
            normalizedPossibleName.replace(/\s+/g, '-')
          ];
          
          return variations.some(variation => 
            headerNormalized === variation || 
            headerNormalized.includes(variation) ||
            variation.includes(headerNormalized)
          );
        });

        if (match) {
          mapping[fieldType] = match.index;
          console.log(`Mapped ${fieldType} to column ${match.index} (${match.clean})`);
          break;
        }
      }
    });

    // Special handling for field-based format with exact column name matching
    const fieldBasedMapping: Record<string, number> = {};
    cleanHeaders.forEach((header, index) => {
      const cleanHeader = header.clean.toLowerCase();
      console.log(`Checking header: "${header.clean}" (${cleanHeader}) at index ${index}`);
      
      // Exact column name matching for field-based format
      if (cleanHeader === 'level') {
        fieldBasedMapping['level'] = index;
        console.log(`🎯 EXACT MATCH: Found "Level" column at index ${index}`);
      }
      
      if (cleanHeader === 'layer') {
        fieldBasedMapping['layer'] = index;
        console.log(`🎯 EXACT MATCH: Found "Layer" column at index ${index}`);
      }
      
      if (cleanHeader === 'entity') {
        fieldBasedMapping['entity'] = index;
        console.log(`🎯 EXACT MATCH: Found "Entity" column at index ${index}`);
      }
      
      if (cleanHeader === 'attributes') {
        fieldBasedMapping['attributes'] = index;
        console.log(`🎯 EXACT MATCH: Found "Attributes" column at index ${index}`);
      }
      
      if (cleanHeader === 'pk or fk') {
        fieldBasedMapping['pkOrFk'] = index;
        console.log(`🎯 EXACT MATCH: Found "PK or FK" column at index ${index}`);
      }
      
      if (cleanHeader === 'sample values') {
        fieldBasedMapping['sampleValues'] = index;
        console.log(`🎯 EXACT MATCH: Found "Sample Values" column at index ${index}`);
      }
      
      if (cleanHeader === 'fk integration') {
        fieldBasedMapping['fkIntegration'] = index;
        console.log(`🎯 EXACT MATCH: Found "FK Integration" column at index ${index}`);
      }
      
      // Debug: Log all headers to see what we're working with
      console.log(`🔍 [Column Detection Debug] Header "${header.clean}" (${cleanHeader}) at index ${index}`);
    });

    // Special handling for ER diagram format with improved detection (fallback)
    const erDiagramMapping: Record<string, number> = {};
    cleanHeaders.forEach((header, index) => {
      const cleanHeader = header.clean.toLowerCase();
      
      // Entity column detection
      if (cleanHeader.includes('entity') || cleanHeader.includes('name') || cleanHeader.includes('workforce')) {
        erDiagramMapping['entityName'] = index;
        console.log(`ER Diagram: Mapped entityName to column ${index} (${header.clean})`);
      }
      
      // DIRECT MAPPING: Column A (index 0) is always the Level column
      if (index === 0) {
        erDiagramMapping['level'] = index;
        console.log(`ER Diagram: Direct mapping - Column A (index 0) mapped as Level column`);
      }
      
      // DIRECT MAPPING: Common attribute column names
      if (cleanHeader === 'attributes' || cleanHeader === 'fields' || cleanHeader === 'columns' || 
          cleanHeader === 'properties' || cleanHeader === 'data fields') {
        erDiagramMapping['attributes'] = index;
        console.log(`ER Diagram: Direct mapping - Column ${index} (${header.clean}) mapped as Attributes column`);
      }
      
      // Level column detection - prioritize "Level" over "Layer" (but not if already mapped)
      if (!erDiagramMapping['level'] && cleanHeader.includes('level')) {
        erDiagramMapping['level'] = index;
        console.log(`ER Diagram: Mapped level to column ${index} (${header.clean})`);
      }
      
      // Layer column detection - only if not already mapped as level
      if (!erDiagramMapping['level'] && cleanHeader.includes('layer') && !cleanHeader.includes('level')) {
        erDiagramMapping['level'] = index; // Map layer to level for backward compatibility
        console.log(`ER Diagram: Mapped layer to level column ${index} (${header.clean})`);
      }
      
      // Check if this column contains level information (like "Tactical", "Strategic", etc.)
      if (!erDiagramMapping['level']) {
        const levelKeywords = ['tactical', 'strategic', 'operational', 'support', 'business'];
        if (levelKeywords.some(keyword => cleanHeader.includes(keyword))) {
          erDiagramMapping['level'] = index;
          console.log(`ER Diagram: Mapped level info to column ${index} (${header.clean})`);
        }
      }
      
      // Attributes column detection - more comprehensive
      if (cleanHeader.includes('attribute') || 
          cleanHeader.includes('field') || 
          cleanHeader.includes('column') || 
          cleanHeader.includes('pk') || 
          cleanHeader.includes('fk') ||
          cleanHeader.includes('property') ||
          cleanHeader.includes('data') ||
          cleanHeader.includes('field') ||
          cleanHeader.includes('column')) {
        erDiagramMapping['attributes'] = index;
        console.log(`ER Diagram: Mapped attributes to column ${index} (${header.clean})`);
      }
      
      // Sample values column detection
      if (cleanHeader.includes('sample') || cleanHeader.includes('value') || cleanHeader.includes('data') || cleanHeader.includes('wp-')) {
        erDiagramMapping['sampleValues'] = index;
        console.log(`ER Diagram: Mapped sample values to column ${index} (${header.clean})`);
      }
      
      // FK Integration column detection
      if (cleanHeader.includes('fk') || cleanHeader.includes('foreign') || cleanHeader.includes('relation') || cleanHeader.includes('integration') || cleanHeader.includes('→')) {
        erDiagramMapping['fkIntegration'] = index;
        console.log(`ER Diagram: Mapped FK integration to column ${index} (${header.clean})`);
      }
    });

    // If no level column found in headers, check if any column contains level values
    if (!erDiagramMapping['level']) {
      console.log('No level column found in headers, checking for level values in data...');
      // This will be handled in the parsing logic
    }

    // Merge mappings with priority: field-based > ER diagram > regular
    const finalMapping = { ...mapping, ...erDiagramMapping, ...fieldBasedMapping };
    console.log('Final column mapping:', finalMapping);
    console.log('All headers found:', cleanHeaders.map(h => h.clean));
    
    return finalMapping;
  }

  // Parse a single entity row
  private parseEntityRow(
    rowData: any[],
    headers: any[],
    columnMapping: Record<string, number>,
    rowNumber: number
  ): EntityNode | null {
    try {
    const getValue = (fieldType: string): any => {
      const columnIndex = columnMapping[fieldType];
      return columnIndex !== undefined ? rowData[columnIndex] : undefined;
    };

    const getStringValue = (fieldType: string, defaultValue: string = ''): string => {
      const value = getValue(fieldType);
        return value ? String(value).trim() : defaultValue;
    };

    const getNumberValue = (fieldType: string, defaultValue: number = 0): number => {
      const value = getValue(fieldType);
        return value ? Number(value) || defaultValue : defaultValue;
      };

      // Support for new input format: Level, Layer, Entity, Attributes, Sample Values, FK Integration
      const level = getStringValue('level') || getStringValue('Level');
      const layer = getStringValue('layer') || getStringValue('Layer');
      const entity = getStringValue('entity') || getStringValue('Entity');
      const attributes = getStringValue('attributes') || getStringValue('Attributes');
      const sampleValues = getStringValue('sampleValues') || getStringValue('Sample Values');
      const fkIntegration = getStringValue('fkIntegration') || getStringValue('FK Integration');
      
      console.log(`Parsing row ${rowNumber}: level="${level}", layer="${layer}", entity="${entity}"`);
      console.log(`Row ${rowNumber} raw data:`, rowData);
      console.log(`Row ${rowNumber} column mapping:`, columnMapping);
      
      // Prioritize Level column over Layer column for ER diagram format
      const primaryLayerValue = level || layer;
      console.log(`Row ${rowNumber}: Primary layer value from Level column: "${primaryLayerValue}"`);

      // Extract basic entity information from legacy format
      const entityId = getStringValue('entityId') || getStringValue('EntityID') || entity;
      const entityName = getStringValue('entityName') || getStringValue('EntityName') || entity;
      const entityType = getStringValue('entityType') || getStringValue('EntityType');
      const domain = getStringValue('domain') || getStringValue('Domain');
      const parentId = getStringValue('parentId') || getStringValue('ParentID');
      const description = getStringValue('description') || getStringValue('Description');
      const status = getStringValue('status') || getStringValue('Status');
      const criticality = getStringValue('criticality') || getStringValue('Criticality');
      const complexity = getStringValue('complexity') || getStringValue('Complexity');
      const lifecycle = getStringValue('lifecycle') || getStringValue('LifecycleStage');
      const owner = getStringValue('owner') || getStringValue('Owner');
      const department = getStringValue('department') || getStringValue('Department');
      const stakeholders = getStringValue('stakeholders') || getStringValue('Stakeholders');
      const technology = getStringValue('technology') || getStringValue('Technology');
      const version = getStringValue('version') || getStringValue('Version');
      const lastModified = getStringValue('lastModified') || getStringValue('LastModified');
      const businessFunction = getStringValue('businessFunction') || getStringValue('BusinessFunction');
      const businessCapability = getStringValue('businessCapability') || getStringValue('BusinessCapability');
      const dataClassification = getStringValue('dataClassification') || getStringValue('DataClassification');
      const annualCost = getNumberValue('annualCost') || getNumberValue('AnnualCost');
      const maintenanceCost = getNumberValue('maintenanceCost') || getNumberValue('MaintenanceCost');
      const complexityScore = getNumberValue('complexityScore') || getNumberValue('ComplexityScore');
      const dependencies = getStringValue('dependencies') || getStringValue('Dependencies');
      const dependents = getStringValue('dependents') || getStringValue('Dependents');
      const interfaces = getStringValue('interfaces') || getStringValue('Interfaces');
      const tags = getStringValue('tags') || getStringValue('Tags');
      const categories = getStringValue('categories') || getStringValue('Categories');
      const positionX = getNumberValue('positionX') || getNumberValue('PositionX');
      const positionY = getNumberValue('positionY') || getNumberValue('PositionY');
      const customField1 = getStringValue('customField1') || getStringValue('CustomField1');
      const customField2 = getStringValue('customField2') || getStringValue('CustomField2');
      const customField3 = getStringValue('customField3') || getStringValue('CustomField3');
      const notes = getStringValue('notes') || getStringValue('Notes');

      // Extract additional ER diagram fields
      const programs = getStringValue('programs') || getStringValue('Programs');
      const processes = getStringValue('processes') || getStringValue('Processes');
      const tasks = getStringValue('tasks') || getStringValue('Tasks');
      const vision = getStringValue('vision') || getStringValue('Vision');
      const strategy = getStringValue('strategy') || getStringValue('Strategy');
      const pillars = getStringValue('pillars') || getStringValue('Pillars');
      const executive = getStringValue('executive') || getStringValue('Executive');
      const services = getStringValue('services') || getStringValue('Services');
      const objectives = getStringValue('objectives') || getStringValue('Objectives');
      const initiatives = getStringValue('initiatives') || getStringValue('Initiatives');
      const okrs = getStringValue('okrs') || getStringValue('OKRs');

      // Validate required fields for new format
      if (!entity) {
        this.addError(rowNumber, 'entity', 'Missing required entity');
        return null;
      }

      // Use the primary layer value (Level column takes priority)
      const layerToUse = level || layer;
      console.log(`Row ${rowNumber}: Using layer value: "${layerToUse}" (from level: "${level}", layer: "${layer}")`);
      
      if (!layerToUse) {
        this.addError(rowNumber, 'layer', 'Missing required layer or level');
        return null;
      }

      // Parse layer and domain
      const parsedLevel = this.parseLevel(layerToUse);
      const parsedDomain = this.parseDomain(domain) || this.determineDomainFromEntity(entity);
      const parsedStatus = this.parseEntityStatus(status);
      const parsedCriticality = this.parseCriticality(criticality);
      const parsedComplexity = this.parseComplexity(complexity);
      const parsedLifecycle = this.parseLifecycle(lifecycle);

      if (!parsedLevel) {
        this.addError(rowNumber, 'level', 'Invalid level value');
        return null;
      }

      // Parse stakeholders
      const parsedStakeholders = this.parseStakeholders(stakeholders);

      // Parse arrays
      const parsedTags = this.parseArrayField(tags);
      const parsedCategories = this.parseArrayField(categories);
      const parsedDependencies = this.parseArrayField(dependencies);
      const parsedDependents = this.parseArrayField(dependents);
      const parsedInterfaces = this.parseArrayField(interfaces);
      const parsedPrograms = this.parseArrayField(programs);
      const parsedProcesses = this.parseArrayField(processes);
      const parsedTasks = this.parseArrayField(tasks);
      const parsedPillars = this.parseArrayField(pillars);
      const parsedServices = this.parseArrayField(services);
      const parsedObjectives = this.parseArrayField(objectives);
      const parsedInitiatives = this.parseArrayField(initiatives);
      const parsedOkrs = this.parseArrayField(okrs);

      // Parse attributes and sample values for ER diagram
      const parsedAttributes = this.parseAttributes(attributes);
      const parsedSampleValues = this.parseSampleValues(sampleValues);
      const parsedFKIntegration = this.parseFKIntegration(fkIntegration, entityName);

      // Create entity node
      console.log(`Creating entity: "${entityName || entity}" with level: ${parsedLevel} (from level: "${level}", layer: "${layer}")`);
      console.log(`Final level assignment: "${layerToUse}" -> ${parsedLevel}`);
      
      // Determine entity color based on level
      const entityColor = this.getEntityColor(parsedLevel);
      
      // Extract primary key and foreign keys from attributes
      const primaryKey = parsedAttributes.find(attr => attr.isPrimaryKey)?.name;
      const foreignKeys = parsedAttributes.filter(attr => attr.isForeignKey).map(attr => attr.name);
      
      // Create relationships from FK integration
      const relationships = parsedFKIntegration.map((rel, index) => ({
        ...rel,
        sourceEntity: entityName || entity,
        sourceField: rel.sourceField || foreignKeys[index] || ''
      }));
      
      const entityNode: EntityNode = {
        id: entityId || `entity_${rowNumber}`,
        name: entityName || entity,
        type: entityType || 'Entity',
        level: parsedLevel,
        layer: parsedLevel as unknown as LayerType, // Cast for backward compatibility
        domain: parsedDomain || this.config.defaultDomain,
        parentId: parentId || undefined,
        children: [],
        attributes: [], // Add missing attributes array
        relationships: [], // Add missing relationships array
        foreignKeys: [], // Add missing foreignKeys array
        metadata: {
          description: description || `Entity: ${entityName}`,
          owner: owner || undefined,
          status: parsedStatus,
          criticality: parsedCriticality,
          lastModified: this.parseDate(lastModified) || new Date(),
          version: version || '1.0.0',
          tags: parsedTags,
          properties: {
            department: department || undefined,
            technology: technology || undefined,
            businessFunction: businessFunction || undefined,
            businessCapability: businessCapability || undefined,
            dataClassification: dataClassification || undefined,
            annualCost: annualCost || undefined,
            maintenanceCost: maintenanceCost || undefined,
            complexityScore: complexityScore || undefined,
            dependencies: parsedDependencies,
            dependents: parsedDependents,
            interfaces: parsedInterfaces,
            categories: parsedCategories,
            positionX: positionX || undefined,
            positionY: positionY || undefined,
            customField1: customField1 || undefined,
            customField2: customField2 || undefined,
            customField3: customField3 || undefined,
            notes: notes || undefined,
            // New format specific properties
            level: level || undefined,
            attributes: parsedAttributes,
            sampleValues: parsedSampleValues,
            fkIntegration: parsedFKIntegration,
          },
          stakeholders: parsedStakeholders,
          lifecycle: parsedLifecycle,
          cost: annualCost || undefined,
          complexity: parsedComplexity,
          // ER diagram specific fields
          programs: parsedPrograms,
          processes: parsedProcesses,
          tasks: parsedTasks,
          vision: vision || undefined,
          strategy: strategy || undefined,
          pillars: parsedPillars,
          executive: executive || undefined,
          services: parsedServices,
          objectives: parsedObjectives,
          initiatives: parsedInitiatives,
          okrs: parsedOkrs,
        },
        position: positionX && positionY ? { x: positionX, y: positionY } : undefined,
        collapsed: false,
        // Enhanced properties for PK/FK and relationships
        primaryKey: primaryKey,
        color: entityColor
      };

      return entityNode;
    } catch (error) {
      this.addError(rowNumber, 'general', `Failed to parse entity: ${error instanceof Error ? error.message : 'Unknown error'}`);
      return null;
    }
  }

  // Parse layer type
  private parseLayer(value: string): LayerType | undefined {
    if (!value) return undefined;
    
    const normalized = value.toUpperCase().trim();
    console.log(`Parsing layer value: "${value}" -> normalized: "${normalized}"`);
    
    const layerMap: Record<string, LayerType> = {
      'STRATEGIC': LayerType.STRATEGIC,
      'STRATEGY': LayerType.STRATEGIC,
      'TACTICAL': LayerType.TACTICAL,
      'BUSINESS': LayerType.TACTICAL,
      'OPERATIONAL': LayerType.OPERATIONAL,
      'OPERATION': LayerType.OPERATIONAL,
      'SUPPORT': LayerType.CROSS_CUTTING,
      'INFRASTRUCTURE': LayerType.CROSS_CUTTING,
      'INFRA': LayerType.CROSS_CUTTING,
      'CROSS_CUTTING': LayerType.CROSS_CUTTING,
      'CROSS-CUTTING': LayerType.CROSS_CUTTING,
      'CROSSCUTTING': LayerType.CROSS_CUTTING,
      // Add exact matches for common variations
      'TACTIC': LayerType.TACTICAL,
      'OPERATIONS': LayerType.OPERATIONAL,
      'STRATEGIC LEVEL': LayerType.STRATEGIC,
      'TACTICAL LEVEL': LayerType.TACTICAL,
      'OPERATIONAL LEVEL': LayerType.OPERATIONAL,
      'SUPPORT LEVEL': LayerType.CROSS_CUTTING,
      'CROSS_CUTTING LEVEL': LayerType.CROSS_CUTTING,
    };

    // First try exact match
    let result: LayerType | undefined = layerMap[normalized];
    
    // If no exact match, try partial matching
    if (!result) {
      for (const [key, layerType] of Object.entries(layerMap)) {
        if (normalized.includes(key) || key.includes(normalized)) {
          result = layerType;
          console.log(`Partial match found: "${normalized}" matches "${key}" -> ${result}`);
          break;
        }
      }
    }
    
    // If still no match, try direct enum matching
    if (!result) {
      result = Object.values(LayerType).find(layer => 
        layer.toUpperCase() === normalized
      );
    }
    
    console.log(`Layer parsing result: "${normalized}" -> ${result}`);
    return result;
  }

  // Parse level type
  private parseLevel(value: string): LevelType | undefined {
    if (!value) return undefined;
    
    const normalized = value.toUpperCase().trim();
    console.log(`Parsing level value: "${value}" -> normalized: "${normalized}"`);
    
    // Simple case-insensitive mapping - no keywords required
    const levelMap: Record<string, LevelType> = {
      // Strategic variations
      'STRATEGIC': LevelType.STRATEGIC,
      'STRATEGY': LevelType.STRATEGIC,
      
      // Tactical variations
      'TACTICAL': LevelType.TACTICAL,
      'TACTIC': LevelType.TACTICAL,
      'TACTICS': LevelType.TACTICAL,
      'BUSINESS': LevelType.TACTICAL,
      
      // Operational variations
      'OPERATIONAL': LevelType.OPERATIONAL,
      'OPERATION': LevelType.OPERATIONAL,
      'OPERATIONS': LevelType.OPERATIONAL,
      
      // Cross-cutting variations
      'SUPPORT': LevelType.CROSS_CUTTING,
      'INFRASTRUCTURE': LevelType.CROSS_CUTTING,
      'INFRA': LevelType.CROSS_CUTTING,
      'CROSS_CUTTING': LevelType.CROSS_CUTTING,
      'CROSS-CUTTING': LevelType.CROSS_CUTTING,
      'CROSSCUTTING': LevelType.CROSS_CUTTING,
    };

    // Direct case-insensitive exact match
    const result = levelMap[normalized];
    console.log(`Case-insensitive exact match for "${normalized}": ${result}`);
    
    // If no exact match, try direct enum matching
    if (!result) {
      const enumMatch = Object.values(LevelType).find(level => 
        level.toUpperCase() === normalized
      );
      console.log(`Direct enum match for "${normalized}": ${enumMatch}`);
      return enumMatch;
    }
    
    console.log(`Final level parsing result: "${value}" -> ${result}`);
    return result;
  }

  // Parse domain type
  private parseDomain(value: string): DomainType | undefined {
    if (!value) return undefined;
    
    const normalized = value.toUpperCase().replace(/[^A-Z]/g, '_');
    return Object.values(DomainType).find(domain => 
      domain === normalized || domain.includes(normalized) || normalized.includes(domain)
    );
  }

  // Parse entity status
  private parseEntityStatus(value: string): EntityStatus {
    if (!value) return 'ACTIVE';
    
    const normalized = value.toUpperCase().trim();
    const statusMap: Record<string, EntityStatus> = {
      'ACTIVE': 'ACTIVE',
      'INACTIVE': 'INACTIVE',
      'PLANNED': 'PLANNED',
      'DEPRECATED': 'DEPRECATED',
      'RETIRED': 'RETIRED',
      'UNDER_REVIEW': 'UNDER_REVIEW',
      'REVIEW': 'UNDER_REVIEW',
      'MAINTENANCE': 'MAINTENANCE',
    };

    return statusMap[normalized] || 'ACTIVE';
  }

  // Parse criticality level
  private parseCriticality(value: string): CriticalityLevel {
    if (!value) return 'MEDIUM';
    
    const normalized = value.toUpperCase().trim();
    const criticalityMap: Record<string, CriticalityLevel> = {
      'CRITICAL': 'CRITICAL',
      'HIGH': 'HIGH',
      'MEDIUM': 'MEDIUM',
      'LOW': 'LOW',
      'NONE': 'NONE',
    };

    return criticalityMap[normalized] || 'MEDIUM';
  }

  // Parse complexity level
  private parseComplexity(value: string): ComplexityLevel {
    if (!value) return 'MEDIUM';
    
    const normalized = value.toUpperCase().trim();
    const complexityMap: Record<string, ComplexityLevel> = {
      'VERY_HIGH': 'VERY_HIGH',
      'HIGH': 'HIGH',
      'MEDIUM': 'MEDIUM',
      'LOW': 'LOW',
      'VERY_LOW': 'VERY_LOW',
    };

    return complexityMap[normalized] || 'MEDIUM';
  }

  // Parse lifecycle stage
  private parseLifecycle(value: string): LifecycleStage {
    if (!value) return 'OPERATION';
    
    const normalized = value.toUpperCase().trim();
    const lifecycleMap: Record<string, LifecycleStage> = {
      'CONCEPT': 'CONCEPT',
      'DESIGN': 'DESIGN',
      'DEVELOPMENT': 'DEVELOPMENT',
      'TESTING': 'TESTING',
      'DEPLOYMENT': 'DEPLOYMENT',
      'OPERATION': 'OPERATION',
      'MAINTENANCE': 'MAINTENANCE',
      'RETIREMENT': 'RETIREMENT',
    };

    return lifecycleMap[normalized] || 'OPERATION';
  }

  // Parse date field
  private parseDate(value: any): Date | undefined {
    if (!value) return undefined;
    
    if (value instanceof Date) return value;
    
    const parsed = new Date(value);
    return isNaN(parsed.getTime()) ? undefined : parsed;
  }

  // Parse array field (comma-separated values)
  private parseArrayField(value: string): string[] {
    if (!value) return [];
    
    return value.split(',')
      .map(item => item.trim())
      .filter(item => item.length > 0);
  }

  // Parse stakeholders
  private parseStakeholders(value: string): any[] {
    const stakeholderNames = this.parseArrayField(value);
    return stakeholderNames.map((name, index) => ({
      id: `stakeholder-${index}`,
      name: name,
      role: 'USER',
      department: '',
      responsibilities: [],
    }));
  }

  // Check if row is empty
  private isEmptyRow(rowData: any[]): boolean {
    return rowData.every(cell => 
      cell === undefined || cell === null || String(cell).trim() === ''
    );
  }

  // Validate parsed entities
  private validateParsedEntities(entities: EntityNode[]): { errors: ParseError[], warnings: ParseWarning[] } {
    const errors: ParseError[] = [];
    const warnings: ParseWarning[] = [];
    const entityIds = new Set<string>();
    const entityNames = new Set<string>();

    entities.forEach((entity, index) => {
      const rowNumber = index + 2; // +2 because we start from row 1 and skip header

      // Check for duplicate IDs
      if (entityIds.has(entity.id)) {
        errors.push({
          row: rowNumber,
          field: 'entityId',
          message: `Duplicate entity ID: ${entity.id}`,
          severity: 'error',
          value: entity.id,
        });
      } else {
        entityIds.add(entity.id);
      }

      // Check for duplicate names (warning only)
      if (entityNames.has(entity.name)) {
        warnings.push({
          row: rowNumber,
          field: 'entityName',
          message: `Duplicate entity name: ${entity.name}`,
          suggestion: 'Consider using unique names for better identification',
        });
      } else {
        entityNames.add(entity.name);
      }

      // Validate parent references
      if (entity.parentId && !entities.some(e => e.id === entity.parentId)) {
        warnings.push({
          row: rowNumber,
          field: 'parentId',
          message: `Parent entity not found: ${entity.parentId}`,
          suggestion: 'Ensure parent entities are defined in the same file',
        });
      }
    });

    return { errors, warnings };
  }

  // Generate summary
  private generateSummary(
    entities: EntityNode[],
    totalRows: number,
    errors: ParseError[],
    warnings: ParseWarning[]
  ): ParseResult['summary'] {
    console.log('Generating summary for entities:', entities.length);
    console.log('Entity levels:', entities.map(e => ({ name: e.name, level: e.level })));
    
    // Initialize all level types with 0
    const entitiesByLevel: Record<LevelType, number> = {
      [LevelType.STRATEGIC]: 0,
      [LevelType.TACTICAL]: 0,
      [LevelType.OPERATIONAL]: 0,
      [LevelType.CROSS_CUTTING]: 0,
    };
    
    // Count entities by level with better error handling
    entities.forEach(entity => {
      if (entity.level) {
        entitiesByLevel[entity.level] = (entitiesByLevel[entity.level] || 0) + 1;
        console.log(`Counted entity "${entity.name}" as ${entity.level}`);
      } else {
        console.warn(`Entity "${entity.name}" has no level assigned, defaulting to OPERATIONAL`);
        entitiesByLevel[LevelType.OPERATIONAL] += 1;
      }
    });

    console.log('Entities by level:', entitiesByLevel);

    // Initialize all domain types with 0
    const entitiesByDomain: Record<DomainType, number> = {
      [DomainType.BUSINESS]: 0,
      [DomainType.TECHNOLOGY]: 0,
      [DomainType.DATA]: 0,
      [DomainType.SECURITY]: 0,
      [DomainType.GOVERNANCE]: 0,
      [DomainType.RISK]: 0,
      [DomainType.COMPLIANCE]: 0,
      [DomainType.FINANCE]: 0,
      [DomainType.OPERATIONS]: 0,
      [DomainType.HUMAN_RESOURCES]: 0,
      [DomainType.LEGAL]: 0,
      [DomainType.MARKETING]: 0,
      [DomainType.SALES]: 0,
      [DomainType.CUSTOMER_SERVICE]: 0,
      [DomainType.SUPPLY_CHAIN]: 0,
      [DomainType.RESEARCH_DEVELOPMENT]: 0,
      [DomainType.QUALITY_ASSURANCE]: 0,
      [DomainType.PROJECT_MANAGEMENT]: 0,
      [DomainType.VENDOR_MANAGEMENT]: 0,
      [DomainType.INFRASTRUCTURE]: 0,
      [DomainType.APPLICATION]: 0,
      [DomainType.SERVICE]: 0,
      [DomainType.INTEGRATION]: 0,
      [DomainType.CLOUD]: 0,
      [DomainType.NETWORK]: 0,
      [DomainType.STRATEGY]: 0,
      [DomainType.ANALYTICS]: 0,
      [DomainType.INFORMATION]: 0,
      [DomainType.PROCESS]: 0,
    };
    
    // Count entities by domain
    entities.forEach(entity => {
      if (entity.domain) {
        entitiesByDomain[entity.domain] = (entitiesByDomain[entity.domain] || 0) + 1;
      } else {
        console.warn(`Entity "${entity.name}" has no domain assigned, defaulting to BUSINESS`);
        entitiesByDomain[DomainType.BUSINESS] += 1;
      }
    });

    // Count relationships parsed
    let relationshipsParsed = 0;
    entities.forEach(entity => {
      if (entity.relationships && Array.isArray(entity.relationships)) {
        relationshipsParsed += entity.relationships.length;
      }
    });

    return {
      totalRows,
      processedRows: entities.length,
      validEntities: entities.length,
      invalidRows: errors.length,
      processingTime: 0, // Will be set by caller
      entitiesByLevel,
      entitiesByDomain,
      relationshipsParsed
    };
  }

  // Get column mapping result
  private getColumnMappingResult(
    columnMapping: Record<string, number>,
    headers: any[]
  ): Record<string, string> {
    const result: Record<string, string> = {};
    
    Object.entries(columnMapping).forEach(([fieldType, columnIndex]) => {
      result[fieldType] = headers[columnIndex] || `Column ${columnIndex}`;
    });

    return result;
  }

  private addError(row: number, field: string, message: string): void {
    const error: ParseError = {
      row,
      field,
      message,
      severity: 'error'
    };
    
    if (this.progressCallback) {
      const currentProgress = {
        stage: 'parsing' as const,
        progress: 0,
        message: '',
        processedRows: 0,
        totalRows: 0,
        errors: [error],
        warnings: []
      };
      this.progressCallback(currentProgress);
    }
  }

  private parseAttributes(attributes: string): Attribute[] {
    if (!attributes) return [];
    
    const fields: Attribute[] = [];
    
    // Parse attributes like "id (PK), name, description, parent_id (FK -> parent_table)"
    const attributeList = attributes.split(',').map(attr => attr.trim());
    
    attributeList.forEach(attr => {
      const isPrimaryKey = attr.includes('(PK)') || attr.includes('PK');
      const isForeignKey = attr.includes('(FK)') || attr.includes('FK');
      
      // Extract field name - be more conservative
      let fieldName = attr.replace(/\(PK\)|\(FK.*?\)|PK|FK/g, '').trim();
      let displayName = fieldName; // name without (PK)/(FK) suffix
      
      // Extract references for FK
      let targetEntity: string | undefined;
      let targetField: string | undefined;
      if (isForeignKey) {
        const fkMatch = attr.match(/->\s*([^\s)]+)/);
        targetEntity = fkMatch ? fkMatch[1] : undefined;
        
        // Try to extract target field if specified
        const targetFieldMatch = attr.match(/\(([^)]+)\)/);
        if (targetFieldMatch) {
          targetField = targetFieldMatch[1];
        }
      }
      
      // Determine attribute type
      let type: 'pk' | 'fk' | 'regular' = 'regular';
      if (isPrimaryKey) {
        type = 'pk';
      } else if (isForeignKey) {
        type = 'fk';
      }
      
      // Improved data type detection based on field name
      let dataType = 'VARCHAR';
      const fieldLower = fieldName.toLowerCase();
      
      if (fieldLower.includes('id') && (fieldLower.endsWith('id') || fieldLower.includes('_id'))) {
        dataType = 'INT';
      } else if (fieldLower.includes('date') || fieldLower.includes('time')) {
        dataType = 'DATETIME';
      } else if (fieldLower.includes('description') || fieldLower.includes('text') || fieldLower.includes('statement')) {
        dataType = 'TEXT';
      } else if (fieldLower.includes('amount') || fieldLower.includes('cost') || fieldLower.includes('price')) {
        dataType = 'DECIMAL';
      } else if (fieldLower.includes('is_') || fieldLower.includes('has_')) {
        dataType = 'BOOLEAN';
      } else if (fieldLower.includes('name') || fieldLower.includes('title')) {
        dataType = 'VARCHAR(255)';
      } else if (fieldLower.includes('email') || fieldLower.includes('url')) {
        dataType = 'VARCHAR(255)';
      } else if (fieldLower.includes('phone') || fieldLower.includes('mobile')) {
        dataType = 'VARCHAR(20)';
      }
      
      fields.push({
        name: fieldName,
        displayName,
        type,
        isPrimaryKey,
        isForeignKey,
        targetEntity,
        targetField,
        dataType,
        isRequired: isPrimaryKey, // PKs are always required
        isUnique: isPrimaryKey, // PKs are always unique
        description: `${type.toUpperCase()} field${targetEntity ? ` referencing ${targetEntity}` : ''}`
      });
    });
    
    return fields;
  }

  private parseSampleValues(sampleValues: string): Record<string, string> {
    if (!sampleValues) return {};
    
    const samples: Record<string, string> = {};
    
    // Parse sample values like "id: 1, name: 'Sample', description: 'Test'"
    const valuePairs = sampleValues.split(',').map(pair => pair.trim());
    
    valuePairs.forEach(pair => {
      const colonIndex = pair.indexOf(':');
      if (colonIndex > 0) {
        const fieldName = pair.substring(0, colonIndex).trim();
        const value = pair.substring(colonIndex + 1).trim().replace(/['"]/g, '');
        samples[fieldName] = value;
      }
    });
    
    return samples;
  }

  private parseFKIntegration(fkIntegration: string, currentEntityName: string): Relationship[] {
    console.log('🔍 [Excel Parser] parseFKIntegration called with:', fkIntegration, 'for entity:', currentEntityName);
    
    if (!fkIntegration || fkIntegration.trim() === '') {
      console.log('🔍 [Excel Parser] FK Integration is empty, skipping silently');
      return [];
    }
    
    const relationships: Relationship[] = [];
    const uniqueRelationships = new Map<string, Relationship>();
    
    // Parse FK integration for plain entity names: "Strategic Plan"
    const integrationList = fkIntegration.split(',').map(integration => integration.trim());
    console.log('🔍 [Excel Parser] Split integration list:', integrationList);
    
    integrationList.forEach((integration, index) => {
      console.log(`🔍 [Excel Parser] Processing FK integration: "${integration}"`);
      
      // Handle plain entity name format: "Strategic Plan"
      if (integration && integration.trim()) {
        const targetEntity = integration.trim();
        
        console.log(`  Plain entity name detected: targetEntity="${targetEntity}"`);
        
        // Create unique relationship key for deduplication
        const relationshipKey = `${currentEntityName}->${targetEntity}`;
        
        if (!uniqueRelationships.has(relationshipKey)) {
          console.log(`    Creating new relationship: ${currentEntityName} → ${targetEntity}`);
          
          const relationship: Relationship = {
            id: `rel_${currentEntityName}_${targetEntity}`,
            sourceEntity: currentEntityName,
            sourceField: '', // Not relevant for entity-to-entity relationships
            targetEntity: targetEntity,
            targetField: 'id', // Default PK field
            type: 'many-to-one',
            lineThickness: 2,
            color: '#8B5CF6', // Purple for many-to-one
            description: `References ${targetEntity}`,
            strength: 'medium',
            direction: 'unidirectional'
          };
          
          uniqueRelationships.set(relationshipKey, relationship);
          relationships.push(relationship);
          
          console.log(`    ✅ Relationship created: ${currentEntityName} → ${targetEntity}`);
        } else {
          console.log(`    ⏭️ Skipping duplicate relationship: ${currentEntityName} → ${targetEntity}`);
        }
      } else {
        console.log(`    ⏭️ Skipping empty/invalid integration: "${integration}"`);
      }
    });
    
    console.log(`🔍 [Excel Parser] Total unique relationships created: ${relationships.length}`);
    return relationships;
  }

  // Helper method to match source field name to target PK field
  private matchSourceToTargetField(sourceField: string, targetEntity: string): string {
    // Common patterns for matching source field to target PK field
    const patterns = [
      // strategic_plan_id -> Strategic Plan -> plan_id
      { pattern: /^(\w+)_id$/, target: '$1_id' },
      // user_id -> User -> id
      { pattern: /^(\w+)_id$/, target: 'id' },
      // strategy_id -> Strategy -> strategy_id
      { pattern: /^(\w+)_id$/, target: '$1_id' },
      // id -> Entity -> id
      { pattern: /^id$/, target: 'id' }
    ];
    
    for (const { pattern, target } of patterns) {
      const match = sourceField.match(pattern);
      if (match) {
        const targetField = target.replace(/\$(\d+)/g, (_, num) => match[parseInt(num)]);
        return targetField;
      }
    }
    
    // Default fallback
    return 'id';
  }

  private determineDomainFromEntity(entityName: string): DomainType {
    const entityLower = entityName.toLowerCase();
    
    if (entityLower.includes('business') || entityLower.includes('process') || entityLower.includes('function')) {
      return DomainType.BUSINESS;
    } else if (entityLower.includes('technology') || entityLower.includes('system') || entityLower.includes('application')) {
      return DomainType.TECHNOLOGY;
    } else if (entityLower.includes('data') || entityLower.includes('information') || entityLower.includes('database')) {
      return DomainType.DATA;
    } else if (entityLower.includes('security') || entityLower.includes('auth') || entityLower.includes('permission')) {
      return DomainType.SECURITY;
    } else if (entityLower.includes('application') || entityLower.includes('app') || entityLower.includes('service')) {
      return DomainType.APPLICATION;
    }
    
    return DomainType.BUSINESS; // Default
  }

  private getWorksheet(workbook: XLSX.WorkBook, sheetName?: string): XLSX.WorkSheet {
    const sheetNames = workbook.SheetNames;
    const targetSheetName = sheetName || this.selectBestSheet(workbook, sheetNames);
    const worksheet = workbook.Sheets[targetSheetName];

    if (!worksheet) {
      throw new Error(`Sheet "${targetSheetName}" not found in the file`);
    }
    return worksheet;
  }

  private extractRawData(worksheet: XLSX.WorkSheet): any[][] {
    // Enhanced XLSX configuration with better options
    const rawData = XLSX.utils.sheet_to_json(worksheet, { 
      header: 1,
      defval: '', // Default value for empty cells
      raw: false, // Convert numbers and dates
      dateNF: 'yyyy-mm-dd', // Date format
      blankrows: false, // Skip blank rows
      skipHidden: false // Include hidden rows
    }) as any[][];
    
    if (rawData.length === 0) {
      throw new Error('Sheet is empty or contains no data');
    }
    
    // Clean and validate the data
    const cleanedData = rawData.map((row, rowIndex) => {
      if (!Array.isArray(row)) {
        console.warn(`Row ${rowIndex} is not an array:`, row);
        return [];
      }
      
      return row.map((cell, cellIndex) => {
        // Handle different cell types and trim whitespace
        if (cell === null || cell === undefined) {
          return '';
        }
        
        const cellValue = String(cell).trim();
        return cellValue;
      });
    });
    
    console.log(`📊 Extracted ${cleanedData.length} rows with ${cleanedData[0]?.length || 0} columns`);
    return cleanedData;
  }

  private groupRowsByEntity(
    rawData: any[][],
    columnMapping?: Record<string, number>
  ): Map<string, Array<{ rowData: any[]; rowNumber: number }>> {
    const entityGroups = new Map<string, Array<{ rowData: any[]; rowNumber: number; originalEntityName?: string }>>();
    
    // Skip header row
    const dataRows = rawData.slice(1);
    
    const getColumnIndex = (columnName: string): number => {
      if (rawData.length === 0) return -1;
      const headers = rawData[0].map((header: string) => String(header || '').toLowerCase());
      return headers.findIndex(header => header.includes(columnName.toLowerCase()));
    };

    // Try to find entity column
    const entityIndex = getColumnIndex('entity');
    const levelIndex = getColumnIndex('level');
    
    console.log(`🔍 Entity grouping - Entity column index: ${entityIndex}`);
    console.log(`🔍 Entity grouping - Level column index: ${levelIndex}`);

    dataRows.forEach((rowData, rowIndex) => {
      let entityName = 'Unknown Entity';
      
      // Try to get entity name from entity column
      if (entityIndex >= 0 && entityIndex < rowData.length) {
        const entityValue = String(rowData[entityIndex] || '').trim();
        if (entityValue) {
          entityName = entityValue;
        }
      }
      
      // Fallback: try to get entity name from first non-empty cell
      if (entityName === 'Unknown Entity') {
        for (let i = 0; i < rowData.length; i++) {
          const cellValue = String(rowData[i] || '').trim();
          if (cellValue && 
              !cellValue.toLowerCase().includes('strategic') &&
              !cellValue.toLowerCase().includes('tactical') &&
              !cellValue.toLowerCase().includes('operational') &&
              !cellValue.toLowerCase().includes('support') &&
              !cellValue.toLowerCase().includes('business') &&
              !cellValue.toLowerCase().includes('technology') &&
              !cellValue.toLowerCase().includes('data') &&
              !cellValue.toLowerCase().includes('security') &&
              !cellValue.toLowerCase().includes('application')) {
            entityName = cellValue;
            break;
          }
        }
      }
      
      // Additional fallback: use level + row number if no entity name found
      if (entityName === 'Unknown Entity') {
        const levelValue = levelIndex >= 0 ? String(rowData[levelIndex] || '') : '';
        entityName = `${levelValue || 'Entity'}_${rowIndex + 1}`;
      }
      
      console.log(`🔍 Row ${rowIndex + 1} - Entity name: "${entityName}"`);
      
      // Group by entity name
      if (!entityGroups.has(entityName)) {
        entityGroups.set(entityName, []);
      }
      
      entityGroups.get(entityName)!.push({ rowData, rowNumber: rowIndex + 1 });
    });

    console.log(`🔍 Entity groups found:`, Array.from(entityGroups.keys()));
    entityGroups.forEach((rows, entityName) => {
      console.log(`  "${entityName}": ${rows.length} rows`);
    });

    return entityGroups;
  }

  private parseEntityFromRows(
    entityName: string,
    entityRows: Array<{ rowData: any[]; rowNumber: number }>,
    baseRowNumber: number
  ): EntityNode | null {
    try {
      // Determine column indices from first row
      const firstRow = entityRows[0].rowData;
      const rawHeaders = firstRow.map((header: string) => String(header || ''));
      const headers = rawHeaders.map(header => header.toLowerCase());
      
      console.log(`🔍 Parsing entity "${entityName}" - Raw headers:`, rawHeaders);
      console.log(`🔍 Parsing entity "${entityName}" - Lowercase headers:`, headers);
      console.log(`🔍 Parsing entity "${entityName}" - First row data:`, firstRow);
      
      const getColumnIndex = (columnName: string): number => {
        console.log(`🔍 Looking for column: "${columnName}"`);
        console.log(`🔍 Available headers:`, headers);
        
        // Try multiple matching strategies
        let index = -1;
        
        // Strategy 1: Exact case-insensitive match
        index = headers.findIndex(header => 
          header.toLowerCase() === columnName.toLowerCase()
        );
        
        // Strategy 2: Contains match (case-insensitive)
        if (index === -1) {
          index = headers.findIndex(header => 
            header.toLowerCase().includes(columnName.toLowerCase())
          );
        }
        
        // Strategy 3: Partial match for common variations
        if (index === -1) {
          const variations: Record<string, string[]> = {
            'attributes': ['attribute', 'field', 'column', 'property'],
            'level': ['layer', 'tier', 'level'],
            'entity': ['name', 'entity', 'component'],
            'sample values': ['sample', 'value', 'example', 'data'],
            'fk integration': ['fk', 'foreign', 'integration', 'reference']
          };
          
          const variationsForColumn = variations[columnName.toLowerCase()] || [];
          for (const variation of variationsForColumn) {
            index = headers.findIndex(header => 
              header.toLowerCase().includes(variation)
            );
            if (index !== -1) break;
          }
        }
        
        console.log(`Column "${columnName}" found at index: ${index}`);
        if (index !== -1) {
          console.log(`  Matched header: "${headers[index]}"`);
        } else {
          console.log(`  ❌ Column "${columnName}" not found in headers`);
        }
        return index;
      };

      // Try to detect the file format based on headers
      console.log(`🔍 Format detection for entity "${entityName}":`);
      console.log(`  Headers:`, headers);
      console.log(`  Headers (lowercase):`, headers.map(h => h.toLowerCase()));
      
      const hasErDiagramFormat = headers.some(h => 
        h.toLowerCase().includes('level') || 
        h.toLowerCase().includes('layer') || 
        h.toLowerCase().includes('attributes')
      );
      const hasLegacyFormat = headers.some(h => 
        h.toLowerCase().includes('entity') || 
        h.toLowerCase().includes('type') || 
        h.toLowerCase().includes('domain')
      );
      
      console.log(`  Has ER Diagram format: ${hasErDiagramFormat}`);
      console.log(`  Has Legacy format: ${hasLegacyFormat}`);
      
      let entityId = entityName;
      let entityType = 'Component';
      let level: LevelType = LevelType.STRATEGIC;
      let domain: DomainType = DomainType.BUSINESS;
      let description = '';

      console.log(`🔍 Processing entity "${entityName}" with format detection:`);
      console.log(`  - Has ER Diagram format: ${hasErDiagramFormat}`);
      console.log(`  - Has Legacy format: ${hasLegacyFormat}`);
      console.log(`  - Will use ER Diagram format: ${hasErDiagramFormat}`);
      
      // For now, return a simple entity to fix compilation
      return {
        id: `entity_${entityName.replace(/\s+/g, '_').toLowerCase()}`,
          name: entityName,
        type: 'entity',
        level: LevelType.OPERATIONAL,
        layer: LayerType.OPERATIONAL,
        domain: DomainType.BUSINESS,
          parentId: undefined,
          children: [],
        attributes: [],
        relationships: [],
        foreignKeys: [],
          metadata: {
          description: `Entity: ${entityName}`,
          owner: '',
            status: 'ACTIVE' as EntityStatus,
            criticality: 'MEDIUM' as CriticalityLevel,
            lastModified: new Date(),
          version: '1.0',
            tags: [],
          properties: {},
            stakeholders: [],
          lifecycle: 'OPERATION' as LifecycleStage,
          complexity: 'MEDIUM' as ComplexityLevel
        },
        color: '#6b7280'
      };
    } catch (error) {
      console.error(`Error processing entity ${entityName}:`, error);
      return null;
    }
  }

  // Parse field-based format (new format with Level, Layer, Entity, Attributes, etc.)
  private async parseFieldBasedFormat(rawData: any[][], headers: any[]): Promise<ParseResult> {
    const startTime = Date.now();
    const result: ParseResult = {
      entities: [],
      errors: [],
      warnings: [],
      summary: {
        totalRows: rawData.length - 1, // Exclude header row
        processedRows: 0,
        validEntities: 0,
        invalidRows: 0,
        processingTime: 0,
        entitiesByLevel: {} as Record<LevelType, number>,
        entitiesByDomain: {} as Record<DomainType, number>,
        relationshipsParsed: 0
      },
      metadata: {
        fileName: '',
        fileSize: 0,
        lastModified: '',
        parsingStarted: new Date().toISOString(),
        parsingCompleted: new Date().toISOString()
      },
      columnMapping: {},
      sheets: []
    };

    try {
      console.log('🔍 Starting field-based format parsing...');
      console.log(`📊 Raw data: ${rawData.length} rows, ${rawData[0]?.length || 0} columns`);
      console.log(`📋 Headers:`, headers);

      // Step 1: Detect column mapping using header row
      const columnMapping = this.detectColumnMapping(headers);
      result.columnMapping = this.getColumnMappingResult(columnMapping, headers);
      
      console.log(`🎯 Column mapping detected:`, columnMapping);

      // Step 2: Group rows by entity (skip header row)
      const dataRows = rawData.slice(1); // Skip header row
      const entityGroups = this.groupRowsByEntityFieldBased(dataRows, columnMapping);
      
      console.log(`📦 Entity groups found: ${entityGroups.size}`);
      entityGroups.forEach((rows, entityName) => {
        console.log(`  - "${entityName}": ${rows.length} rows`);
      });

      // Step 3: Process each entity group
      const entities: EntityNode[] = [];
      let processedRows = 0;

      for (const [entityName, entityRows] of entityGroups) {
        try {
          const entity = this.reconstructEntityFromFieldBased(entityName, entityRows, columnMapping, processedRows);
          if (entity) {
            entities.push(entity);
            console.log(`✅ Created entity: "${entity.name}" with ${entity.attributes.length} attributes`);
          }
          processedRows += entityRows.length;
        } catch (error) {
          console.error(`❌ Error processing entity ${entityName}:`, error);
          result.errors.push({
            row: processedRows,
            field: 'entity',
            message: `Failed to process entity ${entityName}: ${error}`,
            severity: 'error'
          });
        }
      }

      // Deduplicate entities by ID to prevent duplicates
      const uniqueEntities = new Map<string, EntityNode>();
      entities.forEach(entity => {
        if (!uniqueEntities.has(entity.id)) {
          uniqueEntities.set(entity.id, entity);
        } else {
          console.warn(`⚠️ Duplicate entity ID found: ${entity.id} (${entity.name}). Keeping first occurrence.`);
        }
      });
      
      result.entities = Array.from(uniqueEntities.values());
      result.summary.processedRows = result.entities.length;
      result.summary.validEntities = result.entities.length;
      result.summary.processingTime = Date.now() - startTime;

      // Add warning about header row
      result.warnings.push({
        row: 0,
        message: 'Header row detected and will be skipped during processing',
        suggestion: 'This is normal behavior for field-based format'
      });

      console.log(`✅ Field-based parsing completed:`, {
        entities: entities.length,
        errors: result.errors.length,
        warnings: result.warnings.length,
        processingTime: result.summary.processingTime
      });

      return result;
    } catch (error) {
      console.error('❌ Field-based parsing failed:', error);
      result.errors.push({
        row: 0,
        field: 'parsing',
        message: `Failed to parse field-based format: ${error}`,
        severity: 'error'
      });
      return result;
    }
  }

  private getEntityColor(level: LevelType): string {
    switch (level) {
      case LevelType.STRATEGIC:
        return '#059669'; // Green
      case LevelType.TACTICAL:
        return '#2563eb'; // Blue
      case LevelType.OPERATIONAL:
        return '#dc2626'; // Red
      case LevelType.CROSS_CUTTING:
        return '#7c3aed'; // Purple
      default:
        return '#6b7280'; // Gray
    }
  }

  private parseAttributeField(attribute: string): { name: string; type: string; isPrimaryKey: boolean; isForeignKey: boolean; references?: string } | null {
    if (!attribute || typeof attribute !== 'string') {
      return null;
    }

    const trimmedAttribute = attribute.trim();
    if (!trimmedAttribute) {
      return null;
    }

    // Simple parsing - assume it's a regular field unless specified
      return { 
      name: trimmedAttribute,
      type: 'regular',
      isPrimaryKey: false,
      isForeignKey: false
    };
  }

  private generateId(entityName: string): string {
    // Generate deterministic ID based on entity name to prevent duplicates
    const normalizedName = entityName.replace(/\s+/g, '_').toLowerCase();
    return `entity_${normalizedName}`;
  }

  private parseLayerFieldBased(layerText: string): LayerType {
    const normalized = layerText.toLowerCase().trim();
    switch (normalized) {
      case 'strategic': return LayerType.STRATEGIC;
      case 'tactical': return LayerType.TACTICAL;
      case 'operational': return LayerType.OPERATIONAL;
      case 'support': return LayerType.CROSS_CUTTING;
      case 'cross-cutting': return LayerType.CROSS_CUTTING;
      case 'cross_cutting': return LayerType.CROSS_CUTTING;
      case 'crosscutting': return LayerType.CROSS_CUTTING;
      default: return LayerType.OPERATIONAL;
    }
  }

  // Group rows by entity for field-based format
  private groupRowsByEntityFieldBased(
    dataRows: any[][], 
    columnMapping: Record<string, number>
  ): Map<string, Array<{ rowData: any[]; rowNumber: number; originalEntityName?: string }>> {
    const entityGroups = new Map<string, Array<{ rowData: any[]; rowNumber: number; originalEntityName?: string }>>();
    
    console.log('🔍 Grouping rows by entity...');
    console.log('Column mapping for entity grouping:', columnMapping);

    // Get entity column index
    const entityColumnIndex = columnMapping['entity'];
    if (entityColumnIndex === undefined) {
      console.error('❌ Entity column not found in column mapping');
      return entityGroups;
    }

    console.log(`🎯 Entity column found at index: ${entityColumnIndex}`);

    dataRows.forEach((rowData, rowIndex) => {
      // Skip empty rows
      if (this.isEmptyRow(rowData)) {
        console.log(`⏭️ Skipping empty row ${rowIndex + 1}`);
        return;
      }

      // Get entity name from the entity column
      const entityName = String(rowData[entityColumnIndex] || '').trim();
      
      if (!entityName) {
        console.log(`⏭️ Skipping row ${rowIndex + 1} - no entity name`);
        return;
      }

      console.log(`📝 Row ${rowIndex + 1}: Entity = "${entityName}"`);

      // Group by entity name (case-insensitive for grouping, but preserve original)
      const normalizedEntityName = entityName.toLowerCase();
      
      if (!entityGroups.has(normalizedEntityName)) {
        entityGroups.set(normalizedEntityName, []);
      }
      
      entityGroups.get(normalizedEntityName)!.push({ 
        rowData, 
        rowNumber: rowIndex + 1,
        originalEntityName: entityName // Preserve original casing
      });
    });

    console.log(`📦 Entity groups created: ${entityGroups.size}`);
    entityGroups.forEach((rows, entityName) => {
      console.log(`  - "${entityName}": ${rows.length} rows`);
    });

    return entityGroups;
  }

  // Reconstruct entity from field-based format rows
  private reconstructEntityFromFieldBased(
    entityName: string,
    entityRows: Array<{ rowData: any[]; rowNumber: number; originalEntityName?: string }>,
    columnMapping: Record<string, number>,
    baseRowNumber: number
  ): EntityNode | null {
    console.log('🔍 [Excel Parser] reconstructEntityFromFieldBased called for entity:', entityName);
    console.log('🔍 [Excel Parser] Entity rows count:', entityRows.length);
    try {
      console.log(`🔧 Reconstructing entity: "${entityName}" with ${entityRows.length} rows`);

      if (entityRows.length === 0) {
        console.log(`❌ No rows for entity "${entityName}"`);
        return null;
      }

      const firstRow = entityRows[0];
      const displayEntityName = firstRow.originalEntityName || entityName;

      // Extract entity information from first row
      const levelIndex = columnMapping['level'];
      const layerIndex = columnMapping['layer'];
      const attributesIndex = columnMapping['attributes'];
      const dataTypesIndex = columnMapping['dataTypes'];
      const pkOrFkIndex = columnMapping['pkOrFk'];
      const sampleValuesIndex = columnMapping['sampleValues'];
      const fkIntegrationIndex = columnMapping['fkIntegration'];

      console.log(`📋 Column indices:`, {
        level: levelIndex,
        layer: layerIndex,
        attributes: attributesIndex,
        dataTypes: dataTypesIndex,
        pkOrFk: pkOrFkIndex,
        sampleValues: sampleValuesIndex,
        fkIntegration: fkIntegrationIndex
      });
      
      console.log(`🔍 [Column Mapping Debug] FK Integration column index: ${fkIntegrationIndex}`);
      if (fkIntegrationIndex !== undefined) {
        console.log(`🔍 [Column Mapping Debug] FK Integration column found at index ${fkIntegrationIndex}`);
      } else {
        console.log(`🔍 [Column Mapping Debug] FK Integration column NOT found in column mapping`);
      }

      // Get level and layer from first row
      const level = levelIndex !== undefined ? String(firstRow.rowData[levelIndex] || '') : '';
      const layer = layerIndex !== undefined ? String(firstRow.rowData[layerIndex] || '') : '';
      
      console.log(`📊 Entity info: level="${level}", layer="${layer}"`);

      // Parse level and layer
      const parsedLevel = this.parseLevel(level || layer);
      const parsedLayer = this.parseLayer(layer || level);

      if (!parsedLevel) {
        console.error(`❌ Invalid level/layer: "${level || layer}"`);
        return null;
      }

      // Build attributes from all rows
      const attributes: Attribute[] = [];
      const relationships: Relationship[] = [];
      const sampleValues: Record<string, string> = {};

      entityRows.forEach((row, index) => {
        const rowData = row.rowData;
        
        // Extract attribute information
        if (attributesIndex !== undefined && pkOrFkIndex !== undefined) {
          const attributeName = String(rowData[attributesIndex] || '').trim();
          const pkOrFk = String(rowData[pkOrFkIndex] || '').trim();
          
          if (attributeName) {
            const isPrimaryKey = pkOrFk.toLowerCase() === 'pk';
            const isForeignKey = pkOrFk.toLowerCase() === 'fk';
            
            // Extract data type (optional column)
            let dataType: DataType = 'string'; // Default
            if (dataTypesIndex !== undefined) {
              const dataTypeValue = String(rowData[dataTypesIndex] || '').trim();
              if (dataTypeValue && SUPPORTED_DATA_TYPES.includes(dataTypeValue as DataType)) {
                dataType = dataTypeValue as DataType;
              } else if (dataTypeValue) {
                // Invalid data type - use smart default
                dataType = this.inferDataType(attributeName);
                console.warn(`⚠️ Invalid data type "${dataTypeValue}" for attribute "${attributeName}", using default: "${dataType}"`);
              } else {
                // No data type specified - use smart default
                dataType = this.inferDataType(attributeName);
              }
            } else {
              // No data types column - use smart default
              dataType = this.inferDataType(attributeName);
            }
            
            // Extract sample value
            if (sampleValuesIndex !== undefined) {
              const sampleValue = String(rowData[sampleValuesIndex] || '').trim();
              if (sampleValue) {
                sampleValues[attributeName] = sampleValue;
                
                // Validate sample value against data type
                const validation = this.validateDataTypeAndSampleValue(dataType, sampleValue);
                if (!validation.isValid) {
                  console.warn(`⚠️ Sample value validation failed for "${attributeName}": ${validation.error}`);
                }
              }
            }

            // Extract FK integration
            if (isForeignKey && fkIntegrationIndex !== undefined) {
              const fkIntegration = String(rowData[fkIntegrationIndex] || '').trim();
              console.log(`🔍 [FK Integration Debug] Raw FK Integration data: "${fkIntegration}"`);
              console.log(`🔍 [FK Integration Debug] Attribute: "${attributeName}", Is FK: ${isForeignKey}`);
              
              if (fkIntegration) {
                console.log(`🔗 Processing FK Integration for "${displayEntityName}": "${fkIntegration}"`);
                
                // Handle multiple target entities (comma-separated)
                const targetEntities = fkIntegration.split(',').map(entity => entity.trim());
                console.log(`🔍 [FK Integration Debug] Split target entities:`, targetEntities);
                
                targetEntities.forEach((targetEntity, targetIndex) => {
                  if (targetEntity) {
                    console.log(`🔍 [Excel Parser] Creating relationship: "${displayEntityName}" -> "${targetEntity}"`);
                    console.log(`🔍 [Excel Parser] Relationship details:`, {
                      id: `rel_${entityName}_${index}_${targetIndex}`,
                      sourceEntity: displayEntityName,
                      sourceField: attributeName,
                      targetEntity: targetEntity,
                      targetField: 'id'
                    });
                    
                    relationships.push({
                      id: `rel_${entityName}_${index}_${targetIndex}`,
                      sourceEntity: displayEntityName,
                      sourceField: attributeName,
                      targetEntity: targetEntity,
                      targetField: 'id', // Default PK field
                      type: 'many-to-one',
                      lineThickness: 2,
                      color: '#8B5CF6',
                      description: `References ${targetEntity}`,
                      strength: 'medium',
                      direction: 'unidirectional'
                    });
                  } else {
                    console.log(`🔍 [FK Integration Debug] Empty target entity, skipping relationship`);
                  }
                });
              } else {
                console.log(`🔍 [FK Integration Debug] No FK Integration data found for attribute "${attributeName}"`);
              }
            }

            attributes.push({
              name: attributeName,
              displayName: attributeName,
              type: isPrimaryKey ? 'pk' : isForeignKey ? 'fk' : 'regular',
              isPrimaryKey,
              isForeignKey,
              dataType: dataType,
              isRequired: isPrimaryKey,
              isUnique: isPrimaryKey,
              description: `${isPrimaryKey ? 'Primary Key' : isForeignKey ? 'Foreign Key' : 'Regular'} field (${dataType})`
            });

            console.log(`📝 Attribute: "${attributeName}" (${pkOrFk})`);
          }
        }
      });

      // Check for duplicate attributes
      const attributeNames = attributes.map(attr => attr.name);
      const duplicateAttributes = attributeNames.filter((name, index) => attributeNames.indexOf(name) !== index);
      if (duplicateAttributes.length > 0) {
        const warning = `Duplicate attributes found in entity "${displayEntityName}": ${duplicateAttributes.join(', ')}`;
        console.warn(`⚠️ ${warning}`);
        this.showToastNotification(warning, 'warning');
      }

      // Create entity node
      const entityNode: EntityNode = {
        id: this.generateId(displayEntityName),
        name: displayEntityName,
        type: 'entity',
        level: parsedLevel,
        layer: parsedLayer,
        domain: this.determineDomainFromEntity(displayEntityName),
        parentId: undefined,
        children: [],
        attributes,
        relationships,
        foreignKeys: attributes.filter(attr => attr.isForeignKey).map(attr => attr.name),
        metadata: {
          description: `Entity: ${displayEntityName}`,
          owner: '',
          status: 'ACTIVE' as EntityStatus,
          criticality: 'MEDIUM' as CriticalityLevel,
          lastModified: new Date(),
          version: '1.0',
          tags: [],
          properties: {
            level,
            layer,
            sampleValues,
            attributes: attributes.map(attr => ({
              name: attr.name,
              type: attr.type,
              isPrimaryKey: attr.isPrimaryKey,
              isForeignKey: attr.isForeignKey,
              dataType: attr.dataType
            }))
          },
          stakeholders: [],
          lifecycle: 'OPERATION' as LifecycleStage,
          complexity: 'MEDIUM' as ComplexityLevel
        },
        color: this.getEntityColor(parsedLevel)
      };

      console.log(`✅ Created entity: "${displayEntityName}" with ${attributes.length} attributes and ${relationships.length} relationships`);
      return entityNode;

    } catch (error) {
      console.error(`❌ Error reconstructing entity "${entityName}":`, error);
      return null;
    }
  }

  // Infer data type from attribute name and sample value
  private inferDataType(attributeName: string, sampleValue?: string): DataType {
    const attrLower = attributeName.toLowerCase();
    
    // Smart default mapping based on attribute name patterns
    if (attrLower.includes('_id') || attrLower.endsWith('id')) {
      return 'string';
    }
    if (attrLower.includes('_amount') || attrLower.includes('_price') || attrLower.includes('_cost') || 
        attrLower.includes('_value') || attrLower.includes('_rate')) {
      return 'decimal';
    }
    if (attrLower.includes('_date') || attrLower.includes('_time')) {
      return 'date';
    }
    if (attrLower.startsWith('is_') || attrLower.startsWith('has_') || attrLower.includes('_flag') || 
        attrLower.includes('_enabled') || attrLower.includes('_active')) {
      return 'boolean';
    }
    if (attrLower.includes('_count') || attrLower.includes('_number') || attrLower.includes('_quantity')) {
      return 'integer';
    }
    if (attrLower.includes('_description') || attrLower.includes('_notes') || attrLower.includes('_comment')) {
      return 'text';
    }
    if (attrLower.includes('_email') || attrLower.includes('_name') || attrLower.includes('_title') || 
        attrLower.includes('_code') || attrLower.includes('_label')) {
      return 'string';
    }
    if (attrLower.includes('_uuid') || attrLower.includes('_guid')) {
      return 'uuid';
    }
    if (attrLower.includes('_json') || attrLower.includes('_data')) {
      return 'json';
    }
    if (attrLower.includes('_file') || attrLower.includes('_path')) {
      return 'file';
    }
    if (attrLower.includes('_image') || attrLower.includes('_photo') || attrLower.includes('_picture')) {
      return 'image';
    }
    if (attrLower.includes('_location') || attrLower.includes('_address') || attrLower.includes('_geo')) {
      return 'location';
    }
    
    // Default to string for unknown patterns
    return 'string';
  }

  // Validate data type and sample value compatibility
  private validateDataTypeAndSampleValue(dataType: DataType, sampleValue: string): { isValid: boolean; error?: string } {
    if (!sampleValue || sampleValue.trim() === '') {
      return { isValid: true }; // Empty values are always valid
    }

    const value = sampleValue.trim();
    
    switch (dataType) {
      case 'integer':
        if (!/^-?\d+$/.test(value)) {
          return { isValid: false, error: `Sample value "${value}" is not a valid integer` };
        }
        break;
        
      case 'decimal':
        if (!/^-?\d*\.?\d+$/.test(value)) {
          return { isValid: false, error: `Sample value "${value}" is not a valid decimal number` };
        }
        break;
        
      case 'boolean':
        const boolValues = ['true', 'false', 'yes', 'no', '1', '0', 't', 'f', 'y', 'n'];
        if (!boolValues.includes(value.toLowerCase())) {
          return { isValid: false, error: `Sample value "${value}" is not a valid boolean (use true/false, yes/no, 1/0)` };
        }
        break;
        
      case 'date':
        if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
          return { isValid: false, error: `Sample value "${value}" is not a valid date (use YYYY-MM-DD format)` };
        }
        break;
        
      case 'datetime':
        if (!/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(value)) {
          return { isValid: false, error: `Sample value "${value}" is not a valid datetime (use YYYY-MM-DD HH:MM:SS format)` };
        }
        break;
        
      case 'uuid':
        const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
        if (!uuidRegex.test(value)) {
          return { isValid: false, error: `Sample value "${value}" is not a valid UUID format` };
        }
        break;
        
      case 'string':
      case 'text':
      case 'Enum':
      case 'Object':
      case 'Array':
      case 'MultiValue':
      case 'file':
      case 'image':
      case 'binary':
      case 'location':
      case 'json':
      case 'xml':
      case 'reference':
        // These types accept any string value
        return { isValid: true };
        
      default:
        return { isValid: true };
    }
    
    return { isValid: true };
  }
}