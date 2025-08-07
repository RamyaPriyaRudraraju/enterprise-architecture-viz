import React, { useState, useEffect, useCallback } from 'react';
import { 
  LucideActivity, 
  LucideCheck, 
  LucideAlertCircle,
  LucideClock,
  LucideZap,
  LucideBarChart3,
  LucideTrendingUp,
  LucideTrendingDown,
  LucidePause,
  LucidePlay,
  LucideX,
  LucideRefreshCw,
  LucideDownload,
  LucideUpload,
  LucideDatabase,
  LucideFileText,
  LucideImage,
  LucideCode
} from 'lucide-react';

interface ProgressState {
  isVisible: boolean;
  type: 'upload' | 'download' | 'processing' | 'export' | 'import' | 'sync';
  title: string;
  description: string;
  progress: number;
  status: 'pending' | 'loading' | 'completed' | 'error' | 'paused';
  startTime: number;
  estimatedTime: number;
  speed: number;
  totalSize: number;
  processedSize: number;
  error?: string;
}

interface ProgressMetrics {
  averageSpeed: number;
  timeRemaining: number;
  completionRate: number;
  efficiency: number;
}

interface ProgressIndicatorProps {
  state: ProgressState;
  onPause?: () => void;
  onResume?: () => void;
  onCancel?: () => void;
  onRetry?: () => void;
  className?: string;
}

