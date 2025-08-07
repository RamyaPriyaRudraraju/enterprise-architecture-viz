import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  LucideActivity, 
  LucideZap, 
  LucideHardDrive, 
  LucideClock,
  LucideAlertTriangle,
  LucideCheckCircle,
  LucideX,
  LucideSettings,
  LucideBarChart3,
  LucideTrendingUp,
  LucideTrendingDown
} from 'lucide-react';

interface PerformanceMetrics {
  fps: number;
  memoryUsage: number;
  memoryLimit: number;
  renderTime: number;
  entityCount: number;
  visibleEntities: number;
  cpuUsage: number;
  networkLatency: number;
}

interface PerformanceAlert {
  id: string;
  type: 'WARNING' | 'ERROR' | 'INFO';
  message: string;
  timestamp: Date;
  metric: keyof PerformanceMetrics;
  value: number;
  threshold: number;
}

interface PerformanceMonitorProps {
  entityCount: number;
  visibleEntities: number;
  onOptimize?: () => void;
  className?: string;
}

const PerformanceMonitor: React.FC<PerformanceMonitorProps> = ({
  entityCount,
  visibleEntities,
  onOptimize,
  className = ''
}) => {
  const [metrics, setMetrics] = useState<PerformanceMetrics>({
    fps: 60,
    memoryUsage: 0,
    memoryLimit: 0,
    renderTime: 0,
    entityCount,
    visibleEntities,
    cpuUsage: 0,
    networkLatency: 0
  });

  const [alerts, setAlerts] = useState<PerformanceAlert[]>([]);
  const [isExpanded, setIsExpanded] = useState(false);
  const [showAlerts, setShowAlerts] = useState(false);

  const frameRef = useRef<number>();
  const lastFrameTime = useRef<number>(0);
  const frameCount = useRef<number>(0);
  const lastFpsUpdate = useRef<number>(0);
  const memoryInterval = useRef<NodeJS.Timeout | null>(null);

  // Performance thresholds
  const thresholds = {
    fps: { warning: 30, error: 15 },
    memoryUsage: { warning: 100, error: 200 }, // MB
    renderTime: { warning: 16, error: 33 }, // ms
    entityCount: { warning: 500, error: 1000 }
  };

  // Update FPS
  const updateFPS = useCallback(() => {
    const now = performance.now();
    const deltaTime = now - lastFrameTime.current;
    
    if (deltaTime > 0) {
      frameCount.current++;
      
      if (now - lastFpsUpdate.current >= 1000) {
        const fps = Math.round((frameCount.current * 1000) / (now - lastFpsUpdate.current));
        frameCount.current = 0;
        lastFpsUpdate.current = now;
        
        setMetrics(prev => ({ ...prev, fps }));
        
        // Check FPS alerts
        if (fps < thresholds.fps.error) {
          addAlert('ERROR', 'Low FPS detected', 'fps', fps, thresholds.fps.error);
        } else if (fps < thresholds.fps.warning) {
          addAlert('WARNING', 'FPS below optimal', 'fps', fps, thresholds.fps.warning);
        }
      }
    }
    
    lastFrameTime.current = now;
    frameRef.current = requestAnimationFrame(updateFPS);
  }, []);

  // Update memory usage
  const updateMemoryUsage = useCallback(() => {
    if ('memory' in performance) {
      const memory = (performance as any).memory;
      const memoryUsage = memory.usedJSHeapSize / 1024 / 1024; // MB
      const memoryLimit = memory.jsHeapSizeLimit / 1024 / 1024; // MB
      
      setMetrics(prev => ({ 
        ...prev, 
        memoryUsage,
        memoryLimit
      }));
      
      // Check memory alerts
      if (memoryUsage > thresholds.memoryUsage.error) {
        addAlert('ERROR', 'High memory usage', 'memoryUsage', memoryUsage, thresholds.memoryUsage.error);
      } else if (memoryUsage > thresholds.memoryUsage.warning) {
        addAlert('WARNING', 'Memory usage elevated', 'memoryUsage', memoryUsage, thresholds.memoryUsage.warning);
      }
    }
  }, []);

  // Add performance alert
  const addAlert = useCallback((type: 'WARNING' | 'ERROR' | 'INFO', message: string, metric: keyof PerformanceMetrics, value: number, threshold: number) => {
    const alert: PerformanceAlert = {
      id: `${metric}-${Date.now()}`,
      type,
      message,
      timestamp: new Date(),
      metric,
      value,
      threshold
    };
    
    setAlerts(prev => {
      const filtered = prev.filter(a => a.metric !== metric || a.type !== type);
      return [...filtered, alert].slice(-10); // Keep last 10 alerts
    });
  }, []);

  // Clear alerts
  const clearAlerts = useCallback(() => {
    setAlerts([]);
  }, []);

  // Get performance status
  const getPerformanceStatus = useCallback(() => {
    const errorCount = alerts.filter(a => a.type === 'ERROR').length;
    const warningCount = alerts.filter(a => a.type === 'WARNING').length;
    
    if (errorCount > 0) return 'ERROR';
    if (warningCount > 0) return 'WARNING';
    return 'GOOD';
  }, [alerts]);

  // Start monitoring
  useEffect(() => {
    frameRef.current = requestAnimationFrame(updateFPS);
    memoryInterval.current = setInterval(updateMemoryUsage, 1000);
    
    return () => {
      if (frameRef.current) {
        cancelAnimationFrame(frameRef.current);
      }
      if (memoryInterval.current) {
        clearInterval(memoryInterval.current);
      }
    };
  }, [updateFPS, updateMemoryUsage]);

  // Update entity counts
  useEffect(() => {
    setMetrics(prev => ({ 
      ...prev, 
      entityCount,
      visibleEntities
    }));
    
    // Check entity count alerts
    if (entityCount > thresholds.entityCount.error) {
      addAlert('ERROR', 'Too many entities', 'entityCount', entityCount, thresholds.entityCount.error);
    } else if (entityCount > thresholds.entityCount.warning) {
      addAlert('WARNING', 'Large dataset detected', 'entityCount', entityCount, thresholds.entityCount.warning);
    }
  }, [entityCount, visibleEntities, addAlert]);

  const status = getPerformanceStatus();
  const alertCount = alerts.length;

  return (
    <div className={`performance-monitor ${className}`}>
      {/* Compact Monitor */}
      <div className="fixed top-4 right-4 z-50">
        <div className={`p-3 rounded-lg shadow-lg border transition-colors ${
          status === 'ERROR' ? 'bg-red-100 border-red-300' :
          status === 'WARNING' ? 'bg-yellow-100 border-yellow-300' :
          'bg-green-100 border-green-300'
        }`}>
          <div className="flex items-center gap-3">
            <div className={`w-3 h-3 rounded-full ${
              status === 'ERROR' ? 'bg-red-500' :
              status === 'WARNING' ? 'bg-yellow-500' :
              'bg-green-500'
            }`} />
            
            <div className="flex items-center gap-4 text-sm">
              <div className="flex items-center gap-1">
                <LucideZap className="w-4 h-4" />
                <span>{metrics.fps} FPS</span>
              </div>
              
              <div className="flex items-center gap-1">
                <LucideHardDrive className="w-4 h-4" />
                <span>{metrics.memoryUsage.toFixed(1)} MB</span>
              </div>
              
              <div className="flex items-center gap-1">
                <LucideBarChart3 className="w-4 h-4" />
                <span>{visibleEntities}/{entityCount}</span>
              </div>
            </div>
            
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="p-1 hover:bg-black hover:bg-opacity-10 rounded"
            >
              <LucideActivity className="w-4 h-4" />
            </button>
            
            {alertCount > 0 && (
              <button
                onClick={() => setShowAlerts(!showAlerts)}
                className={`px-2 py-1 rounded text-xs ${
                  alerts.some(a => a.type === 'ERROR') ? 'bg-red-500 text-white' :
                  'bg-yellow-500 text-white'
                }`}
              >
                {alertCount}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Expanded Monitor */}
      {isExpanded && (
        <div className="fixed top-16 right-4 z-50 bg-white rounded-lg shadow-lg p-4 border min-w-80">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold">Performance Monitor</h3>
            <button
              onClick={() => setIsExpanded(false)}
              className="p-1 hover:bg-gray-100 rounded"
            >
              <LucideX className="w-4 h-4" />
            </button>
          </div>

          {/* Metrics Grid */}
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">FPS</span>
                <span className={`text-sm ${
                  metrics.fps < thresholds.fps.error ? 'text-red-600' :
                  metrics.fps < thresholds.fps.warning ? 'text-yellow-600' :
                  'text-green-600'
                }`}>
                  {metrics.fps}
                </span>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Memory</span>
                <span className={`text-sm ${
                  metrics.memoryUsage > thresholds.memoryUsage.error ? 'text-red-600' :
                  metrics.memoryUsage > thresholds.memoryUsage.warning ? 'text-yellow-600' :
                  'text-green-600'
                }`}>
                  {metrics.memoryUsage.toFixed(1)} MB
                </span>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Entities</span>
                <span className={`text-sm ${
                  entityCount > thresholds.entityCount.error ? 'text-red-600' :
                  entityCount > thresholds.entityCount.warning ? 'text-yellow-600' :
                  'text-green-600'
                }`}>
                  {visibleEntities}/{entityCount}
                </span>
              </div>
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Render Time</span>
                <span className="text-sm">{metrics.renderTime.toFixed(2)}ms</span>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Memory Limit</span>
                <span className="text-sm">{metrics.memoryLimit.toFixed(1)} MB</span>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">CPU Usage</span>
                <span className="text-sm">{metrics.cpuUsage.toFixed(1)}%</span>
              </div>
            </div>
          </div>

          {/* Performance Bar */}
          <div className="mb-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">Performance</span>
              <span className={`text-xs px-2 py-1 rounded ${
                status === 'ERROR' ? 'bg-red-100 text-red-800' :
                status === 'WARNING' ? 'bg-yellow-100 text-yellow-800' :
                'bg-green-100 text-green-800'
              }`}>
                {status}
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className={`h-2 rounded-full transition-all duration-300 ${
                  status === 'ERROR' ? 'bg-red-500' :
                  status === 'WARNING' ? 'bg-yellow-500' :
                  'bg-green-500'
                }`}
                style={{ 
                  width: `${Math.min(100, (metrics.fps / 60) * 100)}%` 
                }}
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-2">
            <button
              onClick={onOptimize}
              className="flex-1 px-3 py-2 bg-blue-600 text-white rounded text-sm hover:bg-blue-700"
            >
              Optimize
            </button>
            <button
              onClick={clearAlerts}
              className="px-3 py-2 border border-gray-300 rounded text-sm hover:bg-gray-50"
            >
              Clear Alerts
            </button>
          </div>
        </div>
      )}

      {/* Alerts Panel */}
      {showAlerts && alerts.length > 0 && (
        <div className="fixed top-16 right-4 z-50 bg-white rounded-lg shadow-lg p-4 border min-w-80 max-h-96 overflow-y-auto">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold">Performance Alerts</h3>
            <button
              onClick={() => setShowAlerts(false)}
              className="p-1 hover:bg-gray-100 rounded"
            >
              <LucideX className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-3">
            {alerts.map((alert) => (
              <div
                key={alert.id}
                className={`p-3 rounded border ${
                  alert.type === 'ERROR' ? 'bg-red-50 border-red-200' :
                  alert.type === 'WARNING' ? 'bg-yellow-50 border-yellow-200' :
                  'bg-blue-50 border-blue-200'
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  {alert.type === 'ERROR' ? (
                    <LucideAlertTriangle className="w-4 h-4 text-red-600" />
                  ) : alert.type === 'WARNING' ? (
                    <LucideAlertTriangle className="w-4 h-4 text-yellow-600" />
                  ) : (
                    <LucideCheckCircle className="w-4 h-4 text-blue-600" />
                  )}
                  <span className={`text-sm font-medium ${
                    alert.type === 'ERROR' ? 'text-red-800' :
                    alert.type === 'WARNING' ? 'text-yellow-800' :
                    'text-blue-800'
                  }`}>
                    {alert.type}
                  </span>
                </div>
                <p className="text-sm mb-2">{alert.message}</p>
                <div className="flex items-center justify-between text-xs text-gray-600">
                  <span>{alert.metric}: {alert.value}</span>
                  <span>{alert.timestamp.toLocaleTimeString()}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default PerformanceMonitor; 