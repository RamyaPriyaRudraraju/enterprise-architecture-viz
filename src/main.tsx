import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Initialize basic features
const initializeBasicFeatures = () => {
  // Initialize performance monitoring if available
  if (typeof window !== 'undefined') {
    // Basic performance monitoring
    window.addEventListener('load', () => {
      console.log('Application loaded successfully');
    });

    // Basic error handling
    window.addEventListener('error', (event) => {
      console.error('Application error:', event.error);
      console.error('Error details:', {
        message: event.message,
        filename: event.filename,
        lineno: event.lineno,
        colno: event.colno,
        error: event.error
      });
    });

    // Basic unhandled promise rejection handling
    window.addEventListener('unhandledrejection', (event) => {
      console.error('Unhandled promise rejection:', event.reason);
    });

    // Add React error boundary logging
    console.log('React version:', React.version);
    console.log('DOM ready, attempting to render app...');
  }
};

// Initialize basic features
initializeBasicFeatures();

// Render the app with error boundary
try {
  const rootElement = document.getElementById('root');
  if (!rootElement) {
    throw new Error('Root element not found');
  }
  
  console.log('Root element found, creating React root...');
  const root = ReactDOM.createRoot(rootElement);
  
  console.log('Rendering App component...');
  root.render(
    <React.StrictMode>
      <App />
    </React.StrictMode>,
  );
  
  console.log('App rendered successfully');
} catch (error) {
  console.error('Failed to render app:', error);
} 