const ProgressIndicator: React.FC<ProgressIndicatorProps> = ({
  state,
  onPause,
  onResume,
  onCancel,
  onRetry,
  className = ''
}) => {
  const [metrics, setMetrics] = useState<ProgressMetrics>({
    averageSpeed: 0,
    timeRemaining: 0,
    completionRate: 0,
    efficiency: 0
  });

  const [showDetails, setShowDetails] = useState(false);

  // Calculate metrics
  useEffect(() => {
    if (state.status === 'loading') {
      const elapsed = Date.now() - state.startTime;
      const averageSpeed = state.processedSize / (elapsed / 1000); // bytes per second
      const remainingSize = state.totalSize - state.processedSize;
      const timeRemaining = averageSpeed > 0 ? remainingSize / averageSpeed : 0;
      const completionRate = (state.progress / 100) * 100;
      const efficiency = (state.processedSize / state.totalSize) * 100;

      setMetrics({
        averageSpeed,
        timeRemaining,
        completionRate,
        efficiency
      });
    }
  }, [state]);

  // Format file size
  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // Format speed
  const formatSpeed = (bytesPerSecond: number): string => {
    return formatFileSize(bytesPerSecond) + '/s';
  };

  // Format time
  const formatTime = (seconds: number): string => {
    if (seconds < 60) return `${Math.round(seconds)}s`;
    if (seconds < 3600) return `${Math.round(seconds / 60)}m ${Math.round(seconds % 60)}s`;
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.round((seconds % 3600) / 60);
    return `${hours}h ${minutes}m`;
  };

  // Get type icon
  const getTypeIcon = () => {
    switch (state.type) {
      case 'upload':
        return <LucideUpload className="w-5 h-5" />;
      case 'download':
        return <LucideDownload className="w-5 h-5" />;
      case 'processing':
        return <LucideActivity className="w-5 h-5" />;
      case 'export':
        return <LucideFileText className="w-5 h-5" />;
      case 'import':
        return <LucideDatabase className="w-5 h-5" />;
      case 'sync':
        return <LucideRefreshCw className="w-5 h-5" />;
      default:
        return <LucideActivity className="w-5 h-5" />;
    }
  };

  // Get status color
  const getStatusColor = () => {
    switch (state.status) {
      case 'completed':
        return 'text-green-600 bg-green-100 border-green-200';
      case 'error':
        return 'text-red-600 bg-red-100 border-red-200';
      case 'paused':
        return 'text-yellow-600 bg-yellow-100 border-yellow-200';
      default:
        return 'text-blue-600 bg-blue-100 border-blue-200';
    }
  };

  if (!state.isVisible) return null;

  return (
    <div className={`progress-indicator ${className}`}>
      {/* Main Progress Bar */}
      <div className="fixed bottom-4 right-4 z-50 bg-white rounded-lg shadow-lg border p-4 min-w-80">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-3">
            {getTypeIcon()}
            <div>
              <h4 className="font-medium text-sm">{state.title}</h4>
              <p className="text-xs text-gray-600">{state.description}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {state.status === 'loading' && (
              <button
                onClick={onPause}
                className="p-1 hover:bg-gray-100 rounded"
                title="Pause"
              >
                <LucidePause className="w-4 h-4" />
              </button>
            )}
            {state.status === 'paused' && (
              <button
                onClick={onResume}
                className="p-1 hover:bg-gray-100 rounded"
                title="Resume"
              >
                <LucidePlay className="w-4 h-4" />
              </button>
            )}
            <button
              onClick={() => setShowDetails(!showDetails)}
              className="p-1 hover:bg-gray-100 rounded"
              title="Toggle Details"
            >
              <LucideBarChart3 className="w-4 h-4" />
            </button>
            <button
              onClick={onCancel}
              className="p-1 hover:bg-gray-100 rounded"
              title="Cancel"
            >
              <LucideX className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mb-3">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs text-gray-600">Progress</span>
            <span className="text-xs font-medium">{Math.round(state.progress)}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className={`h-2 rounded-full transition-all duration-300 ${
                state.status === 'completed' ? 'bg-green-500' :
                state.status === 'error' ? 'bg-red-500' :
                state.status === 'paused' ? 'bg-yellow-500' :
                'bg-blue-500'
              }`}
              style={{ width: `${state.progress}%` }}
            />
          </div>
        </div>

        {/* Status and Speed */}
        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center gap-4">
            <div className={`flex items-center gap-1 px-2 py-1 rounded-full ${getStatusColor()}`}>
              {state.status === 'completed' && <LucideCheck className="w-3 h-3" />}
              {state.status === 'error' && <LucideAlertCircle className="w-3 h-3" />}
              {state.status === 'loading' && <LucideActivity className="w-3 h-3 animate-spin" />}
              <span className="capitalize">{state.status}</span>
            </div>
            {state.status === 'loading' && (
              <div className="flex items-center gap-1">
                <LucideZap className="w-3 h-3 text-gray-400" />
                <span className="text-gray-600">{formatSpeed(metrics.averageSpeed)}</span>
              </div>
            )}
          </div>
          {state.status === 'loading' && (
            <div className="flex items-center gap-1">
              <LucideClock className="w-3 h-3 text-gray-400" />
              <span className="text-gray-600">{formatTime(metrics.timeRemaining)}</span>
            </div>
          )}
        </div>

        {/* Error Display */}
        {state.error && (
          <div className="mt-3 p-2 bg-red-50 border border-red-200 rounded text-xs">
            <div className="flex items-center gap-2 mb-1">
              <LucideAlertCircle className="w-3 h-3 text-red-600" />
              <span className="font-medium text-red-800">Error</span>
            </div>
            <p className="text-red-700">{state.error}</p>
            {onRetry && (
              <button
                onClick={onRetry}
                className="mt-2 px-2 py-1 bg-red-600 text-white rounded text-xs hover:bg-red-700"
              >
                Retry
              </button>
            )}
          </div>
        )}

        {/* Detailed Metrics */}
        {showDetails && (
          <div className="mt-4 p-3 bg-gray-50 rounded space-y-3">
            <div className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <div className="text-gray-600">Processed</div>
                <div className="font-medium">{formatFileSize(state.processedSize)}</div>
              </div>
              <div>
                <div className="text-gray-600">Total</div>
                <div className="font-medium">{formatFileSize(state.totalSize)}</div>
              </div>
              <div>
                <div className="text-gray-600">Speed</div>
                <div className="font-medium">{formatSpeed(metrics.averageSpeed)}</div>
              </div>
              <div>
                <div className="text-gray-600">Efficiency</div>
                <div className="font-medium">{Math.round(metrics.efficiency)}%</div>
              </div>
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-600">Completion Rate</span>
                <span className="font-medium">{Math.round(metrics.completionRate)}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-1">
                <div
                  className="bg-green-500 h-1 rounded-full"
                  style={{ width: `${metrics.completionRate}%` }}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProgressIndicator; 