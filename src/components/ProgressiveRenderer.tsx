import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { 
  LucideZap, 
  LucideSettings, 
  LucideEye, 
  LucideEyeOff,
  LucideLayers,
  LucideGauge,
  LucideTarget,
  LucideTrendingUp,
  LucideCheckCircle,
  LucideAlertCircle,
  LucideClock
} from 'lucide-react';
import { EntityNode } from '@/types';

interface RenderQuality {
  level: 'LOW' | 'MEDIUM' | 'HIGH' | 'ULTRA';
  detailLevel: number;
  animationEnabled: boolean;
  shadowsEnabled: boolean;
  effectsEnabled: boolean;
  maxVisibleEntities: number;
  renderDistance: number;
}

interface ProgressiveRendererProps {
  entities: EntityNode[];
  renderEntity: (entity: EntityNode, quality: RenderQuality) => React.ReactNode;
  onQualityChange?: (quality: RenderQuality) => void;
  className?: string;
}

const ProgressiveRenderer: React.FC<ProgressiveRendererProps> = ({
  entities,
  renderEntity,
  onQualityChange,
  className = ''
}) => {
  const [currentQuality, setCurrentQuality] = useState<RenderQuality>({
    level: 'MEDIUM',
    detailLevel: 0.7,
    animationEnabled: true,
    shadowsEnabled: false,
    effectsEnabled: false,
    maxVisibleEntities: 500,
    renderDistance: 1000
  });

  const [isOptimizing, setIsOptimizing] = useState(false);
  const [optimizationProgress, setOptimizationProgress] = useState(0);
  const [performanceMetrics, setPerformanceMetrics] = useState({
    fps: 60,
    renderTime: 0,
    visibleEntities: 0,
    qualityLevel: 'MEDIUM'
  });

  const frameRef = useRef<number>();
  const lastFrameTime = useRef<number>(0);
  const optimizationTimeout = useRef<NodeJS.Timeout | null>(null);

  // Quality presets
  const qualityPresets = useMemo(() => ({
    LOW: {
      level: 'LOW' as const,
      detailLevel: 0.3,
      animationEnabled: false,
      shadowsEnabled: false,
      effectsEnabled: false,
      maxVisibleEntities: 200,
      renderDistance: 500
    },
    MEDIUM: {
      level: 'MEDIUM' as const,
      detailLevel: 0.7,
      animationEnabled: true,
      shadowsEnabled: false,
      effectsEnabled: false,
      maxVisibleEntities: 500,
      renderDistance: 1000
    },
    HIGH: {
      level: 'HIGH' as const,
      detailLevel: 0.9,
      animationEnabled: true,
      shadowsEnabled: true,
      effectsEnabled: true,
      maxVisibleEntities: 1000,
      renderDistance: 2000
    },
    ULTRA: {
      level: 'ULTRA' as const,
      detailLevel: 1.0,
      animationEnabled: true,
      shadowsEnabled: true,
      effectsEnabled: true,
      maxVisibleEntities: Infinity,
      renderDistance: Infinity
    }
  }), []);

  // Get visible entities based on quality
  const visibleEntities = useMemo(() => {
    const maxEntities = currentQuality.maxVisibleEntities;
    return entities.slice(0, maxEntities);
  }, [entities, currentQuality.maxVisibleEntities]);

  // Performance monitoring
  const updatePerformance = useCallback(() => {
    const now = performance.now();
    const deltaTime = now - lastFrameTime.current;
    
    if (deltaTime > 0) {
      setPerformanceMetrics(prev => ({
        ...prev,
        renderTime: deltaTime,
        visibleEntities: visibleEntities.length,
        qualityLevel: currentQuality.level
      }));
    }
    
    lastFrameTime.current = now;
    frameRef.current = requestAnimationFrame(updatePerformance);
  }, [visibleEntities.length, currentQuality.level]);

  // Start performance monitoring
  useEffect(() => {
    frameRef.current = requestAnimationFrame(updatePerformance);
    
    return () => {
      if (frameRef.current) {
        cancelAnimationFrame(frameRef.current);
      }
    };
  }, [updatePerformance]);

  // Auto-optimize based on performance
  const autoOptimize = useCallback(() => {
    if (performanceMetrics.fps < 30) {
      // Reduce quality if FPS is low
      if (currentQuality.level === 'ULTRA') {
        setCurrentQuality(qualityPresets.HIGH);
      } else if (currentQuality.level === 'HIGH') {
        setCurrentQuality(qualityPresets.MEDIUM);
      } else if (currentQuality.level === 'MEDIUM') {
        setCurrentQuality(qualityPresets.LOW);
      }
    } else if (performanceMetrics.fps > 55 && currentQuality.level !== 'ULTRA') {
      // Increase quality if performance is good
      if (currentQuality.level === 'LOW') {
        setCurrentQuality(qualityPresets.MEDIUM);
      } else if (currentQuality.level === 'MEDIUM') {
        setCurrentQuality(qualityPresets.HIGH);
      } else if (currentQuality.level === 'HIGH') {
        setCurrentQuality(qualityPresets.ULTRA);
      }
    }
  }, [performanceMetrics.fps, currentQuality.level, qualityPresets]);

  // Progressive quality improvement
  const progressiveOptimize = useCallback(() => {
    setIsOptimizing(true);
    setOptimizationProgress(0);

    const steps = [
      { quality: qualityPresets.LOW, progress: 25 },
      { quality: qualityPresets.MEDIUM, progress: 50 },
      { quality: qualityPresets.HIGH, progress: 75 },
      { quality: qualityPresets.ULTRA, progress: 100 }
    ];

    let currentStep = 0;

    const optimizeStep = () => {
      if (currentStep < steps.length) {
        const step = steps[currentStep];
        setCurrentQuality(step.quality);
        setOptimizationProgress(step.progress);
        currentStep++;

        optimizationTimeout.current = setTimeout(optimizeStep, 500);
      } else {
        setIsOptimizing(false);
        setOptimizationProgress(100);
      }
    };

    optimizeStep();
  }, [qualityPresets]);

  // Handle quality change
  const handleQualityChange = useCallback((quality: RenderQuality) => {
    setCurrentQuality(quality);
    onQualityChange?.(quality);
  }, [onQualityChange]);

  // Set quality preset
  const setQualityPreset = useCallback((preset: keyof typeof qualityPresets) => {
    handleQualityChange(qualityPresets[preset]);
  }, [handleQualityChange, qualityPresets]);

  // Toggle features
  const toggleFeature = useCallback((feature: keyof RenderQuality) => {
    setCurrentQuality(prev => ({
      ...prev,
      [feature]: !prev[feature]
    }));
  }, []);

  return (
    <div className={`progressive-renderer ${className}`}>
      {/* Quality Controls */}
      <div className="fixed top-4 left-4 z-50 bg-white rounded-lg shadow-lg p-4 border">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-sm">Render Quality</h3>
          <div className={`w-2 h-2 rounded-full ${
            currentQuality.level === 'ULTRA' ? 'bg-purple-500' :
            currentQuality.level === 'HIGH' ? 'bg-green-500' :
            currentQuality.level === 'MEDIUM' ? 'bg-yellow-500' :
            'bg-red-500'
          }`} />
        </div>

        {/* Quality Presets */}
        <div className="grid grid-cols-2 gap-2 mb-3">
          {Object.entries(qualityPresets).map(([key, preset]) => (
            <button
              key={key}
              onClick={() => setQualityPreset(key as keyof typeof qualityPresets)}
              className={`px-3 py-2 rounded text-xs font-medium transition-colors ${
                currentQuality.level === preset.level
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 hover:bg-gray-200'
              }`}
            >
              {key}
            </button>
          ))}
        </div>

        {/* Feature Toggles */}
        <div className="space-y-2 mb-3">
          <div className="flex items-center justify-between">
            <span className="text-xs">Animations</span>
            <button
              onClick={() => toggleFeature('animationEnabled')}
              className={`w-8 h-4 rounded-full transition-colors ${
                currentQuality.animationEnabled ? 'bg-blue-600' : 'bg-gray-300'
              }`}
            >
              <div className={`w-3 h-3 bg-white rounded-full transition-transform ${
                currentQuality.animationEnabled ? 'translate-x-4' : 'translate-x-0'
              }`} />
            </button>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-xs">Shadows</span>
            <button
              onClick={() => toggleFeature('shadowsEnabled')}
              className={`w-8 h-4 rounded-full transition-colors ${
                currentQuality.shadowsEnabled ? 'bg-blue-600' : 'bg-gray-300'
              }`}
            >
              <div className={`w-3 h-3 bg-white rounded-full transition-transform ${
                currentQuality.shadowsEnabled ? 'translate-x-4' : 'translate-x-0'
              }`} />
            </button>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-xs">Effects</span>
            <button
              onClick={() => toggleFeature('effectsEnabled')}
              className={`w-8 h-4 rounded-full transition-colors ${
                currentQuality.effectsEnabled ? 'bg-blue-600' : 'bg-gray-300'
              }`}
            >
              <div className={`w-3 h-3 bg-white rounded-full transition-transform ${
                currentQuality.effectsEnabled ? 'translate-x-4' : 'translate-x-0'
              }`} />
            </button>
          </div>
        </div>

        {/* Optimization Button */}
        <button
          onClick={progressiveOptimize}
          disabled={isOptimizing}
          className="w-full px-3 py-2 bg-green-600 text-white rounded text-sm hover:bg-green-700 disabled:opacity-50"
        >
          {isOptimizing ? 'Optimizing...' : 'Auto Optimize'}
        </button>
      </div>

      {/* Optimization Progress */}
      {isOptimizing && (
        <div className="fixed top-20 left-4 z-50 bg-white rounded-lg shadow-lg p-4 border min-w-64">
          <div className="flex items-center gap-2 mb-3">
            <LucideZap className="w-4 h-4 text-blue-600 animate-pulse" />
            <span className="font-medium">Optimizing Render Quality</span>
          </div>
          
          <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${optimizationProgress}%` }}
            />
          </div>
          
          <div className="text-xs text-gray-600">
            Progress: {optimizationProgress}%
          </div>
        </div>
      )}

      {/* Performance Metrics */}
      <div className="fixed bottom-4 right-4 z-50 bg-black bg-opacity-75 text-white p-3 rounded text-xs">
        <div className="flex items-center gap-2 mb-2">
          <LucideGauge className="w-3 h-3" />
          <span>Performance</span>
        </div>
        <div className="space-y-1">
          <div className="flex items-center gap-1">
            <LucideZap className="w-3 h-3" />
            <span>{performanceMetrics.fps} FPS</span>
          </div>
          <div className="flex items-center gap-1">
            <LucideLayers className="w-3 h-3" />
            <span>{performanceMetrics.visibleEntities}/{entities.length}</span>
          </div>
          <div className="flex items-center gap-1">
            <LucideTarget className="w-3 h-3" />
            <span>{performanceMetrics.qualityLevel}</span>
          </div>
          <div className="flex items-center gap-1">
            <LucideClock className="w-3 h-3" />
            <span>{performanceMetrics.renderTime.toFixed(2)}ms</span>
          </div>
        </div>
      </div>

      {/* Rendered Content */}
      <div className="progressive-renderer-content">
        {visibleEntities.map((entity, index) => (
          <div key={`${entity.id}-${index}`} className="progressive-renderer-item">
            {renderEntity(entity, currentQuality)}
          </div>
        ))}
      </div>

      {/* Quality Indicator */}
      <div className="fixed top-4 right-4 z-50">
        <div className={`px-3 py-1 rounded-full text-xs font-medium ${
          currentQuality.level === 'ULTRA' ? 'bg-purple-100 text-purple-800' :
          currentQuality.level === 'HIGH' ? 'bg-green-100 text-green-800' :
          currentQuality.level === 'MEDIUM' ? 'bg-yellow-100 text-yellow-800' :
          'bg-red-100 text-red-800'
        }`}>
          {currentQuality.level} QUALITY
        </div>
      </div>
    </div>
  );
};

export default ProgressiveRenderer; 