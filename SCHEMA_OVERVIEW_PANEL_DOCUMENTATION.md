# SchemaOverviewPanel Documentation

## Overview

The `SchemaOverviewPanel` is a comprehensive navigation and management component for ERD (Entity Relationship Diagram) visualization. It provides hierarchical schema navigation, filtering, statistics, and comparison capabilities for database schemas and entities.

## Features

### 🗂️ **Hierarchical Schema Navigation**
- **Tree View Structure**: Displays schemas and entities in an expandable tree format
- **Schema Grouping**: Automatically groups entities by their schema
- **Entity Type Icons**: Visual indicators for different entity types (Table, View, Stored Procedure, etc.)
- **Entity Counts**: Shows the number of entities per schema
- **Color-coded Schemas**: Each schema has a unique color for easy identification

### 🔍 **Advanced Filtering & Search**
- **Text Search**: Search across schema names, entity names, and descriptions
- **Entity Type Filtering**: Filter by Table, View, Stored Procedure, Function, or Trigger
- **Schema Filtering**: Filter entities by specific schema
- **Visibility Filtering**: Show/hide entities based on schema visibility
- **Real-time Filtering**: Instant results as you type

### 📊 **Schema Statistics**
- **Entity Counts**: Total entities, tables, views, stored procedures
- **Schema Distribution**: Number of entities per schema
- **Type Breakdown**: Distribution of entity types
- **Size Estimates**: Row counts and storage estimates (when available)

### 🗺️ **Mini Map Navigation**
- **Visual Overview**: Bird's eye view of all entities
- **Viewport Indicator**: Shows current view position
- **Interactive Navigation**: Click to jump to specific areas
- **Zoom Controls**: Zoom in/out for detailed view
- **Entity Dots**: Visual representation of entity positions

### 👁️ **Visibility Management**
- **Schema Toggle**: Show/hide entire schemas
- **Individual Entity Control**: Toggle specific entities
- **Bulk Operations**: Select multiple schemas for visibility changes
- **Visual Indicators**: Clear indication of visible/hidden state

### 📤 **Export Functionality**
- **Schema Export**: Export individual schema data as JSON
- **Complete Export**: Export all schema data with metadata
- **Comparison Export**: Export schema comparison results
- **Custom Formats**: Support for different export formats

### 🔄 **Schema Comparison**
- **Version Comparison**: Compare different schema versions
- **Difference Analysis**: Identify added, removed, and modified entities
- **Visual Indicators**: Color-coded difference types
- **Detailed Reports**: Comprehensive comparison reports
- **Export Results**: Save comparison results for review

## Component Structure

### Main Components

1. **SchemaOverviewPanel** - Main navigation panel
2. **SchemaComparisonPanel** - Comparison modal
3. **useSchemaOverview** - Custom hook for state management
4. **ERDWithSchemaPanel** - Integration component

### File Structure

```
src/
├── components/
│   ├── SchemaOverviewPanel.tsx          # Main panel component
│   ├── SchemaComparisonPanel.tsx        # Comparison modal
│   ├── ERDWithSchemaPanel.tsx           # Integration component
│   └── __tests__/
│       └── SchemaOverviewPanel.test.tsx # Unit tests
├── hooks/
│   └── useSchemaOverview.ts             # State management hook
└── utils/
    └── databaseEntityConverter.ts       # Data conversion utilities
```

## Usage

### Basic Implementation

```tsx
import { SchemaOverviewPanel } from '@/components/SchemaOverviewPanel';
import { useSchemaOverview } from '@/hooks/useSchemaOverview';

const MyERDComponent = () => {
  const entities = convertEntitiesToDatabaseFormat(rawEntities);
  const schemaOverview = useSchemaOverview(entities);

  return (
    <div className="flex h-screen">
      <SchemaOverviewPanel
        entities={entities}
        selectedSchema={schemaOverview.selectedSchema}
        selectedEntity={schemaOverview.selectedEntity}
        onSchemaSelect={schemaOverview.handleSchemaSelect}
        onEntitySelect={schemaOverview.handleEntitySelect}
        onSchemaToggle={schemaOverview.handleSchemaToggle}
        onExportSchema={schemaOverview.exportSchema}
      />
      
      {/* Your ERD visualization */}
      <div className="flex-1">
        <ERDiagramVisualization entities={filteredEntities} />
      </div>
    </div>
  );
};
```

### Integration with ERD

```tsx
import { ERDWithSchemaPanel } from '@/components/ERDWithSchemaPanel';

const App = () => {
  const [entities, setEntities] = useState<EntityNode[]>([]);

  return (
    <ERDWithSchemaPanel 
      entities={entities}
      className="h-screen"
    />
  );
};
```

## API Reference

### SchemaOverviewPanel Props

```typescript
interface SchemaOverviewPanelProps {
  entities: DatabaseEntityData[];
  selectedSchema?: string;
  selectedEntity?: string;
  onSchemaSelect?: (schemaId: string) => void;
  onEntitySelect?: (entityId: string) => void;
  onSchemaToggle?: (schemaId: string, visible: boolean) => void;
  onExportSchema?: (schemaId: string) => void;
  className?: string;
}
```

### useSchemaOverview Hook

