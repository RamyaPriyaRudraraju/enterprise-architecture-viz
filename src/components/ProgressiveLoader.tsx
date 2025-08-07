import React, { useState, useEffect, useCallback } from 'react';
import { 
  LucideLoader2, 
  LucideCheck, 
  LucideAlertCircle,
  LucideDatabase,
  LucideLayers,
  LucideLink,
  LucideKey,
  LucideBuilding,
  LucideActivity,
  LucideZap,
  LucideClock,
  LucideBarChart3,
  LucideFileText,
  LucideImage,
  LucideCode,
  LucideTable,
  LucidePause,
  LucidePlay,
  LucideX,
  LucideRefreshCw
} from 'lucide-react';

interface LoadingStep {
  id: string;
  name: string;
  description: string;
  status: 'pending' | 'loading' | 'completed' | 'error';
  progress: number;
  startTime?: number;
  endTime?: number;
  duration?: number;
  icon: React.ReactNode;
}

interface ProgressiveLoaderProps {
  steps: LoadingStep[];
  onStepComplete?: (stepId: string) => void;
  onComplete?: () => void;
  onError?: (stepId: string, error: string) => void;
  autoStart?: boolean;
  className?: string;
}

interface ProgressMetrics {
  totalSteps: number;
  completedSteps: number;
  currentStep: number;
  overallProgress: number;
  estimatedTimeRemaining: number;
  averageStepTime: number;
}

