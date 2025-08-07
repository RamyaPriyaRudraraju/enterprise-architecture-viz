# Enterprise Architecture Visualization

A modern React TypeScript application for visualizing and managing enterprise architecture with powerful tools and insights.

## Features

- 🏗️ **Interactive Architecture Diagrams** - Create and visualize system architecture using react-flow-renderer
- 📊 **Analytics Dashboard** - View system metrics and insights with recharts
- 📁 **Data Import/Export** - Upload and process architecture data from Excel files (xlsx)
- 🎨 **Modern UI** - Beautiful and responsive interface built with TailwindCSS
- 🔧 **TypeScript** - Full type safety and excellent developer experience
- ⚡ **Fast Development** - Powered by Vite for lightning-fast builds

## Tech Stack

- **React 18** - Modern React with hooks and concurrent features
- **TypeScript** - Type-safe development
- **Vite** - Next-generation frontend tooling
- **TailwindCSS** - Utility-first CSS framework
- **React Flow Renderer** - Interactive node-based diagrams
- **D3.js** - Data visualization and manipulation
- **Recharts** - Composable charting library
- **Lucide React** - Beautiful & consistent icons
- **XLSX** - Excel file processing

## Project Structure

```
src/
├── components/         # Reusable UI components
├── types/             # TypeScript type definitions
├── utils/             # Utility functions and helpers
├── hooks/             # Custom React hooks
├── services/          # API and data services
├── App.tsx            # Main application component
├── main.tsx           # Application entry point
└── index.css          # Global styles and TailwindCSS imports
```

## Prerequisites

Before running this project, make sure you have:

- Node.js (version 16 or higher)
- npm or yarn package manager

## Installation

1. **Navigate to the project directory:**
   ```bash
   cd enterprise-architecture-viz
   ```

2. **Install dependencies:**
   ```bash
   npm install
   # or
   yarn install
   ```

## Available Scripts

- `npm run dev` - Start development server (http://localhost:3000)
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint
- `npm run lint:fix` - Fix ESLint errors automatically
- `npm run format` - Format code with Prettier
- `npm run format:check` - Check code formatting
- `npm run type-check` - Run TypeScript type checking

## Development

1. **Start the development server:**
   ```bash
   npm run dev
   ```

2. **Open your browser and navigate to:**
   ```
   http://localhost:3000
   ```

The application will automatically reload when you make changes to the source code.

## Building for Production

1. **Create a production build:**
   ```bash
   npm run build
   ```

2. **Preview the production build:**
   ```bash
   npm run preview
   ```

The built files will be in the `dist` directory.

## Configuration

### TypeScript

The project uses strict TypeScript configuration with path mapping for clean imports:

- `@/*` - Maps to `src/*`
- `@/components/*` - Maps to `src/components/*`
- `@/types/*` - Maps to `src/types/*`
- `@/utils/*` - Maps to `src/utils/*`
- `@/hooks/*` - Maps to `src/hooks/*`
- `@/services/*` - Maps to `src/services/*`

### TailwindCSS

Custom theme configuration includes:
- Primary color palette (blue)
- Secondary color palette (gray)
- Custom fonts (Inter, JetBrains Mono)
- Custom animations (fade-in, slide-in)

### ESLint & Prettier

The project includes comprehensive linting and formatting rules:
- TypeScript ESLint rules
- React hooks rules
- Prettier integration with TailwindCSS plugin

## Usage

### Creating Architecture Diagrams

1. Use the "Architecture Diagram" card to start creating system visualizations
2. Add components with different types (service, database, API, etc.)
3. Connect components to show relationships and data flow
4. Use the auto-layout feature for organized diagrams

### Importing Data

1. Click on the "Import Data" card
2. Upload Excel files with architecture data
3. The application will parse and visualize the imported components

### Analytics

View system metrics and insights in the analytics dashboard:
- Total components count
- Active services status
- Data sources overview
- Dependency analysis

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## Code Quality

The project maintains high code quality through:
- TypeScript strict mode
- ESLint configuration
- Prettier formatting
- Pre-commit hooks (recommended)

## Browser Support

This application supports all modern browsers:
- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support and questions:
- Create an issue in the repository
- Check the documentation
- Review the existing codebase for examples 