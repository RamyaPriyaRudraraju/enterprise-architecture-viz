import React, { useEffect, useRef } from 'react';
import { useUIContext } from '@/context/UIContext';

interface AccessibilityEnhancerProps {
  children: React.ReactNode;
}

export const AccessibilityEnhancer: React.FC<AccessibilityEnhancerProps> = ({ children }) => {
  const { state } = useUIContext();
  const skipLinkRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    // Announce important state changes to screen readers
    if (state.notification) {
      const announcement = document.createElement('div');
      announcement.setAttribute('aria-live', 'polite');
      announcement.setAttribute('aria-atomic', 'true');
      announcement.className = 'sr-only';
      announcement.textContent = state.notification.message;
      document.body.appendChild(announcement);
      
      setTimeout(() => {
        document.body.removeChild(announcement);
      }, 1000);
    }
  }, [state.notification]);

  useEffect(() => {
    // Handle keyboard navigation for modals
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && state.modal) {
        // Close modal logic would be implemented here
        console.log('Close modal on escape');
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [state.modal]);

  const handleSkipToContent = () => {
    const mainContent = document.querySelector('main, [role="main"]') as HTMLElement;
    if (mainContent) {
      mainContent.focus();
    }
  };

  return (
    <>
      {/* Skip to content link for keyboard users */}
      <a
        ref={skipLinkRef}
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 bg-blue-600 text-white px-4 py-2 rounded z-50"
        onClick={handleSkipToContent}
      >
        Skip to main content
      </a>

      {/* Screen reader announcements */}
      <div aria-live="polite" aria-atomic="true" className="sr-only">
        {state.loading && 'Loading...'}
        {state.error && `Error: ${state.error}`}
      </div>

      {/* Main content wrapper with proper ARIA */}
      <div
        id="main-content"
        role="main"
        aria-label="Enterprise Architecture Visualization"
        tabIndex={-1}
      >
        {children}
      </div>

      {/* Focus trap for modals */}
      {state.modal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-title"
          className="focus-trap"
        >
          {/* Modal content would be rendered here */}
        </div>
      )}
    </>
  );
};

export default AccessibilityEnhancer; 