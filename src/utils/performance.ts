// Performance monitoring utilities
export interface PerformanceMetrics {
  loadTime: number;
  firstContentfulPaint: number;
  largestContentfulPaint: number;
  firstInputDelay: number;
  cumulativeLayoutShift: number;
  timeToInteractive: number;
  domContentLoaded: number;
  windowLoad: number;
}

// Use the built-in PerformanceObserver type

class PerformanceMonitor {
  private metrics: PerformanceMetrics = {
    loadTime: 0,
    firstContentfulPaint: 0,
    largestContentfulPaint: 0,
    firstInputDelay: 0,
    cumulativeLayoutShift: 0,
    timeToInteractive: 0,
    domContentLoaded: 0,
    windowLoad: 0,
  };

  private observers: PerformanceObserver[] = [];
  private isMonitoring = false;

  constructor() {
    this.initializeMetrics();
  }

  private initializeMetrics(): void {
    // Navigation timing
    if ('performance' in window) {
      const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
      if (navigation) {
        this.metrics.loadTime = navigation.loadEventEnd - navigation.loadEventStart;
        this.metrics.domContentLoaded = navigation.domContentLoadedEventEnd - navigation.domContentLoadedEventStart;
        this.metrics.windowLoad = navigation.loadEventEnd - navigation.loadEventStart;
      }
    }
  }

  public startMonitoring(): void {
    if (this.isMonitoring) return;
    this.isMonitoring = true;

    // First Contentful Paint
    this.observePaintTiming();
    
    // Largest Contentful Paint
    this.observeLCP();
    
    // First Input Delay
    this.observeFID();
    
    // Cumulative Layout Shift
    this.observeCLS();
    
    // Time to Interactive
    this.observeTTI();
  }

  private observePaintTiming(): void {
    if ('PerformanceObserver' in window) {
      try {
        const observer = new PerformanceObserver((list) => {
          const entries = list.getEntries();
          entries.forEach((entry) => {
            if (entry.name === 'first-contentful-paint') {
              this.metrics.firstContentfulPaint = entry.startTime;
              this.reportMetric('FCP', entry.startTime);
            }
          });
        });
        
        observer.observe({ entryTypes: ['paint'] });
        this.observers.push(observer);
      } catch (error) {
        console.warn('PerformanceObserver not supported for paint timing');
      }
    }
  }

  private observeLCP(): void {
    if ('PerformanceObserver' in window) {
      try {
        const observer = new PerformanceObserver((list) => {
          const entries = list.getEntries();
          const lastEntry = entries[entries.length - 1];
          this.metrics.largestContentfulPaint = lastEntry.startTime;
          this.reportMetric('LCP', lastEntry.startTime);
        });
        
        observer.observe({ entryTypes: ['largest-contentful-paint'] });
        this.observers.push(observer);
      } catch (error) {
        console.warn('PerformanceObserver not supported for LCP');
      }
    }
  }

  private observeFID(): void {
    if ('PerformanceObserver' in window) {
      try {
        const observer = new PerformanceObserver((list) => {
          const entries = list.getEntries();
          entries.forEach((entry: any) => {
            this.metrics.firstInputDelay = (entry as any).processingStart - entry.startTime;
            this.reportMetric('FID', this.metrics.firstInputDelay);
          });
        });
        
        observer.observe({ entryTypes: ['first-input'] });
        this.observers.push(observer);
      } catch (error) {
        console.warn('PerformanceObserver not supported for FID');
      }
    }
  }

  private observeCLS(): void {
    if ('PerformanceObserver' in window) {
      try {
        let clsValue = 0;
        const observer = new PerformanceObserver((list) => {
          const entries = list.getEntries();
          entries.forEach((entry: any) => {
            if (!entry.hadRecentInput) {
              clsValue += entry.value;
              this.metrics.cumulativeLayoutShift = clsValue;
              this.reportMetric('CLS', clsValue);
            }
          });
        });
        
        observer.observe({ entryTypes: ['layout-shift'] });
        this.observers.push(observer);
      } catch (error) {
        console.warn('PerformanceObserver not supported for CLS');
      }
    }
  }

  private observeTTI(): void {
    // Time to Interactive calculation
    if ('performance' in window) {
      const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
      if (navigation) {
        this.metrics.timeToInteractive = navigation.domInteractive - navigation.fetchStart;
        this.reportMetric('TTI', this.metrics.timeToInteractive);
      }
    }
  }

