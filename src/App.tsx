import React, { useEffect } from 'react';
import { Layout } from './components/Layout';
import { AppProvider } from './contexts/AppContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ExcelParserService } from './services/excelParser';
import './index.css';

const App: React.FC = () => {
  console.log('App component rendering');
  
  // Add global error handler
  useEffect(() => {
    const handleGlobalError = (event: ErrorEvent) => {
      console.error('Global error caught:', event.error);
      // Prevent the error from crashing the app
      event.preventDefault();
    };

    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      console.error('Unhandled promise rejection:', event.reason);
      // Prevent the error from crashing the app
      event.preventDefault();
    };

    window.addEventListener('error', handleGlobalError);
    window.addEventListener('unhandledrejection', handleUnhandledRejection);

    return () => {
      window.removeEventListener('error', handleGlobalError);
      window.removeEventListener('unhandledrejection', handleUnhandledRejection);
    };
  }, []);
  
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <AppProvider>
          <Layout />
        </AppProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
};

export default App; 