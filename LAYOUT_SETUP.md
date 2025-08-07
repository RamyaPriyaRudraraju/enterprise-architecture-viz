# Enterprise Architecture Layout System

This document explains the comprehensive layout system created for the Enterprise Architecture Visualization application.

## 🏗️ Architecture Overview

The layout system is built with a modular, responsive design using:
- **React Context** for global state management
- **Tailwind CSS** for responsive styling
- **TypeScript** for type safety
- **Component composition** for flexibility

## 📂 Component Structure

```
src/
├── contexts/
│   └── AppContext.tsx          # Global state management
├── components/
│   ├── Layout.tsx              # Main layout wrapper
│   ├── Header.tsx              # Navigation and search
│   ├── Sidebar.tsx             # Layer/domain filtering
│   ├── StatusBar.tsx           # Current view information
│   ├── UploadZone.tsx          # File upload component
│   └── Button.tsx              # Reusable button component
└── App.tsx                     # Main application with views
```

## 🎛️ Global State Management

### AppContext Features
- **Entity Management**: Store and filter architecture entities
- **UI State**: Sidebar, modals, loading states
- **Filter State**: Layer and domain selections
- **View Management**: Switch between different views
- **Upload State**: File upload progress and status

### Context Usage
```typescript
import { useAppContext } from '@/contexts/AppContext';

const MyComponent = () => {
  const { state, dispatch } = useAppContext();
  
  // Access state
  const entities = state.entities;
  const currentView = state.currentView;
  
  // Dispatch actions
  dispatch({ type: 'SET_CURRENT_VIEW', payload: 'ARCHITECTURE' });
};
```

## 🎨 Layout Components

### 1. Header Component
**Features:**
- Application branding and title
- Navigation tabs for different views
- Global search functionality
- Upload data button
- User menu and notifications
- Mobile-responsive navigation

**Key Props:**
- Automatically syncs with global state
- Responsive design (mobile menu)
- Real-time search integration

### 2. Sidebar Component
**Features:**
- Architecture layer filtering (4 layers)
- Enterprise domain filtering (20 domains)
- Real-time entity counts
- Collapsible sections
- Quick action buttons
- Current view information

**Responsive Behavior:**
- Desktop: Always visible when open
- Mobile: Overlay with backdrop

### 3. Status Bar Component
**Features:**
- Current view indicator
- Filter summary (layers/domains)
- Entity count display
- Search status indicator
- Real-time clock
- Error message display

**Information Displayed:**
- Filtered vs total entities
- Active layers and domains
- Current time
- Upload progress
- Error notifications

### 4. Upload Zone Component
**Features:**
- Drag and drop file upload
- File type validation (.xlsx, .csv, .json)
- File size validation (configurable)
- Progress indicator
- Sample file download
- Upload guidelines

**Supported Formats:**
- Excel files (.xlsx, .xls)
- CSV files with headers
- JSON files (EntityNode format)

### 5. Layout Component
**Features:**
- Responsive sidebar management
- Modal management (upload)
- Mobile overlay handling
- Loading state overlay
- Global layout structure

## 📱 Responsive Design

### Breakpoints
- **Mobile**: < 768px (md)
- **Tablet**: 768px - 1024px (md-lg)
- **Desktop**: > 1024px (lg+)

### Mobile Features
- Collapsible sidebar with overlay
- Simplified header navigation
- Touch-friendly interaction
- Optimized status bar layout

### Desktop Features
- Full sidebar always visible
- Extended navigation
- Rich status information
- Multi-column layouts

## 🎯 View Management

### Available Views
1. **DASHBOARD** - Overview and quick actions
2. **ARCHITECTURE** - Interactive diagrams
3. **ANALYTICS** - Metrics and insights
4. **LAYERS** - Layer-specific views
5. **DOMAINS** - Domain-specific views
6. **RELATIONSHIPS** - Entity relationships

### View Switching
```typescript
// Switch to architecture view
dispatch({ type: 'SET_CURRENT_VIEW', payload: 'ARCHITECTURE' });

// Check current view
if (state.currentView === 'DASHBOARD') {
  // Render dashboard content
}
```

## 🔧 Filter System

### Layer Filtering
Four enterprise architecture layers:
- **STRATEGIC** - High-level strategy
- **TACTICAL** - Business capabilities
- **OPERATIONAL** - Daily operations
- **CROSS_CUTTING** - Infrastructure

### Domain Filtering
Twenty enterprise domains including:
- Business, Technology, Data, Security
- Application, Infrastructure, Information
- Process, Service, Integration
- And 10 more specialized domains

### Filter Management
```typescript
// Set selected layers
dispatch({ 
  type: 'SET_SELECTED_LAYERS', 
  payload: [LayerType.STRATEGIC, LayerType.TACTICAL] 
});

// Set selected domains
dispatch({ 
  type: 'SET_SELECTED_DOMAINS', 
  payload: [DomainType.BUSINESS, DomainType.TECHNOLOGY] 
});

// Clear all filters
dispatch({ type: 'CLEAR_FILTERS' });
```

## 🎨 Styling System

### Tailwind Configuration
- **Primary Colors**: Blue palette (primary-*)
- **Secondary Colors**: Gray palette (gray-*)
- **Custom Components**: .btn, .card, .input classes
- **Responsive Utilities**: Built-in breakpoints
- **Animation Classes**: Custom fade-in, slide-in

### Color Palette
```css
/* Primary colors */
primary-50: #eff6ff
primary-600: #2563eb
primary-700: #1d4ed8

/* Layer colors */
Strategic: purple-*
Tactical: blue-*
Operational: green-*
Cross-cutting: gray-*
```

## 🔌 Integration Points

### Data Integration
The layout system is designed to integrate with:
- **Excel import services** (DataService)
- **Architecture analysis tools**
- **Visualization libraries** (react-flow-renderer, d3)
- **Chart libraries** (recharts)

### Extension Points
- Add new views in `App.tsx`
- Extend filter options in `Sidebar.tsx`
- Customize upload handling in `UploadZone.tsx`
- Add status indicators in `StatusBar.tsx`

## 🚀 Getting Started

### 1. Wrap your app with the provider:
```typescript
import { AppProvider } from '@/contexts/AppContext';
import { Layout } from '@/components';

function App() {
  return (
    <AppProvider>
      <Layout>
        {/* Your content */}
      </Layout>
    </AppProvider>
  );
}
```

### 2. Use context in components:
```typescript
import { useAppContext } from '@/contexts/AppContext';

const MyComponent = () => {
  const { state, dispatch } = useAppContext();
  // Component logic
};
```

### 3. Add custom views:
```typescript
// In App.tsx
const CustomView = () => (
  <div>Your custom view content</div>
);

// Add to renderCurrentView switch statement
case 'CUSTOM':
  return <CustomView />;
```

## 📋 Next Steps

After setting up the layout system:

1. **Install Dependencies**: Run `npm install` to install all packages
2. **Start Development**: Run `npm run dev` to see the layout in action
3. **Add Data Integration**: Connect the upload system to your data services
4. **Customize Views**: Add your specific visualization components
5. **Extend Filtering**: Add domain-specific filter options
6. **Add Analytics**: Integrate metrics and reporting features

The layout system provides a solid foundation for building a comprehensive enterprise architecture visualization platform! 