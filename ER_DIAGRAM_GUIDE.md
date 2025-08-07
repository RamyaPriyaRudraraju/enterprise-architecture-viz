# ER Diagram Visualization Guide

## Overview

The Enterprise Architecture Visualization application now supports ER (Entity-Relationship) diagram visualization using a simplified input format. Upload Excel data with the specified columns and view entities as database-style boxes with proper relationships, primary keys, and foreign keys.

## Input Format

### Required Columns:
1. **Level**: Hierarchical level (1, 2, 3, etc.)
2. **Layer**: Strategic, Tactical, Operational, Support
3. **Entity**: Entity name (e.g., "Enterprise Vision", "Customer Data")
4. **Attributes**: Comma-separated list of fields with PK/FK indicators
5. **Sample Values**: Comma-separated key-value pairs for sample data
6. **FK Integration**: Foreign key relationships (optional)

### Attribute Format:
- **Primary Key**: `field_name (PK)`
- **Foreign Key**: `field_name (FK -> target_table)`
- **Regular Field**: `field_name`
- **Data Types**: Automatically inferred from field names

### Sample Values Format:
- **Key-Value Pairs**: `field_name: value, field_name: value`
- **Examples**: `id: 1, name: 'Sample', description: 'Test'`

### FK Integration Format:
- **Relationship**: `source_field -> target_table.target_field`
- **Multiple**: `field1 -> table1.id, field2 -> table2.id`

## Sample Input Data

```csv
Level,Layer,Entity,Attributes,Sample Values,FK Integration
1,Strategic,Enterprise Vision,id (PK), name, description, vision_statement, time_horizon, board_approval_date, ceo_owner,id: 1, name: 'Enterprise Vision', description: 'Global Enterprise Vision', vision_statement: 'Transform the world through innovation', time_horizon: '10 Years', board_approval_date: '2025-01-01', ceo_owner: 'Chief Executive',
2,Strategic,Enterprise Mission,id (PK), vision_id (FK), mission_statement, target_market, unique_value_prop,id: 1, vision_id: 1, mission_statement: 'Transform Enterprise Operations', target_market: 'Global Fortune 500', unique_value_prop: 'End-to-end AI Solutions',vision_id -> Enterprise Vision.id
3,Strategic,Stakeholder Value,id (PK), mission_id (FK), value_proposition, primary_stakeholder, value_metrics,id: 1, mission_id: 1, value_proposition: 'Sustainable Growth and Value Creation', primary_stakeholder: 'Shareholders', value_metrics: 'ROI, Market Cap',mission_id -> Enterprise Mission.id
```

## Features

### 🎯 **ER Diagram Visualization**
- **Entity Boxes**: Each entity displayed as a database table-style box
- **Primary Keys**: Marked with 🔑 icon and highlighted in yellow
- **Foreign Keys**: Marked with 🔗 icon and highlighted in blue
- **Relationship Lines**: Arrows showing FK relationships between entities
- **Field Types**: Automatically inferred data types (VARCHAR, INT, TEXT, etc.)

### 🎨 **Visual Enhancements**
- **Layer-based Coloring**: Different colors for Strategic, Tactical, Operational, Support layers
- **Domain Filtering**: Automatic domain detection based on entity names
- **Zoom & Pan**: Interactive navigation controls
- **Legend**: Clear visual indicators for PK/FK relationships

### 📊 **Data Support**
- **Excel Import**: Upload Excel files with the specified 6-column format
- **Relationship Mapping**: Automatic detection from FK Integration column
- **Sample Data Display**: Show sample values in entity boxes

## How to Use

### 1. **Prepare Your Data**
Create an Excel file with these 6 columns:
- **Level**: Numeric hierarchy level
- **Layer**: Strategic, Tactical, Operational, or Support
- **Entity**: Entity name
- **Attributes**: Comma-separated field list with PK/FK indicators
- **Sample Values**: Comma-separated key-value pairs
- **FK Integration**: Foreign key relationships (optional)