  private reportMetric(name: string, value: number): void {
    // Send to analytics service
    if (import.meta.env.VITE_PERFORMANCE_MONITORING === 'true') {
      this.sendToAnalytics(name, value);
    }
    
    // Log to console in development
    if (import.meta.env.DEV) {
      console.log(`Performance Metric - ${name}: ${value.toFixed(2)}ms`);
    }
  }

  private sendToAnalytics(name: string, value: number): void {
    // Send to Google Analytics
    if (window.gtag) {
      window.gtag('event', 'performance_metric', {
        metric_name: name,
        metric_value: value,
        custom_map: {
          metric_name: 'metric_name',
          metric_value: 'metric_value',
        },
      });
    }

    // Send to Sentry
    if (window.Sentry) {
      window.Sentry.addBreadcrumb({
        category: 'performance',
        message: `${name}: ${value.toFixed(2)}ms`,
        level: 'info',
      });
    }
  }

  public getMetrics(): PerformanceMetrics {
    return { ...this.metrics };
  }

  public stopMonitoring(): void {
    this.isMonitoring = false;
    this.observers.forEach(observer => observer.disconnect());
    this.observers = [];
  }

  public measureCustomMetric(name: string, startTime: number): number {
    const duration = performance.now() - startTime;
    this.reportMetric(name, duration);
    return duration;
  }

  public startCustomMeasurement(name: string): () => number {
    const startTime = performance.now();
    return () => this.measureCustomMetric(name, startTime);
  }
}

// Memory monitoring
export class MemoryMonitor {
  public getMemoryUsage(): { used: number; total: number; percentage: number } {
    if ('memory' in performance) {
      const memory = (performance as any).memory;
      return {
        used: memory.usedJSHeapSize,
        total: memory.totalJSHeapSize,
        percentage: (memory.usedJSHeapSize / memory.totalJSHeapSize) * 100,
      };
    }
    return { used: 0, total: 0, percentage: 0 };
  }

  public checkMemoryLeak(): void {
    const memory = this.getMemoryUsage();
    if (memory.percentage > 80) {
      console.warn('High memory usage detected:', memory.percentage.toFixed(2) + '%');
      
      if (window.Sentry) {
        window.Sentry.captureMessage('High memory usage detected', {
          level: 'warning',
          extra: memory,
        });
      }
    }
  }
}

// Network monitoring
export class NetworkMonitor {
  public measureNetworkSpeed(): Promise<number> {
    return new Promise((resolve) => {
      const startTime = performance.now();
      fetch('/api/health', { method: 'HEAD' })
        .then(() => {
          const duration = performance.now() - startTime;
          resolve(duration);
        })
        .catch(() => {
          resolve(-1); // Network error
        });
    });
  }

  public getConnectionInfo(): any {
    if ('connection' in navigator) {
      return (navigator as any).connection;
    }
    return null;
  }
}

// Bundle size monitoring
export class BundleMonitor {
  public getBundleSize(): void {
    if ('performance' in window) {
      const resources = performance.getEntriesByType('resource');
      const jsResources = resources.filter(resource => 
        resource.name.endsWith('.js') || resource.name.endsWith('.mjs')
      );
      
      const totalSize = jsResources.reduce((total, resource) => {
        return total + (resource as any).transferSize || 0;
      }, 0);

      console.log('Total JS bundle size:', (totalSize / 1024 / 1024).toFixed(2), 'MB');
      
      if (window.gtag) {
        window.gtag('event', 'bundle_size', {
          bundle_size_mb: totalSize / 1024 / 1024,
        });
      }
    }
  }
}

// Export singleton instances
export const performanceMonitor = new PerformanceMonitor();
export const memoryMonitor = new MemoryMonitor();
export const networkMonitor = new NetworkMonitor();
export const bundleMonitor = new BundleMonitor();

// Global performance monitoring
export const initializePerformanceMonitoring = (): void => {
  if (import.meta.env.VITE_PERFORMANCE_MONITORING === 'true') {
    performanceMonitor.startMonitoring();
    
    // Monitor memory usage periodically
    setInterval(() => {
      memoryMonitor.checkMemoryLeak();
    }, 30000); // Every 30 seconds
    
    // Monitor network speed periodically
    setInterval(() => {
      networkMonitor.measureNetworkSpeed().then(speed => {
        if (speed > 0) {
          console.log('Network speed:', speed.toFixed(2), 'ms');
        }
      });
    }, 60000); // Every minute
    
    // Get bundle size on load
    window.addEventListener('load', () => {
      bundleMonitor.getBundleSize();
    });
  }
};

// Declare global types
declare global {
  interface Window {
    gtag?: (...args: any[]) => void;
    Sentry?: any;
  }
} 