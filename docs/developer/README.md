# Developer Guide - Enterprise Architecture Visualization

Welcome to the developer documentation for the Enterprise Architecture Visualization platform. This guide covers everything you need to know to contribute to and extend the application.

## 📋 Table of Contents

1. [Getting Started](#getting-started)
2. [Architecture Overview](#architecture-overview)
3. [Development Environment](#development-environment)
4. [Code Structure](#code-structure)
5. [Component Library](#component-library)
6. [Testing Strategy](#testing-strategy)
7. [API Development](#api-development)
8. [Performance Optimization](#performance-optimization)
9. [Security Guidelines](#security-guidelines)
10. [Deployment](#deployment)

## 🚀 Getting Started

### Prerequisites

**Required Software:**
- Node.js 18+ (LTS recommended)
- npm 8+ or yarn 1.22+
- Git 2.30+
- Modern web browser (Chrome/Firefox/Safari/Edge)

**Recommended Tools:**
- VS Code with extensions:
  - ESLint
  - Prettier
  - TypeScript and JavaScript Language Features
  - Tailwind CSS IntelliSense
- Docker Desktop (for containerized development)
- Postman (for API testing)

### Quick Setup

1. **Clone the Repository**
   ```bash
   git clone https://github.com/your-org/enterprise-architecture-viz.git
   cd enterprise-architecture-viz
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Set Up Environment Variables**
   ```bash
   cp .env.example .env.local
   # Edit .env.local with your configuration
   ```

4. **Start Development Server**
   ```bash
   npm run dev
   ```

5. **Open in Browser**
   - Navigate to `http://localhost:3000`
   - You should see the application running

### Development Scripts

```bash
# Development
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Preview production build

# Code Quality
npm run lint         # Run ESLint
npm run lint:fix     # Fix linting issues
npm run format       # Format code with Prettier
npm run type-check   # Run TypeScript type checking

# Testing
npm run test         # Run unit tests
npm run test:watch   # Run tests in watch mode
npm run test:coverage # Run tests with coverage
npm run test:e2e     # Run end-to-end tests

# Security
npm run security:audit # Run security audit
npm run security:fix   # Fix security vulnerabilities

# Performance
npm run lighthouse    # Run Lighthouse performance audit
npm run bundle:analyze # Analyze bundle size
```

## 🏗️ Architecture Overview

### System Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   Backend       │    │   Database      │
│   (React/TS)    │◄──►│   (Node.js)     │◄──►│   (PostgreSQL)  │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         ▼                       ▼                       ▼
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   CDN/Static    │    │   Redis Cache   │    │   File Storage  │
│   Assets        │    │   (Sessions)    │    │   (S3/MinIO)    │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

### Frontend Architecture

**Technology Stack:**
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **Styling**: TailwindCSS
- **State Management**: React Context API + useReducer
- **Visualization**: React Flow Renderer + D3.js
- **Charts**: Recharts
- **Icons**: Lucide React

**Key Patterns:**
- **Component Composition**: Reusable component patterns
- **Custom Hooks**: Business logic encapsulation
- **Context API**: Global state management
- **Service Layer**: API and data processing
- **Error Boundaries**: Graceful error handling

### Data Flow

```
User Input → Components → Hooks → Services → API → Database
     ↑                                                      ↓
     └────────────── State Updates ←─── Response ←──────────┘
```

## 🛠️ Development Environment

### Project Structure

```
enterprise-architecture-viz/
├── src/
│   ├── components/          # React components
│   │   ├── ui/             # Reusable UI components
│   │   ├── forms/          # Form components
│   │   ├── charts/         # Chart components
│   │   └── layout/         # Layout components
│   ├── hooks/              # Custom React hooks
│   ├── services/           # Business logic services
│   ├── utils/              # Utility functions
│   ├── types/              # TypeScript type definitions
│   ├── contexts/           # React contexts
│   └── styles/             # Global styles
├── public/                 # Static assets
├── docs/                   # Documentation
├── tests/                  # Test files
├── scripts/                # Build and deployment scripts
└── config/                 # Configuration files
```

### Configuration Files

**TypeScript Configuration (`tsconfig.json`):**
```json
{
  "compilerOptions": {
    "target": "ES2020",
    "lib": ["DOM", "DOM.Iterable", "ES6"],
    "allowJs": true,
    "skipLibCheck": true,
    "esModuleInterop": true,
    "allowSyntheticDefaultImports": true,
    "strict": true,
    "forceConsistentCasingInFileNames": true,
    "noFallthroughCasesInSwitch": true,
    "module": "ESNext",
    "moduleResolution": "node",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"]
    }
  },
  "include": ["src"],
  "exclude": ["node_modules", "dist"]
}
```

**ESLint Configuration (`.eslintrc.cjs`):**
```javascript
module.exports = {
  root: true,
  env: { browser: true, es2020: true },
  extends: [
    'eslint:recommended',
    '@typescript-eslint/recommended',
    'plugin:react-hooks/recommended',
  ],
  ignorePatterns: ['dist', '.eslintrc.cjs'],
  parser: '@typescript-eslint/parser',
  plugins: ['react-refresh'],
  rules: {
    'react-refresh/only-export-components': [
      'warn',
      { allowConstantExport: true },
    ],
  },
}
```

### Environment Variables

**Development (`.env.local`):**
```bash
# Application
VITE_APP_NAME=Enterprise Architecture Visualization
VITE_APP_VERSION=1.0.0
VITE_NODE_ENV=development

# API Configuration
VITE_API_URL=http://localhost:8000
VITE_API_TIMEOUT=30000

# Features
VITE_ENABLE_PWA=true
VITE_ENABLE_ANALYTICS=true
VITE_ENABLE_ERROR_TRACKING=true

# External Services
VITE_SENTRY_DSN=your-sentry-dsn
VITE_ANALYTICS_ID=your-ga-id
```

## 📁 Code Structure

### Component Architecture

**Component Hierarchy:**
```
App
├── Layout
│   ├── Header
│   ├── Sidebar
│   ├── MainContent
│   └── StatusBar
├── IntegratedTreeView
│   ├── TreeVisualization
│   ├── TreeVisualizationControls
│   └── UploadZone
└── AnalyticsDashboard
    ├── HealthScoreDashboard
    ├── DependencyAnalysisView
    └── ChangeImpactVisualization
```

**Component Patterns:**

1. **Container Components** (Smart Components)
   ```typescript
   // src/components/IntegratedTreeView.tsx
   export const IntegratedTreeView: React.FC = () => {
     // State management
     // Business logic
     // Event handlers
     
     return (
       <div>
         {/* Presentational components */}
       </div>
     );
   };
   ```

2. **Presentational Components** (Dumb Components)
   ```typescript
   // src/components/ui/Button.tsx
   interface ButtonProps {
     children: React.ReactNode;
     variant?: 'primary' | 'secondary' | 'danger';
     size?: 'sm' | 'md' | 'lg';
     onClick?: () => void;
     disabled?: boolean;
   }
   
   export const Button: React.FC<ButtonProps> = ({
     children,
     variant = 'primary',
     size = 'md',
     onClick,
     disabled = false,
   }) => {
     return (
       <button
         className={`btn btn-${variant} btn-${size}`}
         onClick={onClick}
         disabled={disabled}
       >
         {children}
       </button>
     );
   };
   ```

### Custom Hooks

**Hook Patterns:**

1. **Data Fetching Hooks**
   ```typescript
   // src/hooks/useArchitecture.ts
   export const useArchitecture = () => {
     const [entities, setEntities] = useState<EntityNode[]>([]);
     const [loading, setLoading] = useState(false);
     const [error, setError] = useState<string | null>(null);
     
     const fetchEntities = useCallback(async () => {
       setLoading(true);
       try {
         const data = await architectureService.getEntities();
         setEntities(data);
       } catch (err) {
         setError(err.message);
       } finally {
         setLoading(false);
       }
     }, []);
     
     return { entities, loading, error, fetchEntities };
   };
   ```

2. **State Management Hooks**
   ```typescript
   // src/hooks/useAppContext.ts
   export const useAppContext = () => {
     const context = useContext(AppContext);
     if (!context) {
       throw new Error('useAppContext must be used within AppProvider');
     }
     return context;
   };
   ```

### Service Layer

**Service Patterns:**

1. **API Services**
   ```typescript
   // src/services/api.ts
   class ApiService {
     private baseUrl: string;
     private apiKey?: string;
     
     constructor(baseUrl: string, apiKey?: string) {
       this.baseUrl = baseUrl;
       this.apiKey = apiKey;
     }
     
     async get<T>(endpoint: string): Promise<T> {
       const response = await fetch(`${this.baseUrl}${endpoint}`, {
         headers: this.getHeaders(),
       });
       
       if (!response.ok) {
         throw new Error(`API Error: ${response.statusText}`);
       }
       
       return response.json();
     }
     
     private getHeaders(): HeadersInit {
       const headers: HeadersInit = {
         'Content-Type': 'application/json',
       };
       
       if (this.apiKey) {
         headers['Authorization'] = `Bearer ${this.apiKey}`;
       }
       
       return headers;
     }
   }
   ```

2. **Business Logic Services**
   ```typescript
   // src/services/analyticsService.ts
   export class AnalyticsService {
     constructor(private entities: EntityNode[]) {}
     
     calculateHealthScore(): HealthScore {
       // Business logic implementation
     }
     
     analyzeDependencies(): DependencyAnalysis {
       // Dependency analysis logic
     }
   }
   ```

## 🧩 Component Library

### UI Components

**Button Component:**
```typescript
// src/components/ui/Button.tsx
interface ButtonProps {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  icon?: React.ReactNode;
  loading?: boolean;
  disabled?: boolean;
  onClick?: () => void;
  className?: string;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  icon,
  loading = false,
  disabled = false,
  onClick,
  className = '',
}) => {
  const baseClasses = 'inline-flex items-center justify-center font-medium rounded-lg transition-colors';
  const variantClasses = {
    primary: 'bg-blue-600 text-white hover:bg-blue-700',
    secondary: 'bg-gray-200 text-gray-900 hover:bg-gray-300',
    danger: 'bg-red-600 text-white hover:bg-red-700',
    ghost: 'bg-transparent text-gray-700 hover:bg-gray-100',
  };
  const sizeClasses = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-base',
    lg: 'px-6 py-3 text-lg',
  };
  
  return (
    <button
      className={`${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      onClick={onClick}
      disabled={disabled || loading}
    >
      {loading && <Spinner className="mr-2" />}
      {icon && !loading && <span className="mr-2">{icon}</span>}
      {children}
    </button>
  );
};
```

**Modal Component:**
```typescript
// src/components/ui/Modal.tsx
interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  children,
  size = 'md',
}) => {
  if (!isOpen) return null;
  
  const sizeClasses = {
    sm: 'max-w-md',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl',
  };
  
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="fixed inset-0 bg-black bg-opacity-50" onClick={onClose} />
      <div className={`relative bg-white rounded-lg shadow-xl ${sizeClasses[size]} w-full mx-4`}>
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold">{title}</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="w-6 h-6" />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
};
```

### Form Components

**Input Component:**
```typescript
// src/components/forms/Input.tsx
interface InputProps {
  label?: string;
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
  type?: 'text' | 'email' | 'password' | 'number';
  error?: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
}

export const Input: React.FC<InputProps> = ({
  label,
  placeholder,
  value,
  onChange,
  type = 'text',
  error,
  required = false,
  disabled = false,
  className = '',
}) => {
  return (
    <div className={className}>
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-1">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        className={`
          w-full px-3 py-2 border rounded-md shadow-sm
          focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500
          ${error ? 'border-red-300' : 'border-gray-300'}
          ${disabled ? 'bg-gray-100 cursor-not-allowed' : ''}
        `}
      />
      {error && (
        <p className="mt-1 text-sm text-red-600">{error}</p>
      )}
    </div>
  );
};
```

## 🧪 Testing Strategy

### Testing Pyramid

```
    /\
   /  \     E2E Tests (Few)
  /____\    Integration Tests (Some)
 /______\   Unit Tests (Many)
```

### Unit Testing

**Component Testing:**
```typescript
// src/components/__tests__/Button.test.tsx
import { render, screen, fireEvent } from '@testing-library/react';
import { Button } from '../ui/Button';

describe('Button', () => {
  it('renders with correct text', () => {
    render(<Button>Click me</Button>);
    expect(screen.getByText('Click me')).toBeInTheDocument();
  });
  
  it('calls onClick when clicked', () => {
    const handleClick = jest.fn();
    render(<Button onClick={handleClick}>Click me</Button>);
    
    fireEvent.click(screen.getByText('Click me'));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });
  
  it('applies correct variant classes', () => {
    render(<Button variant="danger">Danger</Button>);
    const button = screen.getByText('Danger');
    expect(button).toHaveClass('bg-red-600');
  });
});
```

**Hook Testing:**
```typescript
// src/hooks/__tests__/useArchitecture.test.ts
import { renderHook, act } from '@testing-library/react';
import { useArchitecture } from '../useArchitecture';

describe('useArchitecture', () => {
  it('fetches entities successfully', async () => {
    const { result } = renderHook(() => useArchitecture());
    
    expect(result.current.loading).toBe(false);
    expect(result.current.entities).toEqual([]);
    
    await act(async () => {
      await result.current.fetchEntities();
    });
    
    expect(result.current.loading).toBe(false);
    expect(result.current.entities).toHaveLength(3);
  });
});
```

### Integration Testing

**Service Testing:**
```typescript
// src/services/__tests__/analyticsService.test.ts
import { AnalyticsService } from '../analyticsService';
import { mockEntities } from '../../__mocks__/entities';

describe('AnalyticsService', () => {
  let service: AnalyticsService;
  
  beforeEach(() => {
    service = new AnalyticsService(mockEntities);
  });
  
  it('calculates health score correctly', () => {
    const healthScore = service.calculateHealthScore();
    
    expect(healthScore.overall).toBeGreaterThan(0);
    expect(healthScore.overall).toBeLessThanOrEqual(100);
    expect(healthScore.factors).toHaveProperty('completeness');
    expect(healthScore.factors).toHaveProperty('consistency');
  });
});
```

### E2E Testing

**Playwright Tests:**
```typescript
// tests/e2e/upload-flow.spec.ts
import { test, expect } from '@playwright/test';

test.describe('File Upload Flow', () => {
  test('should upload Excel file successfully', async ({ page }) => {
    await page.goto('/');
    
    // Upload file
    const fileInput = page.locator('input[type="file"]');
    await fileInput.setInputFiles('tests/fixtures/sample-data.xlsx');
    
    // Wait for upload to complete
    await page.waitForSelector('[data-testid="upload-success"]');
    
    // Verify visualization appears
    await expect(page.locator('[data-testid="tree-visualization"]')).toBeVisible();
    
    // Verify entity count
    const entityCount = await page.locator('[data-testid="entity-count"]').textContent();
    expect(entityCount).toBe('25');
  });
  
  test('should show error for invalid file', async ({ page }) => {
    await page.goto('/');
    
    // Upload invalid file
    const fileInput = page.locator('input[type="file"]');
    await fileInput.setInputFiles('tests/fixtures/invalid-file.txt');
    
    // Verify error message
    await expect(page.locator('[data-testid="upload-error"]')).toBeVisible();
    await expect(page.locator('[data-testid="upload-error"]')).toContainText('Invalid file format');
  });
});
```

## 🔌 API Development

### API Structure

**RESTful Endpoints:**
```typescript
// API Routes
GET    /api/entities          // Get all entities
GET    /api/entities/:id      // Get specific entity
POST   /api/entities          // Create entity
PUT    /api/entities/:id      // Update entity
DELETE /api/entities/:id      // Delete entity

GET    /api/analytics/health  // Get health score
GET    /api/analytics/dependencies // Get dependency analysis
POST   /api/analytics/impact  // Calculate change impact

POST   /api/upload            // Upload Excel file
GET    /api/export            // Export data
```

**API Response Format:**
```typescript
interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  timestamp: string;
  version: string;
}

interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
```

### Error Handling

**Error Types:**
```typescript
enum ErrorType {
  VALIDATION_ERROR = 'VALIDATION_ERROR',
  NOT_FOUND = 'NOT_FOUND',
  UNAUTHORIZED = 'UNAUTHORIZED',
  FORBIDDEN = 'FORBIDDEN',
  INTERNAL_ERROR = 'INTERNAL_ERROR',
}

interface ApiError {
  type: ErrorType;
  message: string;
  details?: Record<string, any>;
  code: string;
}
```

## ⚡ Performance Optimization

### Bundle Optimization

**Code Splitting:**
```typescript
// Lazy load components
const AnalyticsDashboard = lazy(() => import('./AnalyticsDashboard'));
const CollaborationDashboard = lazy(() => import('./CollaborationDashboard'));

// Route-based splitting
const routes = [
  {
    path: '/analytics',
    component: lazy(() => import('./pages/Analytics')),
  },
  {
    path: '/collaboration',
    component: lazy(() => import('./pages/Collaboration')),
  },
];
```

**Tree Shaking:**
```typescript
// Import only what you need
import { Button } from '@/components/ui/Button';
import { calculateHealthScore } from '@/utils/analytics';

// Avoid importing entire libraries
// ❌ Bad
import * as d3 from 'd3';

// ✅ Good
import { select, scaleLinear } from 'd3';
```

### Memory Management

**Component Optimization:**
```typescript
// Use React.memo for expensive components
export const TreeVisualization = React.memo(({ data }: TreeVisualizationProps) => {
  // Component implementation
});

// Use useMemo for expensive calculations
const processedData = useMemo(() => {
  return processLargeDataset(rawData);
}, [rawData]);

// Use useCallback for event handlers
const handleNodeClick = useCallback((nodeId: string) => {
  setSelectedNode(nodeId);
}, []);
```

**Virtual Scrolling:**
```typescript
// For large lists
import { FixedSizeList as List } from 'react-window';

const VirtualizedList = ({ items }: { items: EntityNode[] }) => {
  const Row = ({ index, style }: { index: number; style: CSSProperties }) => (
    <div style={style}>
      <EntityListItem entity={items[index]} />
    </div>
  );
  
  return (
    <List
      height={400}
      itemCount={items.length}
      itemSize={50}
      width="100%"
    >
      {Row}
    </List>
  );
};
```

## 🔒 Security Guidelines

### Input Validation

**Client-Side Validation:**
```typescript
// Use validation schemas
import * as yup from 'yup';

const entitySchema = yup.object({
  id: yup.string().required().min(3).max(50),
  name: yup.string().required().min(1).max(100),
  layer: yup.string().oneOf(['Strategic', 'Tactical', 'Operational', 'Support']),
  domain: yup.string().required(),
});

// Validate before submission
const validateEntity = (data: unknown) => {
  try {
    return entitySchema.validateSync(data);
  } catch (error) {
    throw new Error(`Validation error: ${error.message}`);
  }
};
```

**XSS Prevention:**
```typescript
// Sanitize user input
import DOMPurify from 'dompurify';

const sanitizeHtml = (html: string): string => {
  return DOMPurify.sanitize(html);
};

// Use in components
const EntityDescription = ({ description }: { description: string }) => {
  const sanitizedDescription = sanitizeHtml(description);
  
  return (
    <div 
      dangerouslySetInnerHTML={{ __html: sanitizedDescription }}
      className="prose"
    />
  );
};
```

### Authentication & Authorization

**JWT Token Management:**
```typescript
// Token storage and management
class TokenManager {
  private static readonly TOKEN_KEY = 'auth_token';
  private static readonly REFRESH_KEY = 'refresh_token';
  
  static setTokens(accessToken: string, refreshToken: string): void {
    localStorage.setItem(this.TOKEN_KEY, accessToken);
    localStorage.setItem(this.REFRESH_KEY, refreshToken);
  }
  
  static getAccessToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }
  
  static clearTokens(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.REFRESH_KEY);
  }
  
  static isTokenExpired(token: string): boolean {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload.exp * 1000 < Date.now();
    } catch {
      return true;
    }
  }
}
```

## 🚀 Deployment

### Build Process

**Production Build:**
```bash
# Build the application
npm run build

# Analyze bundle size
npm run bundle:analyze

# Run security audit
npm run security:audit

# Run tests
npm run test:coverage
```

**Environment Configuration:**
```bash
# Production environment
NODE_ENV=production
VITE_API_URL=https://api.enterprise-arch-viz.com
VITE_CDN_URL=https://cdn.enterprise-arch-viz.com
VITE_SENTRY_DSN=https://your-sentry-dsn@sentry.io/project-id
VITE_ANALYTICS_ID=GA-XXXXXXXXX
```

### Docker Deployment

**Multi-stage Build:**
```dockerfile
# Build stage
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build

# Production stage
FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

### CI/CD Pipeline

**GitHub Actions:**
```yaml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      - run: npm ci
      - run: npm run test
      - run: npm run build

  deploy:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - name: Deploy to production
        run: |
          # Deployment logic
```

---

**Next Steps:**
- Review [API Reference](./api.md) for detailed API documentation
- Explore [Component Library](./components.md) for reusable components
- Check [Testing Guide](./testing.md) for comprehensive testing strategies 