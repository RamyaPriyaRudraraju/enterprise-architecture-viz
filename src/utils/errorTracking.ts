// Error tracking and logging utilities
export interface ErrorInfo {
  message: string;
  stack?: string;
  componentStack?: string;
  userId?: string;
  sessionId?: string;
  url?: string;
  userAgent?: string;
  timestamp: Date;
  level: 'error' | 'warning' | 'info' | 'debug';
  category: 'javascript' | 'react' | 'api' | 'network' | 'performance' | 'security';
  metadata?: Record<string, any>;
}

export interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
  errorInfo?: React.ErrorInfo;
}

class ErrorTracker {
  private isInitialized = false;
  private sessionId: string;
  private userId?: string;

  constructor() {
    this.sessionId = this.generateSessionId();
    this.initializeErrorTracking();
  }

  private generateSessionId(): string {
    return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
  }

  private initializeErrorTracking(): void {
    if (import.meta.env.VITE_ERROR_TRACKING === 'true') {
      this.initializeSentry();
      this.setupGlobalErrorHandlers();
      this.setupUnhandledRejectionHandler();
      this.setupNetworkErrorHandler();
      this.isInitialized = true;
    }
  }

  private initializeSentry(): void {
    if (import.meta.env.VITE_SENTRY_DSN && window.Sentry) {
      try {
        window.Sentry.init({
          dsn: import.meta.env.VITE_SENTRY_DSN,
          environment: import.meta.env.VITE_NODE_ENV || 'development',
          release: import.meta.env.VITE_APP_VERSION || '1.0.0',
          integrations: [
            new window.Sentry.BrowserTracing({
              tracePropagationTargets: ['localhost', 'your-domain.com'],
            }),
            new window.Sentry.Replay({
              maskAllText: false,
              blockAllMedia: false,
            }),
          ],
          tracesSampleRate: 0.1,
          replaysSessionSampleRate: 0.1,
          replaysOnErrorSampleRate: 1.0,
          beforeSend: (event: any) => {
            // Add custom context
            event.extra = {
              ...event.extra,
              sessionId: this.sessionId,
              userId: this.userId,
              url: window.location.href,
              userAgent: navigator.userAgent,
            };
            return event;
          },
        });
      } catch (error) {
        console.warn('Failed to initialize Sentry:', error);
      }
    }
  }

  private setupGlobalErrorHandlers(): void {
    // Global error handler
    window.addEventListener('error', (event) => {
      this.captureError({
        message: event.message,
        stack: event.error?.stack,
        category: 'javascript',
        level: 'error',
        url: event.filename,
        // lineNumber: event.lineno, // Removed due to type incompatibility
        // columnNumber: event.colno, // Removed due to type incompatibility
      });
    });

    // Unhandled promise rejections
    window.addEventListener('unhandledrejection', (event) => {
      this.captureError({
        message: event.reason?.message || 'Unhandled Promise Rejection',
        stack: event.reason?.stack,
        category: 'javascript',
        level: 'error',
        metadata: { reason: event.reason },
      });
    });
  }

  private setupUnhandledRejectionHandler(): void {
    window.addEventListener('unhandledrejection', (event) => {
      this.captureError({
        message: 'Unhandled Promise Rejection',
        stack: event.reason?.stack,
        category: 'javascript',
        level: 'error',
        metadata: { reason: event.reason },
      });
    });
  }

  private setupNetworkErrorHandler(): void {
    // Intercept fetch requests for error tracking
    const originalFetch = window.fetch;
    window.fetch = async (...args) => {
      const startTime = performance.now();
      try {
        const response = await originalFetch(...args);
        
        if (!response.ok) {
          this.captureError({
            message: `HTTP ${response.status}: ${response.statusText}`,
            category: 'network',
            level: 'error',
            metadata: {
              url: args[0] as string,
              status: response.status,
              statusText: response.statusText,
              duration: performance.now() - startTime,
            },
          });
        }
        
        return response;
      } catch (error) {
        this.captureError({
          message: 'Network request failed',
          stack: error instanceof Error ? error.stack : undefined,
          category: 'network',
          level: 'error',
          metadata: {
            url: args[0] as string,
            duration: performance.now() - startTime,
            error: error,
          },
        });
        throw error;
      }
    };
  }

  public captureError(errorInfo: Partial<ErrorInfo>): void {
    const fullErrorInfo: ErrorInfo = {
      message: errorInfo.message || 'Unknown error',
      stack: errorInfo.stack,
      componentStack: errorInfo.componentStack,
      userId: this.userId,
      sessionId: this.sessionId,
      url: window.location.href,
      userAgent: navigator.userAgent,
      timestamp: new Date(),
      level: errorInfo.level || 'error',
      category: errorInfo.category || 'javascript',
      metadata: errorInfo.metadata,
    };

    // Log to console in development
    if (import.meta.env.DEV) {
      console.error('Error captured:', fullErrorInfo);
    }

    // Send to Sentry
    if (this.isInitialized && window.Sentry) {
      try {
        window.Sentry.captureException(new Error(fullErrorInfo.message), {
          extra: fullErrorInfo,
          tags: {
            category: fullErrorInfo.category,
            level: fullErrorInfo.level,
            sessionId: fullErrorInfo.sessionId,
          },
        });
      } catch (error) {
        console.warn('Failed to send error to Sentry:', error);
      }
    }

    // Send to analytics
    if (window.gtag) {
      window.gtag('event', 'exception', {
        description: fullErrorInfo.message,
        fatal: fullErrorInfo.level === 'error',
        custom_map: {
          description: 'description',
          fatal: 'fatal',
        },
      });
    }

    // Store locally for offline analysis
    this.storeErrorLocally(fullErrorInfo);
  }