### 2. **Upload and View**
- Click "Upload File" button
- Select your Excel file
- Switch to "ER Diagram" view
- See your entities as database boxes with relationships

### 3. **Filter and Navigate**
- **Layer Filter**: Select specific layers
- **Domain Filter**: Filter by automatically detected domains
- **Zoom Controls**: Use zoom in/out buttons
- **Pan**: Click and drag to move around

## Attribute Examples

### Primary Key:
```
id (PK)
```

### Foreign Key:
```
parent_id (FK -> parent_table)
user_id (FK -> users.id)
```

### Regular Fields:
```
name, description, status, created_date
```

### Complete Example:
```
id (PK), name, description, parent_id (FK -> parent_table), status, created_date
```

## Sample Values Examples

### Simple:
```
id: 1, name: 'Sample Entity', status: 'Active'
```

### Complex:
```
id: 1, name: 'Enterprise Vision', description: 'Global Vision Statement', vision_statement: 'Transform the world', time_horizon: '10 Years', ceo_owner: 'Chief Executive'
```

## FK Integration Examples

### Single Relationship:
```
parent_id -> parent_table.id
```

### Multiple Relationships:
```
vision_id -> Enterprise Vision.id, mission_id -> Enterprise Mission.id
```

### Complex Relationships:
```
user_id -> users.id, department_id -> departments.id, manager_id -> employees.id
```

## Visual Elements

### Entity Boxes
- **Header**: Entity name with database icon
- **Layer Badge**: Color-coded layer indicator
- **Fields**: List of entity fields with data types
- **PK/FK Indicators**: Visual icons for key types
- **Sample Values**: Displayed in field list

### Relationship Lines
- **Arrow Direction**: Points from child to parent entity
- **Line Color**: Blue for foreign key relationships
- **Labels**: "FK" label on relationship lines

### Legend
- **Primary Key**: Yellow key icon
- **Foreign Key**: Blue link icon
- **Layer Colors**: Purple (Strategic), Blue (Tactical), Green (Operational), Yellow (Support)

## Technical Details

### Field Extraction
The application automatically:
- **Parses Attributes**: Splits comma-separated field lists
- **Detects PK/FK**: Identifies primary and foreign keys
- **Infers Data Types**: Based on field names and patterns
- **Maps Relationships**: From FK Integration column

### Relationship Detection
- **FK Integration**: Parses the FK Integration column
- **Automatic Mapping**: Creates relationship lines
- **Visual Layout**: Automatic positioning with manual override support

### Data Type Inference
- **ID Fields**: `id`, `user_id` → INT
- **Date Fields**: `created_date`, `updated_at` → DATETIME
- **Text Fields**: `description`, `notes` → TEXT
- **Numeric Fields**: `amount`, `price`, `cost` → DECIMAL
- **Boolean Fields**: `is_active`, `has_permission` → BOOLEAN
- **Default**: All other fields → VARCHAR

## Troubleshooting

### Common Issues
1. **Missing Relationships**: Ensure FK Integration column is properly formatted
2. **Field Display**: Check that Attributes column is comma-separated
3. **Data Types**: Verify field names follow naming conventions
4. **Sample Values**: Ensure key-value pairs are properly formatted

### Data Validation
- Required fields: Level, Layer, Entity, Attributes
- Valid layers: Strategic, Tactical, Operational, Support
- Attribute format: `field_name (PK)`, `field_name (FK -> target)`, `field_name`
- Sample values format: `field: value, field: value`
- FK integration format: `field -> table.field`

## Future Enhancements

- **Custom Data Types**: User-defined data type mapping
- **Advanced Relationships**: Support for many-to-many relationships
- **Export Options**: Save ER diagrams as images or PDFs
- **Validation Rules**: Enhanced data validation and error reporting
- **Template Library**: Pre-built templates for common entity types 