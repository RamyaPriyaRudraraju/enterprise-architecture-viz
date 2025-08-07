# Excel Templates & Sample Data

This section provides comprehensive Excel templates and sample data for the Enterprise Architecture Visualization platform. These templates ensure consistent data structure and help users get started quickly.

## 📋 Table of Contents

1. [Template Overview](#template-overview)
2. [Data Format Specifications](#data-format-specifications)
3. [Sample Templates](#sample-templates)
4. [Test Data Sets](#test-data-sets)
5. [Import/Export Procedures](#importexport-procedures)
6. [Data Validation Rules](#data-validation-rules)
7. [Best Practices](#best-practices)

## 📊 Template Overview

### Available Templates

| Template | Description | Use Case | File Size |
|----------|-------------|----------|-----------|
| **Basic Template** | Minimal required fields | Quick start, simple architectures | ~50KB |
| **Standard Template** | Full feature set | Production use, comprehensive data | ~150KB |
| **Advanced Template** | Extended fields + metadata | Enterprise use, detailed analysis | ~300KB |
| **Test Template** | Sample data included | Learning, testing features | ~200KB |

### Template Features

**Basic Template:**
- ✅ Required fields only
- ✅ Simple structure
- ✅ Quick import
- ✅ Basic validation

**Standard Template:**
- ✅ All standard fields
- ✅ Data validation
- ✅ Dropdown lists
- ✅ Conditional formatting
- ✅ Sample data

**Advanced Template:**
- ✅ Extended metadata
- ✅ Custom fields
- ✅ Advanced validation
- ✅ Multiple sheets
- ✅ Formulas and calculations

## 📝 Data Format Specifications

### Required Fields

| Field | Type | Required | Description | Example |
|-------|------|----------|-------------|---------|
| **Entity ID** | Text | Yes | Unique identifier | EA001, SYS001, APP001 |
| **Entity Name** | Text | Yes | Display name | Customer Portal, HR System |
| **Layer** | Dropdown | Yes | Architecture layer | Strategic, Tactical, Operational, Support |
| **Domain** | Dropdown | Yes | Business domain | Customer Management, Finance, HR |

### Optional Fields

| Field | Type | Required | Description | Example |
|-------|------|----------|-------------|---------|
| **Description** | Text | No | Detailed description | Web application for customer self-service |
| **Parent ID** | Text | No | Hierarchical relationship | EA002, SYS001 |
| **Dependencies** | Text | No | Comma-separated IDs | EA003,EA004,EA005 |
| **Status** | Dropdown | No | Entity status | Active, Deprecated, Planned |
| **Owner** | Text | No | Responsible person/team | IT Team, Business Unit |
| **Technology** | Text | No | Technology stack | React, Node.js, PostgreSQL |
| **Cost** | Number | No | Annual cost | 50000, 100000 |
| **Risk Level** | Dropdown | No | Risk assessment | Low, Medium, High, Critical |
| **Last Updated** | Date | No | Last modification date | 2024-01-15 |
| **Tags** | Text | No | Comma-separated tags | Legacy, Cloud, Critical |

### Field Specifications

#### Entity ID
- **Format**: Alphanumeric, no spaces
- **Length**: 3-20 characters
- **Pattern**: Letters, numbers, hyphens, underscores
- **Examples**: `EA001`, `SYS-CRM-001`, `APP_HR_001`

#### Entity Name
- **Format**: Text with spaces allowed
- **Length**: 1-100 characters
- **Examples**: `Customer Portal`, `HR Management System`

#### Layer Classification
- **Strategic**: Business capabilities and goals
- **Tactical**: Business processes and services
- **Operational**: Applications and systems
- **Support**: Infrastructure and utilities

#### Domain Classification
- **Customer Management**: Customer-facing systems
- **Finance**: Financial systems and processes
- **HR**: Human resources systems
- **IT**: Information technology systems
- **Operations**: Operational systems
- **Sales**: Sales and marketing systems
- **Security**: Security and compliance systems

## 📄 Sample Templates

### Basic Template Structure

```excel
| Entity ID | Entity Name | Layer | Domain | Description | Parent ID | Dependencies | Status | Owner |
|-----------|-------------|-------|--------|-------------|-----------|--------------|--------|-------|
| EA001 | Customer Portal | Strategic | Customer Management | Web application for customer self-service | | | Active | IT Team |
| EA002 | CRM System | Tactical | Customer Management | Customer relationship management system | EA001 | EA001 | Active | Sales Team |
| EA003 | Database | Support | IT | Customer data storage | EA002 | | Active | IT Team |
```

### Standard Template Features

**Data Validation:**
- Dropdown lists for Layer, Domain, Status, Risk Level
- Date validation for Last Updated
- Number validation for Cost field
- Text length validation for all text fields

**Conditional Formatting:**
- Color coding by Layer (Strategic=Blue, Tactical=Green, etc.)
- Risk level indicators (Low=Green, High=Red)
- Status indicators (Active=Green, Deprecated=Red)

**Formulas:**
- Auto-calculate total cost by domain
- Count entities by layer
- Calculate dependency density
- Generate health score indicators

### Advanced Template Features

**Multiple Sheets:**
1. **Entities**: Main entity data
2. **Relationships**: Detailed relationship mapping
3. **Metadata**: Extended metadata fields
4. **Calculations**: Derived metrics and KPIs
5. **Validation**: Data validation rules and results

**Extended Fields:**
- **Business Value**: High/Medium/Low
- **Technical Debt**: 0-100 scale
- **Performance Metrics**: Response time, throughput
- **Security Classification**: Public/Internal/Confidential
- **Compliance Requirements**: SOX, GDPR, HIPAA
- **Integration Points**: APIs, interfaces, protocols

## 🧪 Test Data Sets

### Small Dataset (25 entities)

**Purpose**: Quick testing, learning, demonstrations
**File**: `test-data-small.xlsx`
**Size**: ~50KB

**Characteristics:**
- 25 entities across all layers
- 3 business domains
- Simple relationships
- Basic metadata

**Use Cases:**
- Learning the application
- Quick demonstrations
- Testing basic features
- Performance testing

### Medium Dataset (100 entities)

**Purpose**: Standard testing, realistic scenarios
**File**: `test-data-medium.xlsx`
**Size**: ~200KB

**Characteristics:**
- 100 entities with realistic distribution
- 5 business domains
- Complex relationships
- Full metadata

**Use Cases:**
- Feature testing
- Performance evaluation
- User training
- Realistic demonstrations

### Large Dataset (500 entities)

**Purpose**: Enterprise testing, performance validation
**File**: `test-data-large.xlsx`
**Size**: ~1MB

**Characteristics:**
- 500 entities with enterprise complexity
- All business domains
- Complex dependency networks
- Extended metadata

**Use Cases:**
- Performance testing
- Enterprise demonstrations
- Stress testing
- Scalability validation

### Sample Data Structure

```excel
| Entity ID | Entity Name | Layer | Domain | Description | Parent ID | Dependencies | Status | Owner | Technology | Cost | Risk Level |
|-----------|-------------|-------|--------|-------------|-----------|--------------|--------|-------|------------|------|------------|
| EA001 | Customer Portal | Strategic | Customer Management | Web application for customer self-service | | | Active | IT Team | React, Node.js | 75000 | Medium |
| EA002 | CRM System | Tactical | Customer Management | Customer relationship management system | EA001 | EA001 | Active | Sales Team | Salesforce | 120000 | Low |
| EA003 | Customer Database | Support | IT | Customer data storage | EA002 | EA002 | Active | IT Team | PostgreSQL | 25000 | High |
| EA004 | Payment Gateway | Tactical | Finance | Payment processing system | | EA001,EA002 | Active | Finance Team | Stripe | 50000 | High |
| EA005 | HR System | Tactical | HR | Human resources management | | | Active | HR Team | Workday | 150000 | Medium |
```

## 📤 Import/Export Procedures

### Import Process

#### Step 1: Prepare Your Data
1. **Download Template**: Use the appropriate template for your needs
2. **Populate Data**: Fill in your enterprise architecture data
3. **Validate Data**: Check for errors and inconsistencies
4. **Save File**: Save as .xlsx format

#### Step 2: Upload to Application
1. **Access Upload**: Click "Upload Excel File" button
2. **Select File**: Choose your prepared Excel file
3. **Column Mapping**: Review and adjust column mappings
4. **Data Preview**: Check the data preview for accuracy
5. **Confirm Import**: Click "Import" to proceed

#### Step 3: Validation and Processing
1. **Data Validation**: System validates data integrity
2. **Error Reporting**: Review any validation errors
3. **Data Processing**: System processes relationships and hierarchies
4. **Import Completion**: Data is imported and ready for use

### Export Process

#### Step 1: Prepare Export
1. **Select Data**: Choose entities to export
2. **Set Format**: Select export format (Excel, CSV, JSON)
3. **Include Options**: Choose what to include (metadata, relationships, etc.)

#### Step 2: Generate Export
1. **Click Export**: Click "Export" button
2. **Processing**: System generates export file
3. **Download**: Download the generated file

#### Step 3: Use Exported Data
1. **Review Data**: Check exported data for accuracy
2. **Edit if Needed**: Make any necessary modifications
3. **Re-import**: Upload modified data back to system

### Data Migration

#### From Legacy Systems
1. **Extract Data**: Export data from legacy system
2. **Transform Data**: Convert to required format
3. **Validate Data**: Check data quality and completeness
4. **Import Data**: Import into new system
5. **Verify Results**: Confirm successful migration

#### Between Environments
1. **Export from Source**: Export data from source environment
2. **Transfer File**: Move file to target environment
3. **Import to Target**: Import data into target environment
4. **Verify Import**: Confirm successful import

## ✅ Data Validation Rules

### Required Field Validation

#### Entity ID
- **Required**: Yes
- **Format**: Alphanumeric, no spaces
- **Length**: 3-20 characters
- **Uniqueness**: Must be unique across all entities
- **Pattern**: `^[A-Za-z0-9_-]+$`

#### Entity Name
- **Required**: Yes
- **Format**: Text with spaces allowed
- **Length**: 1-100 characters
- **Content**: Must not be empty or whitespace only

#### Layer
- **Required**: Yes
- **Values**: Strategic, Tactical, Operational, Support
- **Case**: Case-sensitive, exact match required

#### Domain
- **Required**: Yes
- **Values**: Customer Management, Finance, HR, IT, Operations, Sales, Security
- **Case**: Case-sensitive, exact match required

### Optional Field Validation

#### Description
- **Required**: No
- **Length**: 0-500 characters
- **Content**: Plain text, no HTML

#### Parent ID
- **Required**: No
- **Format**: Must reference existing Entity ID
- **Validation**: Parent entity must exist in dataset

#### Dependencies
- **Required**: No
- **Format**: Comma-separated Entity IDs
- **Validation**: All referenced entities must exist

#### Status
- **Required**: No
- **Values**: Active, Deprecated, Planned, Retired
- **Default**: Active

#### Cost
- **Required**: No
- **Format**: Numeric, positive values only
- **Range**: 0-999999999
- **Units**: Annual cost in currency units

#### Risk Level
- **Required**: No
- **Values**: Low, Medium, High, Critical
- **Default**: Medium

### Cross-Field Validation

#### Relationship Validation
- **Self-Reference**: Entity cannot reference itself as parent
- **Circular Reference**: No circular parent-child relationships
- **Dependency Validation**: Dependencies must exist in dataset

#### Business Logic Validation
- **Layer Consistency**: Strategic entities should not depend on Support entities
- **Domain Consistency**: Related entities should be in same or related domains
- **Cost Validation**: Total cost should be reasonable for entity type

## 📋 Best Practices

### Data Preparation

#### Naming Conventions
- **Entity IDs**: Use consistent prefix (EA for Enterprise Architecture, SYS for Systems, APP for Applications)
- **Entity Names**: Use descriptive, business-friendly names
- **Descriptions**: Write clear, concise descriptions
- **Tags**: Use consistent tag naming

#### Data Organization
- **Group Related Entities**: Keep related entities together
- **Use Consistent Formatting**: Apply consistent formatting across all data
- **Document Assumptions**: Include notes about data assumptions
- **Version Control**: Keep track of data versions

#### Quality Assurance
- **Review Data**: Have multiple people review the data
- **Test Relationships**: Verify all relationships are correct
- **Check Completeness**: Ensure all required fields are filled
- **Validate Business Logic**: Check that data makes business sense

### Template Usage

#### Choosing the Right Template
- **Basic Template**: For simple architectures or quick testing
- **Standard Template**: For most production use cases
- **Advanced Template**: For complex enterprise architectures

#### Customizing Templates
- **Add Custom Fields**: Add fields specific to your organization
- **Modify Validation**: Adjust validation rules for your needs
- **Update Dropdowns**: Add organization-specific values
- **Create Macros**: Add automation for repetitive tasks

#### Template Maintenance
- **Regular Updates**: Keep templates up to date
- **Version Control**: Track template changes
- **User Feedback**: Incorporate user feedback into templates
- **Documentation**: Keep template documentation current

### Import/Export Best Practices

#### Import Best Practices
- **Test with Small Dataset**: Test import process with small dataset first
- **Validate Before Import**: Check data quality before importing
- **Backup Existing Data**: Backup existing data before major imports
- **Review Import Results**: Always review import results

#### Export Best Practices
- **Select Appropriate Format**: Choose format based on intended use
- **Include Metadata**: Include relevant metadata in exports
- **Document Exports**: Keep track of what was exported and when
- **Secure Exports**: Handle exported data securely

### Data Maintenance

#### Regular Maintenance
- **Monthly Reviews**: Review data monthly for accuracy
- **Quarterly Updates**: Update data quarterly with changes
- **Annual Cleanup**: Annual cleanup of outdated data
- **Continuous Monitoring**: Monitor data quality continuously

#### Change Management
- **Document Changes**: Document all data changes
- **Version Control**: Use version control for data changes
- **Approval Process**: Require approval for major changes
- **Rollback Plan**: Have rollback plan for data changes

---

## 📥 Download Templates

### Template Files

- **[Basic Template](templates/basic-template.xlsx)** - Minimal required fields
- **[Standard Template](templates/standard-template.xlsx)** - Full feature set
- **[Advanced Template](templates/advanced-template.xlsx)** - Extended fields
- **[Test Template](templates/test-template.xlsx)** - Sample data included

### Sample Data Files

- **[Small Dataset](templates/test-data-small.xlsx)** - 25 entities
- **[Medium Dataset](templates/test-data-medium.xlsx)** - 100 entities
- **[Large Dataset](templates/test-data-large.xlsx)** - 500 entities

### Documentation Files

- **[Data Format Guide](data-format.md)** - Detailed field specifications
- **[Import/Export Guide](import-export.md)** - Step-by-step procedures
- **[Validation Rules](validation-rules.md)** - Complete validation specifications

---

**Next Steps:**
- Download the appropriate template for your needs
- Review the [Data Format Guide](data-format.md) for detailed specifications
- Check the [Import/Export Guide](import-export.md) for procedures
- Explore [Test Data Sets](test-data.md) for sample data 