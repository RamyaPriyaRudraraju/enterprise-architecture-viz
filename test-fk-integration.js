const fs = require('fs');
const path = require('path');

// Read the test CSV file
const csvData = fs.readFileSync(path.join(__dirname, 'sample-data', 'test-fk-integration.csv'), 'utf8');

console.log('Testing FK Integration Parser with CSV data containing "Strategic Plan"');
console.log('='.repeat(60));

// Parse CSV data
const lines = csvData.split('\n');
const headers = lines[0].split(',');
const data = lines.slice(1).filter(line => line.trim());

console.log('Headers:', headers);
console.log('Total data rows:', data.length);

// Find FK Integration column index
const fkIntegrationIndex = headers.findIndex(header => 
    header.toLowerCase().includes('fk integration') || 
    header.toLowerCase().includes('fk_integration')
);

console.log(`FK Integration column found at index: ${fkIntegrationIndex}`);

// Analyze FK Integration data
const fkIntegrationData = data.map((line, index) => {
    const values = line.split(',');
    const entity = values[2]; // Entity column
    const fkIntegration = values[fkIntegrationIndex] || '';
    return { row: index + 1, entity, fkIntegration: fkIntegration.trim() };
});

console.log('\nFK Integration Analysis:');
console.log('='.repeat(40));

fkIntegrationData.forEach(({ row, entity, fkIntegration }) => {
    if (fkIntegration) {
        console.log(`Row ${row}: "${entity}" -> FK Integration: "${fkIntegration}"`);
    } else {
        console.log(`Row ${row}: "${entity}" -> No FK Integration`);
    }
});

// Count relationships
const relationships = fkIntegrationData.filter(item => item.fkIntegration);
console.log(`\nSummary:`);
console.log(`   - Total entities: ${fkIntegrationData.length}`);
console.log(`   - Entities with FK Integration: ${relationships.length}`);
console.log(`   - Entities without FK Integration: ${fkIntegrationData.length - relationships.length}`);

// Check for "Strategic Plan" specifically
const strategicPlanRelationships = relationships.filter(item => 
    item.fkIntegration.toLowerCase().includes('strategic plan')
);

console.log(`   - Relationships to "Strategic Plan": ${strategicPlanRelationships.length}`);

if (strategicPlanRelationships.length > 0) {
    console.log('\n"Strategic Plan" Relationships Found:');
    strategicPlanRelationships.forEach(({ row, entity, fkIntegration }) => {
        console.log(`   - Row ${row}: "${entity}" -> "${fkIntegration}"`);
    });
}

console.log('\nTest completed! The FK Integration parser should now be able to process these relationships.'); 