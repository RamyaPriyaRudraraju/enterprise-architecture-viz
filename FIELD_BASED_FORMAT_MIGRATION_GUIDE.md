# Field-Based Format Migration Guide

## 🎯 Overview

This guide helps you migrate from the legacy row-based format to the new field-based format while maintaining full compatibility with existing ERD visualizations and dashboard functionality.

## 📊 Format Comparison

### **Legacy Row-Based Format**
```
EntityID,EntityName,EntityType,Layer,Domain,Description,Owner,Technology
ENT001,Customer Management,Application,OPERATIONAL,BUSINESS,CRM system,John Smith,Salesforce
ENT002,User Database,Database,OPERATIONAL,DATA,User data store,Jane Doe,PostgreSQL
```

### **New Field-Based Format**
```
Level,Layer,Entity,Attributes,PK or FK,Sample Values,FK Integration
1,Strategic,Enterprise Vision,id,PK,1,
1,Strategic,Enterprise Vision,name,,"Enterprise Vision",
1,Strategic,Enterprise Vision,description,,"Global Enterprise Vision",
2,Operational,Customer Management,id,PK,1,
2,Operational,Customer Management,customer_id,FK,CUST001,Customer Database
```

## ✅ Benefits of Field-Based Format

1. **🎯 Simpler Structure**: Only 7 columns to understand
2. **🔗 Better Relationships**: Dedicated FK Integration column
3. **📝 Rich Attributes**: Multiple attributes per entity
4. **🔑 Clear Keys**: Explicit PK/FK indicators
5. **📊 Sample Data**: Built-in data examples

## 🛠️ Migration Steps

### **Step 1: Download New Template**
- Use the new field-based template: `field-based-enterprise-architecture-template.xlsx`
- Or download the sample CSV: `field_based_enterprise_architecture_sample.csv`

### **Step 2: Convert Your Data**

#### **For Each Entity:**
1. **Identify the entity name** (e.g., "Customer Management")
2. **List all attributes** (e.g., id, name, email, phone)
3. **Mark primary keys** with "PK" in PK or FK column
4. **Mark foreign keys** with "FK" in PK or FK column
5. **Add sample values** for each attribute
6. **Specify relationships** in FK Integration column

#### **Example Conversion:**

**Before (Legacy):**
```
EntityID,EntityName,EntityType,Layer,Domain,Description
ENT001,Customer Management,Application,OPERATIONAL,BUSINESS,CRM system
```

**After (Field-Based):**
```
Level,Layer,Entity,Attributes,PK or FK,Sample Values,FK Integration
1,Operational,Customer Management,id,PK,1,
1,Operational,Customer Management,name,,"Customer Management",
1,Operational,Customer Management,description,,"CRM system",
1,Operational,Customer Management,customer_id,FK,CUST001,Customer Database
```

### **Step 3: Upload and Verify**
1. **Upload your converted file**
2. **Verify entities appear correctly** in the ERD visualization
3. **Check relationships** are properly mapped
4. **Test dashboard functionality** remains intact

## 🔄 Backward Compatibility

### **✅ What Still Works:**
- **ERD Visualization**: All existing functionality preserved
- **Dashboard**: No changes to dashboard features
- **Layout System**: Automatic layout calculation
- **Search & Filter**: All search capabilities maintained
- **Export Features**: All export options available

### **🔄 Auto-Detection:**
- **Legacy files**: Still supported and auto-detected
- **New format**: Automatically detected and parsed
- **Mixed formats**: Handled gracefully with warnings

## 📋 Column Reference

| Column | Required | Purpose | Example |
|--------|----------|---------|---------|
| **Level** | Yes | Architecture level | 1, 2, 3 or Strategic, Tactical |
| **Layer** | Yes | Layer classification | Strategic, Tactical, Operational |
| **Entity** | Yes | Entity name | Customer Management |
| **Attributes** | Yes | Field name | id, name, email |
| **PK or FK** | No | Key type | PK, FK, or empty |
| **Sample Values** | No | Example data | "John Doe", "john@email.com" |
| **FK Integration** | No | Target entity | Customer Database |

## 🎯 Best Practices

### **1. Entity Organization**
- **Group related attributes** under the same entity
- **Use consistent naming** for entities
- **Include all important fields** as attributes

### **2. Key Management**
- **Mark primary keys** with "PK"
- **Mark foreign keys** with "FK"
- **Specify target entities** in FK Integration

### **3. Data Quality**
- **Provide meaningful sample values**
- **Use consistent data types**
- **Include descriptive names**

### **4. Relationships**
- **Be specific** in FK Integration column
- **Use exact entity names** for targets
- **Test relationships** after upload

## 🚨 Troubleshooting

### **Common Issues:**

1. **"Invalid format detected"**
   - Check column headers match exactly
   - Ensure required columns are present
   - Verify no extra spaces in headers

2. **"Entities not appearing"**
   - Check entity names are consistent
   - Verify attributes are properly grouped
   - Ensure no empty rows

3. **"Relationships not working"**
   - Check FK Integration column spelling
   - Verify target entity names exist
   - Test with sample data first

### **Getting Help:**
- **Download sample file** to see correct format
- **Check upload guidelines** for detailed instructions
- **Use auto-detection** to verify format recognition

## 🎯 Migration Checklist

- [ ] **Download new template**
- [ ] **Convert entity data** to field-based format
- [ ] **Add all attributes** for each entity
- [ ] **Mark primary keys** with "PK"
- [ ] **Mark foreign keys** with "FK"
- [ ] **Specify relationships** in FK Integration
- [ ] **Add sample values** for important fields
- [ ] **Test upload** with small file first
- [ ] **Verify visualization** works correctly
- [ ] **Check dashboard** functionality
- [ ] **Validate relationships** are mapped correctly

## 🎉 Success Indicators

After successful migration, you should see:
- ✅ **Entities appear** in ERD visualization
- ✅ **Attributes expand** when clicking entities
- ✅ **Relationships show** as connecting lines
- ✅ **Dashboard metrics** update correctly
- ✅ **Search functionality** works as expected
- ✅ **Export features** produce correct output

## 📞 Support

If you encounter issues during migration:
1. **Check the troubleshooting section** above
2. **Download and examine** the sample template
3. **Start with a small test file** to verify format
4. **Contact support** if problems persist

---

**Note**: This migration preserves all existing ERD functionality while providing a cleaner, more structured data format for better relationship mapping and attribute management. 