  private storeErrorLocally(errorInfo: ErrorInfo): void {
    try {
      const storedErrors = JSON.parse(localStorage.getItem('app_errors') || '[]');
      storedErrors.push(errorInfo);
      
      // Keep only last 100 errors
      if (storedErrors.length > 100) {
        storedErrors.splice(0, storedErrors.length - 100);
      }
      
      localStorage.setItem('app_errors', JSON.stringify(storedErrors));
    } catch (error) {
      console.warn('Failed to store error locally:', error);
    }
  }

  public setUser(userId: string, userInfo?: Record<string, any>): void {
    this.userId = userId;
    
    if (window.Sentry) {
      window.Sentry.setUser({
        id: userId,
        ...userInfo,
      });
    }
  }

  public addBreadcrumb(message: string, category: string, data?: Record<string, any>): void {
    if (window.Sentry) {
      window.Sentry.addBreadcrumb({
        message,
        category,
        data,
        level: 'info',
      });
    }
  }

  public captureMessage(message: string, level: 'error' | 'warning' | 'info' = 'info'): void {
    if (window.Sentry) {
      window.Sentry.captureMessage(message, level);
    }
  }

  public getStoredErrors(): ErrorInfo[] {
    try {
      return JSON.parse(localStorage.getItem('app_errors') || '[]');
    } catch {
      return [];
    }
  }

  public clearStoredErrors(): void {
    localStorage.removeItem('app_errors');
  }
}

// React Error Boundary Hook
export const useErrorBoundary = () => {
  const [errorState, setErrorState] = React.useState<ErrorBoundaryState>({
    hasError: false,
  });

  const handleError = React.useCallback((error: Error, errorInfo: React.ErrorInfo) => {
    errorTracker.captureError({
      message: error.message,
      stack: error.stack,
      componentStack: errorInfo.componentStack || undefined,
      category: 'react',
      level: 'error',
    });

    setErrorState({
      hasError: true,
      error,
      errorInfo,
    });
  }, []);

  const resetError = React.useCallback(() => {
    setErrorState({
      hasError: false,
    });
  }, []);

  return {
    errorState,
    handleError,
    resetError,
  };
};

// API Error Handler
export class APIErrorHandler {
  public static handleAPIError(error: any, endpoint: string): void {
    const errorInfo: Partial<ErrorInfo> = {
      message: error.message || 'API request failed',
      stack: error.stack,
      category: 'api',
      level: 'error',
      metadata: {
        endpoint,
        status: error.status,
        statusText: error.statusText,
        response: error.response,
      },
    };

    errorTracker.captureError(errorInfo);
  }

  public static async withErrorHandling<T>(
    apiCall: () => Promise<T>,
    endpoint: string
  ): Promise<T> {
    try {
      return await apiCall();
    } catch (error) {
      this.handleAPIError(error, endpoint);
      throw error;
    }
  }
}

// Security Error Handler
export class SecurityErrorHandler {
  public static handleSecurityViolation(violation: {
    type: string;
    message: string;
    details?: any;
  }): void {
    errorTracker.captureError({
      message: `Security violation: ${violation.message}`,
      category: 'security',
      level: 'error',
      metadata: {
        violationType: violation.type,
        details: violation.details,
      },
    });
  }

  public static validateInput(input: any, type: string): boolean {
    // Basic input validation
    if (typeof input === 'string' && input.length > 10000) {
      this.handleSecurityViolation({
        type: 'input_validation',
        message: 'Input too long',
        details: { inputType: type, length: input.length },
      });
      return false;
    }

    // XSS prevention
    if (typeof input === 'string' && /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi.test(input)) {
      this.handleSecurityViolation({
        type: 'xss_attempt',
        message: 'Potential XSS attack detected',
        details: { inputType: type },
      });
      return false;
    }

    return true;
  }
}

// Performance Error Handler
export class PerformanceErrorHandler {
  public static handlePerformanceIssue(issue: {
    type: string;
    message: string;
    duration?: number;
    threshold?: number;
  }): void {
    errorTracker.captureError({
      message: `Performance issue: ${issue.message}`,
      category: 'performance',
      level: 'warning',
      metadata: {
        issueType: issue.type,
        duration: issue.duration,
        threshold: issue.threshold,
      },
    });
  }

  public static checkPerformanceThreshold(duration: number, threshold: number, operation: string): void {
    if (duration > threshold) {
      this.handlePerformanceIssue({
        type: 'slow_operation',
        message: `Operation ${operation} took too long`,
        duration,
        threshold,
      });
    }
  }
}

// Export singleton instance
export const errorTracker = new ErrorTracker();

// Declare global types
declare global {
  interface Window {
    Sentry?: any;
    gtag?: (...args: any[]) => void;
  }
}

// React import for hooks
import React from 'react'; 