const ProgressiveLoader: React.FC<ProgressiveLoaderProps> = ({
  steps,
  onStepComplete,
  onComplete,
  onError,
  autoStart = true,
  className = ''
}) => {
  const [currentSteps, setCurrentSteps] = useState<LoadingStep[]>(steps);
  const [isLoading, setIsLoading] = useState(autoStart);
  const [isPaused, setIsPaused] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [metrics, setMetrics] = useState<ProgressMetrics>({
    totalSteps: steps.length,
    completedSteps: 0,
    currentStep: 0,
    overallProgress: 0,
    estimatedTimeRemaining: 0,
    averageStepTime: 0
  });

  // Update step status
  const updateStepStatus = useCallback((stepId: string, status: LoadingStep['status'], progress?: number) => {
    setCurrentSteps(prev => prev.map(step => {
      if (step.id === stepId) {
        const updatedStep = { ...step, status, progress: progress ?? step.progress };
        
        if (status === 'loading' && !step.startTime) {
          updatedStep.startTime = Date.now();
        } else if (status === 'completed' && step.startTime) {
          updatedStep.endTime = Date.now();
          updatedStep.duration = updatedStep.endTime - step.startTime;
        }
        
        return updatedStep;
      }
      return step;
    }));
  }, []);

  // Start loading process
  const startLoading = useCallback(async () => {
    setIsLoading(true);
    setIsPaused(false);

    for (let i = 0; i < currentSteps.length; i++) {
      if (isPaused) break;

      const step = currentSteps[i];
      updateStepStatus(step.id, 'loading', 0);

      // Simulate progressive loading with multiple phases
      const phases = [
        { name: 'Initializing', progress: 20 },
        { name: 'Processing', progress: 50 },
        { name: 'Validating', progress: 80 },
        { name: 'Finalizing', progress: 100 }
      ];

      for (const phase of phases) {
        if (isPaused) break;
        
        await new Promise(resolve => setTimeout(resolve, 500 + Math.random() * 1000));
        updateStepStatus(step.id, 'loading', phase.progress);
      }

      if (!isPaused) {
        updateStepStatus(step.id, 'completed', 100);
        onStepComplete?.(step.id);
        
        // Update metrics
        setMetrics(prev => ({
          ...prev,
          completedSteps: prev.completedSteps + 1,
          currentStep: i + 1,
          overallProgress: ((i + 1) / currentSteps.length) * 100
        }));
      }
    }

    if (!isPaused) {
      setIsLoading(false);
      onComplete?.();
    }
  }, [currentSteps, isPaused, updateStepStatus, onStepComplete, onComplete]);

  // Pause/resume loading
  const togglePause = useCallback(() => {
    setIsPaused(!isPaused);
  }, [isPaused]);

  // Reset loading
  const resetLoading = useCallback(() => {
    setCurrentSteps(steps);
    setIsLoading(false);
    setIsPaused(false);
    setMetrics({
      totalSteps: steps.length,
      completedSteps: 0,
      currentStep: 0,
      overallProgress: 0,
      estimatedTimeRemaining: 0,
      averageStepTime: 0
    });
  }, [steps]);

  // Calculate metrics
  useEffect(() => {
    const completedSteps = currentSteps.filter(step => step.status === 'completed');
    const totalDuration = completedSteps.reduce((sum, step) => sum + (step.duration || 0), 0);
    const averageStepTime = completedSteps.length > 0 ? totalDuration / completedSteps.length : 0;
    const remainingSteps = currentSteps.length - completedSteps.length;
    const estimatedTimeRemaining = remainingSteps * averageStepTime;

    setMetrics(prev => ({
      ...prev,
      completedSteps: completedSteps.length,
      averageStepTime,
      estimatedTimeRemaining
    }));
  }, [currentSteps]);

  // Auto-start loading
  useEffect(() => {
    if (autoStart && isLoading) {
      startLoading();
    }
  }, [autoStart, isLoading, startLoading]);

  const getStepIcon = (step: LoadingStep) => {
    switch (step.status) {
      case 'completed':
        return <LucideCheck className="w-5 h-5 text-green-600" />;
      case 'loading':
        return <LucideLoader2 className="w-5 h-5 text-blue-600 animate-spin" />;
      case 'error':
        return <LucideAlertCircle className="w-5 h-5 text-red-600" />;
      default:
        return step.icon;
    }
  };

  const getStepColor = (step: LoadingStep) => {
    switch (step.status) {
      case 'completed':
        return 'border-green-200 bg-green-50';
      case 'loading':
        return 'border-blue-200 bg-blue-50';
      case 'error':
        return 'border-red-200 bg-red-50';
      default:
        return 'border-gray-200 bg-gray-50';
    }
  };

  return (
    <div className={`progressive-loader ${className}`}>
      {/* Main Progress Panel */}
      <div className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-60 bg-white rounded-lg shadow-xl border p-6 min-w-96">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <LucideActivity className="w-6 h-6 text-blue-600" />
            <div>
              <h3 className="text-lg font-semibold">Loading Enterprise Architecture</h3>
              <p className="text-sm text-gray-600">Processing {metrics.completedSteps}/{metrics.totalSteps} steps</p>
            </div>
          </div>
          <div className="flex gap-2">
            {isLoading && (
              <button
                onClick={togglePause}
                className="p-2 hover:bg-gray-100 rounded"
                title={isPaused ? 'Resume' : 'Pause'}
              >
                {isPaused ? <LucidePlay className="w-4 h-4" /> : <LucidePause className="w-4 h-4" />}
              </button>
            )}
            <button
              onClick={() => setShowDetails(!showDetails)}
              className="p-2 hover:bg-gray-100 rounded"
              title="Toggle Details"
            >
              <LucideBarChart3 className="w-4 h-4" />
            </button>
            <button
              onClick={resetLoading}
              className="p-2 hover:bg-gray-100 rounded"
              title="Reset"
            >
              <LucideRefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Overall Progress */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">Overall Progress</span>
            <span className="text-sm text-gray-600">{Math.round(metrics.overallProgress)}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div
              className="bg-blue-600 h-3 rounded-full transition-all duration-300"
              style={{ width: `${metrics.overallProgress}%` }}
            />
          </div>
        </div>

        {/* Metrics */}
        {showDetails && (
          <div className="grid grid-cols-2 gap-4 mb-6 p-4 bg-gray-50 rounded">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{metrics.completedSteps}</div>
              <div className="text-xs text-gray-600">Completed</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-600">{metrics.totalSteps - metrics.completedSteps}</div>
              <div className="text-xs text-gray-600">Remaining</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-semibold text-green-600">
                {Math.round(metrics.averageStepTime / 1000)}s
              </div>
              <div className="text-xs text-gray-600">Avg Time</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-semibold text-orange-600">
                {Math.round(metrics.estimatedTimeRemaining / 1000)}s
              </div>
              <div className="text-xs text-gray-600">Est. Remaining</div>
            </div>
          </div>
        )}

        {/* Steps List */}
        <div className="space-y-3 max-h-64 overflow-y-auto">
          {currentSteps.map((step, index) => (
            <div
              key={step.id}
              className={`p-3 rounded-lg border transition-colors ${getStepColor(step)}`}
            >
              <div className="flex items-center gap-3">
                {getStepIcon(step)}
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-medium text-sm">{step.name}</span>
                    {step.status === 'loading' && (
                      <span className="text-xs text-blue-600">{step.progress}%</span>
                    )}
                  </div>
                  <p className="text-xs text-gray-600 mb-2">{step.description}</p>
                  
                  {step.status === 'loading' && (
                    <div className="w-full bg-gray-200 rounded-full h-1">
                      <div
                        className="bg-blue-600 h-1 rounded-full transition-all duration-300"
                        style={{ width: `${step.progress}%` }}
                      />
                    </div>
                  )}
                  
                  {step.duration && (
                    <div className="flex items-center gap-1 mt-1">
                      <LucideClock className="w-3 h-3 text-gray-400" />
                      <span className="text-xs text-gray-500">
                        {Math.round(step.duration / 1000)}s
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Action Buttons */}
        {!isLoading && (
          <div className="flex gap-3 mt-6">
            <button
              onClick={startLoading}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              Start Loading
            </button>
            <button
              onClick={resetLoading}
              className="px-4 py-2 border border-gray-300 rounded hover:bg-gray-50"
            >
              Reset
            </button>
          </div>
        )}
      </div>

      {/* Background Overlay */}
      <div className="fixed inset-0 bg-black bg-opacity-50 z-50" />
    </div>
  );
};

export default ProgressiveLoader; 