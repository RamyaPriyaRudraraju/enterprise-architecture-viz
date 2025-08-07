// Test script to verify relationship parsing
const { ExcelParserService } = require('./src/services/excelParser.ts');

async function testRelationshipParsing() {
  console.log('🧪 Testing relationship parsing...');
  
  // Create a mock Excel data structure that matches our field-based format
  const mockData = [
    ['Level', 'Layer', 'Entity', 'Attributes', 'PK or FK', 'Sample Values', 'FK Integration'],
    ['Strategic', 'Business', 'User', 'id', 'PK', '1', ''],
    ['Strategic', 'Business', 'User', 'name', 'FK', 'John Doe', 'User -> Profile'],
    ['Strategic', 'Business', 'User', 'email', 'FK', 'john@example.com', 'User -> Contact'],
    ['Strategic', 'Business', 'Profile', 'id', 'PK', '1', ''],
    ['Strategic', 'Business', 'Profile', 'user_id', 'FK', '1', 'Profile -> User'],
    ['Strategic', 'Business', 'Contact', 'id', 'PK', '1', ''],
    ['Strategic', 'Business', 'Contact', 'user_id', 'FK', '1', 'Contact -> User']
  ];

  try {
    const parser = new ExcelParserService();
    const result = await parser.parseExcelFile(mockData);
    
    console.log('✅ Parsing completed');
    console.log(`📊 Entities found: ${result.entities.length}`);
    
    result.entities.forEach(entity => {
      console.log(`\n🏢 Entity: ${entity.name}`);
      console.log(`   Attributes: ${entity.attributes.length}`);
      console.log(`   Relationships: ${entity.relationships ? entity.relationships.length : 0}`);
      
      if (entity.relationships && entity.relationships.length > 0) {
        entity.relationships.forEach(rel => {
          console.log(`   🔗 ${rel.sourceEntity} -> ${rel.targetEntity} (${rel.sourceField})`);
        });
      }
    });
    
  } catch (error) {
    console.error('❌ Error testing relationship parsing:', error);
  }
}

testRelationshipParsing(); 