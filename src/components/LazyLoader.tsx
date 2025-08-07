import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  LucideLoader2, 
  LucideCheck, 
  LucideAlertCircle,
  LucidePause,
  LucidePlay,
  LucideSettings,
  LucideBarChart3
} from 'lucide-react';
import { EntityNode } from '@/types';

interface LazyLoaderProps {
  items: EntityNode[];
  batchSize?: number;
  delay?: number;
  renderItem: (item: EntityNode, index: number) => React.ReactNode;
  onProgress?: (loaded: number, total: number) => void;
  onComplete?: () => void;
  className?: string;
}

interface LoadingState {
  isLoading: boolean;
  loadedItems: number;
  totalItems: number;
  currentBatch: number;
  isPaused: boolean;
  error: string | null;
  progress: number;
}

const LazyLoader: React.FC<LazyLoaderProps> = ({
  items,
  batchSize = 50,
  delay = 100,
  renderItem,
  onProgress,
  onComplete,
  className = ''
}) => {
  const [loadingState, setLoadingState] = useState<LoadingState>({
    isLoading: true,
    loadedItems: 0,
    totalItems: items.length,
    currentBatch: 0,
    isPaused: false,
    error: null,
    progress: 0
  });

  const [visibleItems, setVisibleItems] = useState<EntityNode[]>([]);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const isMountedRef = useRef(true);

  // Load next batch
  const loadNextBatch = useCallback(() => {
    if (loadingState.isPaused || loadingState.loadedItems >= items.length) {
      return;
    }

    const startIndex = loadingState.loadedItems;
    const endIndex = Math.min(startIndex + batchSize, items.length);
    const newBatch = items.slice(startIndex, endIndex);

    setVisibleItems(prev => [...prev, ...newBatch]);
    
    const newLoadedItems = endIndex;
    const progress = (newLoadedItems / items.length) * 100;

    setLoadingState(prev => ({
      ...prev,
      loadedItems: newLoadedItems,
      currentBatch: prev.currentBatch + 1,
      progress,
      isLoading: newLoadedItems < items.length
    }));

    onProgress?.(newLoadedItems, items.length);

    // Schedule next batch
    if (newLoadedItems < items.length) {
      timeoutRef.current = setTimeout(loadNextBatch, delay);
    } else {
      onComplete?.();
    }
  }, [items, batchSize, delay, loadingState.isPaused, loadingState.loadedItems, onProgress, onComplete]);

  // Start loading
  const startLoading = useCallback(() => {
    setLoadingState(prev => ({ ...prev, isLoading: true, isPaused: false }));
    loadNextBatch();
  }, [loadNextBatch]);

  // Pause loading
  const pauseLoading = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    setLoadingState(prev => ({ ...prev, isPaused: true }));
  }, []);

  // Resume loading
  const resumeLoading = useCallback(() => {
    setLoadingState(prev => ({ ...prev, isPaused: false }));
    loadNextBatch();
  }, [loadNextBatch]);

  // Reset loading
  const resetLoading = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    setVisibleItems([]);
    setLoadingState({
      isLoading: true,
      loadedItems: 0,
      totalItems: items.length,
      currentBatch: 0,
      isPaused: false,
      error: null,
      progress: 0
    });
  }, [items.length]);

  // Initialize loading
  useEffect(() => {
    if (items.length > 0) {
      resetLoading();
      startLoading();
    }

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [items, resetLoading, startLoading]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      isMountedRef.current = false;
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  // Handle error
  const handleError = useCallback((error: string) => {
    setLoadingState(prev => ({ ...prev, error, isLoading: false }));
  }, []);

  return (
    <div className={`lazy-loader ${className}`}>
      {/* Loading Progress */}
      {loadingState.isLoading && (
        <div className="fixed top-4 left-4 z-50 bg-white rounded-lg shadow-lg p-4 border">
          <div className="flex items-center gap-3 mb-3">
            {loadingState.isPaused ? (
              <LucidePause className="w-5 h-5 text-orange-600" />
            ) : (
              <LucideLoader2 className="w-5 h-5 text-blue-600 animate-spin" />
            )}
            <div>
              <div className="font-medium">Loading Entities</div>
              <div className="text-sm text-gray-600">
                {loadingState.loadedItems} / {loadingState.totalItems} loaded
              </div>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-gray-200 rounded-full h-2 mb-3">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${loadingState.progress}%` }}
            />
          </div>

          {/* Controls */}
          <div className="flex items-center gap-2">
            {loadingState.isPaused ? (
              <button
                onClick={resumeLoading}
                className="flex items-center gap-1 px-3 py-1 bg-green-600 text-white rounded text-sm hover:bg-green-700"
              >
                <LucidePlay className="w-3 h-3" />
                Resume
              </button>
            ) : (
              <button
                onClick={pauseLoading}
                className="flex items-center gap-1 px-3 py-1 bg-orange-600 text-white rounded text-sm hover:bg-orange-700"
              >
                <LucidePause className="w-3 h-3" />
                Pause
              </button>
            )}
            
            <button
              onClick={resetLoading}
              className="flex items-center gap-1 px-3 py-1 border border-gray-300 rounded text-sm hover:bg-gray-50"
            >
              <LucideSettings className="w-3 h-3" />
              Reset
            </button>
          </div>

          {/* Stats */}
          <div className="mt-3 text-xs text-gray-500">
            <div>Batch Size: {batchSize}</div>
            <div>Delay: {delay}ms</div>
            <div>Progress: {loadingState.progress.toFixed(1)}%</div>
          </div>
        </div>
      )}

      {/* Error Display */}
      {loadingState.error && (
        <div className="fixed top-4 left-4 z-50 bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <LucideAlertCircle className="w-5 h-5 text-red-600" />
            <span className="font-medium text-red-800">Loading Error</span>
          </div>
          <p className="text-red-700 text-sm">{loadingState.error}</p>
          <button
            onClick={resetLoading}
            className="mt-2 px-3 py-1 bg-red-600 text-white rounded text-sm hover:bg-red-700"
          >
            Retry
          </button>
        </div>
      )}

      {/* Completion Indicator */}
      {!loadingState.isLoading && loadingState.loadedItems >= items.length && (
        <div className="fixed top-4 left-4 z-50 bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center gap-2">
            <LucideCheck className="w-5 h-5 text-green-600" />
            <span className="font-medium text-green-800">Loading Complete</span>
          </div>
          <p className="text-green-700 text-sm">
            All {items.length} entities loaded successfully
          </p>
        </div>
      )}

      {/* Rendered Items */}
      <div className="lazy-loader-content">
        {visibleItems.map((item, index) => (
          <div key={`${item.id}-${index}`} className="lazy-loader-item">
            {renderItem(item, index)}
          </div>
        ))}
      </div>

      {/* Performance Stats */}
      <div className="fixed bottom-4 left-4 z-50 bg-black bg-opacity-75 text-white p-2 rounded text-xs">
        <div className="flex items-center gap-2 mb-1">
          <LucideBarChart3 className="w-3 h-3" />
          <span>Lazy Loading</span>
        </div>
        <div className="space-y-1">
          <div>Loaded: {loadingState.loadedItems}/{loadingState.totalItems}</div>
          <div>Progress: {loadingState.progress.toFixed(1)}%</div>
          <div>Batches: {loadingState.currentBatch}</div>
          <div>Status: {loadingState.isPaused ? 'Paused' : loadingState.isLoading ? 'Loading' : 'Complete'}</div>
        </div>
      </div>
    </div>
  );
};

export default LazyLoader; 