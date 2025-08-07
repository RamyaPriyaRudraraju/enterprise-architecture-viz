# Field-Based Format Implementation

## Overview

This document describes the implementation of the new field-based Excel format parsing functionality in the Enterprise Architecture Visualization tool.

## New Format Structure

The field-based format uses a different approach where each row represents an attribute of an entity, rather than a complete entity. The format includes the following columns:

1. **Level** - Numeric levels (1, 2, 3, etc.) or text values (Strategic, Tactical, etc.)
2. **Layer** - Layer names (Strategic, Tactical, Operational, Support)
3. **Entity** - Entity names
4. **Attributes** - Field names/definitions
5. **PK or FK** - Explicitly indicates if attribute is Primary Key or Foreign Key
6. **Sample Values** - Sample data for the attribute
7. **FK Integration** - Relationship definitions

## Key Features Implemented

### 1. Format Auto-Detection
- Automatically detects field-based vs row-based format
- Uses presence of "PK or FK" column to determine format
- Maintains backward compatibility with existing row-based format

### 2. Enhanced Column Mapping
- New `FIELD_BASED_COLUMN_MAPPING` for field-based format
- Improved column detection with case-insensitive matching
- Support for column name variations and common patterns

### 3. Entity Reconstruction
- Groups rows by entity name to reconstruct complete entities
- Handles multiple attributes per entity
- Duplicate attribute detection and warning

### 4. Attribute Parsing
- Parses PK/FK information from dedicated column
- Stores sample values as raw strings
- Creates proper Attribute objects with type information

### 5. Relationship Extraction
- Entity-to-entity relationship mapping (no specific field mapping)
- Supports multiple target entities separated by commas
- Ignores invalid FK integration syntax gracefully

### 6. Progress Reporting
- Real-time UI progress updates
- Toast notifications for success/error/warning messages
- Batch processing with 1000 entities per batch

### 7. Error Handling
- User-friendly error messages via toast notifications
- Graceful handling of invalid data
- Detailed logging for debugging

## Implementation Details

### Format Detection
```typescript
const detectFormat = (headers: string[]): 'field-based' | 'row-based' => {
  const hasPkOrFkColumn = headers.some(h => 
    h.toLowerCase().includes('pk or fk')
  );
  const hasAttributesColumn = headers.some(h => 
    h.toLowerCase().includes('attributes')
  );
  
  return hasPkOrFkColumn && hasAttributesColumn ? 'field-based' : 'row-based';
};
```

### Column Mapping
```typescript
const FIELD_BASED_COLUMN_MAPPING: Record<string, string[]> = {
  level: ['level'],
  layer: ['layer'],
  entity: ['entity'],
  attributes: ['attributes', 'attribute'],
  pkOrFk: ['pk or fk', 'pk/fk', 'key type'],
  sampleValues: ['sample values', 'sample', 'values'],
  fkIntegration: ['fk integration', 'fk', 'integration']
};
```

### Entity Reconstruction
```typescript
const reconstructEntityFromFieldBased = (
  entityName: string, 
  attributeRows: Array<any>
): EntityNode | null => {
  // Groups multiple attribute rows into a single entity
  // Handles PK/FK parsing, relationships, and metadata
};
```

### FK Integration Parsing
```typescript
const parseFKIntegrationFieldBased = (
  attributeRows: Array<any>, 
  sourceEntity: string
): Relationship[] => {
  // Extracts entity-to-entity relationships
  // Supports multiple targets separated by commas
  // No specific field mapping required
};
```

## Usage Examples

### Field-Based Format Example
```csv
Level,Layer,Entity,Attributes,PK or FK,Sample Values,FK Integration
1,Strategic,Enterprise Vision,id,PK,1,
1,Strategic,Enterprise Vision,name,,"Enterprise Vision",
1,Strategic,Enterprise Vision,description,,"Global Enterprise Vision",
2,Strategic,Enterprise Mission,id,PK,1,
2,Strategic,Enterprise Mission,vision_id,FK,1,vision_id -> Enterprise Vision.id
```

### Expected Output
- **Entity**: Enterprise Vision
  - **Attributes**: id (PK), name, description
  - **Level**: Strategic
  - **Layer**: Strategic

- **Entity**: Enterprise Mission
  - **Attributes**: id (PK), vision_id (FK)
  - **Relationships**: vision_id -> Enterprise Vision.id
  - **Level**: Strategic
  - **Layer**: Strategic

## Backward Compatibility

The implementation maintains full backward compatibility with the existing row-based format:

- **Auto-detection**: Automatically detects format based on column structure
- **Fallback**: Uses existing parsing logic for row-based format
- **No breaking changes**: Existing functionality remains unchanged

## Performance Optimizations

### Batch Processing
- Processes entities in batches of 1000
- Progress reporting for large files
- Memory-efficient processing

### Error Handling
- Graceful handling of invalid data
- User-friendly error messages
- Detailed logging for debugging

## Testing

Comprehensive test suite covering:
- Format detection
- Column mapping
- Attribute parsing
- FK integration parsing
- Entity reconstruction
- Error handling

## Future Enhancements

1. **Enhanced Sample Value Parsing**: Structured parsing of sample values
2. **Advanced Relationship Mapping**: Support for complex relationship patterns
3. **Validation Rules**: Custom validation for specific business rules
4. **Performance Monitoring**: Real-time performance metrics
5. **Export Functionality**: Export parsed data in various formats

## Migration Guide

### For Existing Users
- No changes required for existing row-based format files
- New field-based format is automatically detected
- All existing functionality remains unchanged

### For New Users
- Use the field-based format for better attribute organization
- Follow the column structure defined above
- Ensure proper PK/FK designation in the "PK or FK" column

## Troubleshooting

### Common Issues
1. **Format Not Detected**: Ensure "PK or FK" column is present
2. **Missing Attributes**: Check for empty attribute names
3. **Invalid Relationships**: Verify FK integration syntax
4. **Performance Issues**: Consider reducing batch size for large files

### Debug Information
- Console logging for detailed debugging
- Progress reporting for monitoring
- Error messages with context information 