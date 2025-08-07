const XLSX = require('xlsx');
const fs = require('fs');
const path = require('path');

// Function to analyze Excel file
function analyzeExcelFile(filePath) {
  try {
    console.log(`📊 Analyzing Excel file: ${filePath}`);
    
    // Read the Excel file
    const workbook = XLSX.readFile(filePath);
    console.log(`📋 Available sheets: ${workbook.SheetNames.join(', ')}`);
    
    const analysis = {
      fileName: path.basename(filePath),
      sheets: [],
      totalEntities: 0,
      totalAttributes: 0,
      entitiesBySheet: {},
      attributesByEntity: {}
    };
    
    // Analyze each sheet
    workbook.SheetNames.forEach(sheetName => {
      console.log(`\n📄 Analyzing sheet: ${sheetName}`);
      
      const worksheet = workbook.Sheets[sheetName];
      const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
      
      if (jsonData.length === 0) {
        console.log(`  ⚠️  Sheet "${sheetName}" is empty`);
        return;
      }
      
      const headers = jsonData[0] || [];
      const dataRows = jsonData.slice(1);
      
      console.log(`  📊 Headers: ${headers.join(', ')}`);
      console.log(`  📊 Total rows: ${dataRows.length}`);
      
      // Find entity and attribute columns
      const entityColumnIndex = headers.findIndex(header => 
        header && header.toString().toLowerCase().includes('entity')
      );
      const attributeColumnIndex = headers.findIndex(header => 
        header && header.toString().toLowerCase().includes('attribute')
      );
      const levelColumnIndex = headers.findIndex(header => 
        header && header.toString().toLowerCase().includes('level')
      );
      
      console.log(`  🔍 Entity column index: ${entityColumnIndex}`);
      console.log(`  🔍 Attribute column index: ${attributeColumnIndex}`);
      console.log(`  🔍 Level column index: ${levelColumnIndex}`);
      
      // Group rows by entity
      const entityGroups = new Map();
      
      dataRows.forEach((row, rowIndex) => {
        let entityName = 'Unknown Entity';
        
        // Try to get entity name from entity column
        if (entityColumnIndex >= 0 && row[entityColumnIndex]) {
          entityName = String(row[entityColumnIndex]).trim();
        }
        
        // Fallback: try to get entity name from first non-empty cell
        if (!entityName || entityName === 'Unknown Entity') {
          for (let i = 0; i < row.length; i++) {
            const cellValue = String(row[i] || '').trim();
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
        if (!entityName || entityName === 'Unknown Entity') {
          const levelValue = levelColumnIndex >= 0 ? String(row[levelColumnIndex] || '') : '';
          entityName = `${levelValue || 'Entity'}_${rowIndex + 1}`;
        }
        
        if (!entityGroups.has(entityName)) {
          entityGroups.set(entityName, []);
        }
        
        entityGroups.get(entityName).push({
          rowData: row,
          rowNumber: rowIndex + 1,
          headers: headers
        });
      });
      
      // Count entities and attributes
      const sheetAnalysis = {
        sheetName: sheetName,
        totalRows: dataRows.length,
        entities: entityGroups.size,
        attributes: 0,
        entityDetails: []
      };
      
      entityGroups.forEach((rows, entityName) => {
        const attributeCount = rows.length; // Each row represents an attribute
        sheetAnalysis.attributes += attributeCount;
        
        sheetAnalysis.entityDetails.push({
          entityName: entityName,
          attributeCount: attributeCount,
          rows: rows.length
        });
        
        console.log(`    📋 Entity: "${entityName}" - ${attributeCount} attributes`);
      });
      
      analysis.sheets.push(sheetAnalysis);
      analysis.totalEntities += sheetAnalysis.entities;
      analysis.totalAttributes += sheetAnalysis.attributes;
      analysis.entitiesBySheet[sheetName] = sheetAnalysis.entities;
      analysis.attributesByEntity[sheetName] = sheetAnalysis.attributes;
    });
    
    return analysis;
    
  } catch (error) {
    console.error(`❌ Error analyzing Excel file: ${error.message}`);
    return null;
  }
}

// Main execution
if (require.main === module) {
  // Try to find the Excel file in common locations
  const possiblePaths = [
    "c:/Users/NH0673/Downloads/For Knowledge 250725_dummy (version 1).xlsb.xlsx",
    "C:/Users/NH0673/Downloads/For Knowledge 250725_dummy (version 1).xlsb.xlsx",
    "./For Knowledge 250725_dummy (version 1).xlsb.xlsx",
    "./sample-excel-file.xlsx"
  ];
  
  let filePath = null;
  
  for (const path of possiblePaths) {
    if (fs.existsSync(path)) {
      filePath = path;
      break;
    }
  }
  
  if (!filePath) {
    console.error('❌ Excel file not found in common locations');
    console.error('Please provide the path to the Excel file as an argument');
    console.error('Usage: node analyze-excel-direct.js <path-to-excel-file>');
    
    // List files in current directory
    console.log('\n📁 Files in current directory:');
    try {
      const files = fs.readdirSync('.');
      files.forEach(file => {
        if (file.toLowerCase().includes('.xlsx') || file.toLowerCase().includes('.xls')) {
          console.log(`  📄 ${file}`);
        }
      });
    } catch (error) {
      console.error('Could not read current directory');
    }
    
    process.exit(1);
  }
  
  console.log(`📁 Found Excel file: ${filePath}`);
  const analysis = analyzeExcelFile(filePath);
  
  if (analysis) {
    console.log('\n📊 ANALYSIS SUMMARY');
    console.log('==================');
    console.log(`📁 File: ${analysis.fileName}`);
    console.log(`📋 Total Sheets: ${analysis.sheets.length}`);
    console.log(`🏢 Total Entities: ${analysis.totalEntities}`);
    console.log(`📝 Total Attributes: ${analysis.totalAttributes}`);
    
    console.log('\n📄 SHEET DETAILS');
    console.log('================');
    analysis.sheets.forEach(sheet => {
      console.log(`\n📄 Sheet: ${sheet.sheetName}`);
      console.log(`   📊 Total Rows: ${sheet.totalRows}`);
      console.log(`   🏢 Entities: ${sheet.entities}`);
      console.log(`   📝 Attributes: ${sheet.attributes}`);
      
      if (sheet.entityDetails.length > 0) {
        console.log(`   📋 Entity Breakdown:`);
        sheet.entityDetails.forEach(entity => {
          console.log(`      • ${entity.entityName}: ${entity.attributeCount} attributes`);
        });
      }
    });
  }
}

module.exports = { analyzeExcelFile }; 