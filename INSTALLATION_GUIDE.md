# Installation Guide for Tree Visualization System

This guide explains how to install and configure the dependencies required for the Enterprise Architecture Tree Visualization system.

## 📋 **Prerequisites**

Before installing the tree visualization dependencies, ensure you have:

- **Node.js** (version 16.x or higher) - [Download from nodejs.org](https://nodejs.org/)
- **npm** (comes with Node.js) or **yarn** package manager
- **Git** for version control

## 📦 **Required Dependencies**

### **Core Visualization Dependencies**

Install the React Flow Renderer and related packages:

```bash
# React Flow (latest version using 'reactflow' package name)
npm install reactflow

# Alternative: If using older react-flow-renderer package
npm install react-flow-renderer

# React Flow styling
npm install reactflow/dist/style.css
```

### **Export Dependencies**

For the export functionality, install:

```bash
# Image export capabilities
npm install html2canvas

# PDF generation
npm install jspdf

# SVG manipulation (optional)
npm install svg2pdf.js
```

### **TypeScript Types**

If using TypeScript, install the type definitions:

```bash
# Types for React Flow
npm install @types/react-flow-renderer

# Types for export libraries
npm install @types/html2canvas
npm install @types/jspdf
```

### **Additional UI Dependencies**

For the complete UI experience:

```bash
# Icon library (already in project)
npm install lucide-react

# Additional utilities
npm install clsx
npm install class-variance-authority
```

## 🛠️ **Complete Installation Command**

Run this single command to install all required dependencies:

```bash
npm install reactflow html2canvas jspdf lucide-react clsx
```

Or if you prefer yarn:

```bash
yarn add reactflow html2canvas jspdf lucide-react clsx
```

## 🔧 **Development Dependencies**

For development and type checking:

```bash
npm install --save-dev @types/html2canvas @types/jspdf
```

## 📋 **Package.json Dependencies Section**

Your `package.json` should include these dependencies:

```json
{
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "reactflow": "^11.10.1",
    "html2canvas": "^1.4.1",
    "jspdf": "^2.5.1",
    "lucide-react": "^0.294.0",
    "clsx": "^2.0.0",
    "tailwindcss": "^3.3.0"
  },
  "devDependencies": {
    "@types/html2canvas": "^1.0.0",
    "@types/jspdf": "^2.3.0",
    "typescript": "^5.0.0",
    "vite": "^4.4.5"
  }
}
```

## 🚀 **Post-Installation Setup**

After installing dependencies, you may need to:

### **1. Configure CSS Imports**

Add React Flow styles to your main CSS file or import in your component:

```css
/* In your main.css or index.css */
@import 'reactflow/dist/style.css';
```

Or import in your component:

```typescript
import 'reactflow/dist/style.css';
```

### **2. Configure Vite for HTML2Canvas**

If you're using Vite, you might need to configure it for html2canvas:

```typescript
// vite.config.ts
import { defineConfig } from 'vite';

export default defineConfig({
  // ... other config
  optimizeDeps: {
    include: ['html2canvas', 'jspdf']
  },
  define: {
    global: 'globalThis'
  }
});
```

### **3. Configure TypeScript**

Ensure your `tsconfig.json` includes the necessary types:

```json
{
  "compilerOptions": {
    "types": ["node", "vite/client"],
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "allowSyntheticDefaultImports": true,
    "esModuleInterop": true
  }
}
```

## 🔍 **Troubleshooting**

### **Common Issues and Solutions**

#### **React Flow Styles Not Loading**
```bash
# Ensure CSS is imported
import 'reactflow/dist/style.css';
```

#### **HTML2Canvas Not Working**
```typescript
// Use dynamic import for better compatibility
const html2canvas = (await import('html2canvas')).default;
```

#### **jsPDF Font Issues**
```typescript
// Configure fonts for better text rendering
import jsPDF from 'jspdf';

const pdf = new jsPDF({
  unit: 'px',
  format: 'a4',
  hotfixes: ['px_scaling']
});
```

#### **Build Size Issues**
If your bundle size is too large, consider lazy loading:

```typescript
// Lazy load export functionality
const ExportUtils = lazy(() => import('@/utils/exportUtils'));
```

## 🧪 **Testing Installation**

After installation, test that everything works:

```typescript
// Test component
import React from 'react';
import ReactFlow from 'reactflow';
import 'reactflow/dist/style.css';

const TestComponent = () => {
  const nodes = [
    { id: '1', position: { x: 0, y: 0 }, data: { label: 'Test Node' } }
  ];

  return (
    <div style={{ width: '400px', height: '300px' }}>
      <ReactFlow nodes={nodes} />
    </div>
  );
};

export default TestComponent;
```

## 📚 **Version Compatibility**

### **React Flow Versions**

- **React Flow v11+** (recommended): Use `reactflow` package
- **React Flow v10**: Use `react-flow-renderer` package

### **React Versions**

- **React 18+**: Fully supported
- **React 17**: Supported with some limitations

### **Node.js Versions**

- **Node.js 18+**: Recommended
- **Node.js 16+**: Minimum supported

## 🔄 **Alternative Installation Methods**

### **Using CDN (for quick testing)**

```html
<script src="https://unpkg.com/reactflow@11/dist/umd/index.js"></script>
<link rel="stylesheet" href="https://unpkg.com/reactflow@11/dist/style.css">
```

### **Using Yarn**

```bash
yarn add reactflow html2canvas jspdf lucide-react
```

### **Using pnpm**

```bash
pnpm add reactflow html2canvas jspdf lucide-react
```

## 📝 **Environment Variables**

For export functionality, you might want to configure:

```env
# .env file
VITE_EXPORT_MAX_SIZE=4096
VITE_EXPORT_QUALITY=0.92
VITE_EXPORT_FORMATS=png,svg,pdf
```

## 🚀 **Next Steps**

After successful installation:

1. **Import Components**: Start using `TreeVisualization` components
2. **Configure Exports**: Set up export functionality
3. **Customize Styling**: Adapt the design to your needs
4. **Add Data**: Connect your enterprise architecture data
5. **Test Performance**: Verify performance with your data size

## 💡 **Tips for Production**

1. **Bundle Optimization**: Use tree shaking to reduce bundle size
2. **Lazy Loading**: Lazy load export functionality to improve initial load
3. **CDN**: Consider using CDN for large dependencies
4. **Caching**: Implement proper caching for static assets
5. **Error Boundaries**: Add error boundaries around visualization components

## 🆘 **Getting Help**

If you encounter issues:

1. Check the [React Flow Documentation](https://reactflow.dev/)
2. Review the [html2canvas Documentation](https://html2canvas.hertzen.com/)
3. Consult the [jsPDF Documentation](https://github.com/parallax/jsPDF)
4. Open an issue with detailed error information

---

## ✅ **Installation Checklist**

- [ ] Node.js 16+ installed
- [ ] npm/yarn available
- [ ] `reactflow` package installed
- [ ] `html2canvas` package installed
- [ ] `jspdf` package installed
- [ ] CSS imports configured
- [ ] TypeScript types installed (if using TypeScript)
- [ ] Test component renders successfully
- [ ] Export functionality works
- [ ] No console errors in browser

Once all items are checked, you're ready to use the Enterprise Architecture Tree Visualization system!

## 📄 **Quick Start After Installation**

```typescript
import React from 'react';
import { TreeVisualization } from '@/components';
import { useTreeOptimizer } from '@/hooks';

const MyApp = () => {
  const { optimizationResult, optimizeTree } = useTreeOptimizer();

  // Your implementation here
  return (
    <div className="h-screen">
      <TreeVisualization 
        optimizationResult={optimizationResult}
        className="w-full h-full"
      />
    </div>
  );
};
```

Happy visualizing! 🎉 