```typescript
const schemaOverview = useSchemaOverview(entities);

// Available properties:
schemaOverview.selectedSchema          // Currently selected schema
schemaOverview.selectedEntity         // Currently selected entity
schemaOverview.filter                 // Current filter state
schemaOverview.viewport              // Current viewport state
schemaOverview.comparison            // Comparison mode state
schemaOverview.visibleSchemas        // Set of visible schemas
schemaOverview.expandedSchemas       // Set of expanded schemas
schemaOverview.schemaGroups          // Entities grouped by schema
schemaOverview.availableSchemas      // List of available schemas
schemaOverview.availableEntityTypes  // List of available entity types
schemaOverview.filteredEntities      // Entities after filtering
schemaOverview.schemaStatistics      // Calculated statistics
schemaOverview.selectedSchemaEntities // Entities in selected schema
schemaOverview.selectedEntityData    // Data of selected entity

// Available methods:
schemaOverview.handleSchemaSelect(schemaId)
schemaOverview.handleEntitySelect(entityId)
schemaOverview.handleSchemaToggle(schemaId, visible)
schemaOverview.handleSchemaExpand(schemaId)
schemaOverview.handleFilterChange(newFilter)
schemaOverview.handleViewportChange(newViewport)
schemaOverview.handleComparisonMode(mode)
schemaOverview.exportSchema(schemaId)
schemaOverview.compareSchemas(schema1, schema2)
schemaOverview.resetFilters()
```

## Data Structures

### DatabaseEntityData

```typescript
interface DatabaseEntityData {
  id: string;
  name: string;
  entityType: 'TABLE' | 'VIEW' | 'STORED_PROCEDURE' | 'FUNCTION' | 'TRIGGER';
  schema?: string;
  attributes: DatabaseAttribute[];
  indexes: DatabaseIndex[];
  constraints: DatabaseConstraint[];
  description?: string;
  rowCount?: number;
  sizeEstimate?: string;
}
```

### SchemaFilter

```typescript
interface SchemaFilter {
  searchTerm: string;
  entityType: string;
  schema: string;
  visibility: 'all' | 'visible' | 'hidden';
}
```

### SchemaComparison

```typescript
interface SchemaComparison {
  mode: 'single' | 'compare';
  baselineSchema?: string;
  comparisonSchema?: string;
  differences?: SchemaDifference[];
}
```

## Styling & Theming

### Color Scheme

```css
/* Schema Colors */
--schema-blue: #3B82F6;
--schema-green: #10B981;
--schema-yellow: #F59E0B;
--schema-red: #EF4444;
--schema-purple: #8B5CF6;
--schema-cyan: #06B6D4;
--schema-orange: #F97316;
--schema-pink: #EC4899;

/* Entity Type Colors */
--entity-table: #3B82F6;
--entity-view: #10B981;
--entity-procedure: #F59E0B;
--entity-function: #8B5CF6;
--entity-trigger: #EF4444;
```

### Responsive Design

The panel is fully responsive and adapts to different screen sizes:

- **Desktop**: Full 320px width with all features
- **Tablet**: Collapsible with essential features
- **Mobile**: Overlay mode with touch-friendly controls

## Performance Optimizations

### Virtualization
- Large schema trees are virtualized for performance
- Only visible nodes are rendered
- Smooth scrolling with minimal memory usage

### Caching
- Schema statistics are memoized
- Filtered results are cached
- Entity data is optimized for quick access

### Lazy Loading
- Mini map renders on demand
- Comparison data loads asynchronously
- Export operations are non-blocking

## Testing

### Unit Tests

Comprehensive test coverage includes:

```typescript
describe('SchemaOverviewPanel', () => {
  describe('Rendering', () => {
    it('renders schema tree correctly');
    it('shows entity counts');
    it('displays search and filter controls');
  });

  describe('User Interactions', () => {
    it('handles schema selection');
    it('handles entity selection');
    it('toggles schema visibility');
    it('filters entities by search');
  });

  describe('Edge Cases', () => {
    it('handles empty entities list');
    it('handles entities without schema');
    it('handles large datasets');
  });
});
```

### Integration Tests

```typescript
describe('ERDWithSchemaPanel Integration', () => {
  it('integrates with ERD visualization');
  it('filters entities based on schema visibility');
  it('handles comparison mode correctly');
});
```

## Browser Support

- **Chrome**: 88+
- **Firefox**: 85+
- **Safari**: 14+
- **Edge**: 88+

## Accessibility

### ARIA Labels
- All interactive elements have proper ARIA labels
- Screen reader support for tree navigation
- Keyboard navigation support

### Keyboard Shortcuts
- `Tab`: Navigate through controls
- `Enter/Space`: Select items
- `Arrow Keys`: Navigate tree structure
- `Escape`: Close modals

## Troubleshooting

### Common Issues

1. **Entities not showing**: Check if entities have proper schema property
2. **Search not working**: Verify entity names and descriptions
3. **Performance issues**: Consider virtualizing large datasets
4. **Export failing**: Check browser download permissions

### Debug Mode

Enable debug logging:

```typescript
const schemaOverview = useSchemaOverview(entities, { debug: true });
```

## Future Enhancements

### Planned Features

1. **Advanced Filtering**: Date ranges, custom attributes
2. **Schema Templates**: Predefined schema structures
3. **Collaboration**: Real-time schema sharing
4. **Version Control**: Git integration for schemas
5. **Advanced Analytics**: Schema complexity metrics
6. **Custom Themes**: User-defined color schemes
7. **Plugin System**: Extensible functionality
8. **Offline Support**: Local storage for schemas

### Performance Improvements

1. **Web Workers**: Background processing for large datasets
2. **IndexedDB**: Local caching for better performance
3. **Service Workers**: Offline functionality
4. **WebAssembly**: Complex calculations in WASM

## Contributing

### Development Setup

1. Install dependencies: `npm install`
2. Run tests: `npm test`
3. Start development: `npm run dev`

### Code Style

- Follow TypeScript strict mode
- Use functional components with hooks
- Implement proper error boundaries
- Write comprehensive tests
- Document all public APIs

### Pull Request Guidelines

1. Add tests for new features
2. Update documentation
3. Follow existing code style
4. Include performance considerations
5. Test across different browsers

## License

MIT License - see LICENSE file for details. 