import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { 
  LucideChevronUp, 
  LucideChevronDown, 
  LucideSearch,
  LucideFilter,
  LucideSettings,
  LucideActivity,
  LucideZap,
  LucideClock,
  LucideDatabase,
  LucideHardDrive,
  LucideCpu
} from 'lucide-react';
import { EntityNode } from '@/types';

interface VirtualScrollerProps {
  items: EntityNode[];
  itemHeight: number;
  containerHeight: number;
  overscan?: number;
  renderItem: (item: EntityNode, index: number) => React.ReactNode;
  onScroll?: (scrollTop: number) => void;
  className?: string;
}

interface PerformanceMetrics {
  renderTime: number;
  memoryUsage: number;
  fps: number;
  visibleItems: number;
  totalItems: number;
  scrollPosition: number;
}

const VirtualScroller: React.FC<VirtualScrollerProps> = ({
  items,
  itemHeight,
  containerHeight,
  overscan = 5,
  renderItem,
  onScroll,
  className = ''
}) => {
  const [scrollTop, setScrollTop] = useState(0);
  const [performanceMetrics, setPerformanceMetrics] = useState<PerformanceMetrics>({
    renderTime: 0,
    memoryUsage: 0,
    fps: 0,
    visibleItems: 0,
    totalItems: items.length,
    scrollPosition: 0
  });

  const containerRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<number>();
  const lastFrameTime = useRef<number>(0);
  const frameCount = useRef<number>(0);
  const lastFpsUpdate = useRef<number>(0);

  // Calculate visible range
  const visibleRange = useMemo(() => {
    const startIndex = Math.floor(scrollTop / itemHeight);
    const endIndex = Math.min(
      startIndex + Math.ceil(containerHeight / itemHeight) + overscan,
      items.length - 1
    );
    
    return {
      start: Math.max(0, startIndex - overscan),
      end: endIndex,
      visibleCount: endIndex - startIndex + 1
    };
  }, [scrollTop, itemHeight, containerHeight, overscan, items.length]);

  // Get visible items
  const visibleItems = useMemo(() => {
    return items.slice(visibleRange.start, visibleRange.end + 1);
  }, [items, visibleRange]);

  // Calculate total height
  const totalHeight = useMemo(() => {
    return items.length * itemHeight;
  }, [items.length, itemHeight]);

  // Calculate offset
  const offsetY = useMemo(() => {
    return visibleRange.start * itemHeight;
  }, [visibleRange.start, itemHeight]);

  // Handle scroll
  const handleScroll = useCallback((event: React.UIEvent<HTMLDivElement>) => {
    const newScrollTop = event.currentTarget.scrollTop;
    setScrollTop(newScrollTop);
    onScroll?.(newScrollTop);
  }, [onScroll]);

  // Performance monitoring
  const updatePerformanceMetrics = useCallback(() => {
    const now = performance.now();
    const deltaTime = now - lastFrameTime.current;
    
    if (deltaTime > 0) {
      frameCount.current++;
      
      if (now - lastFpsUpdate.current >= 1000) {
        const fps = Math.round((frameCount.current * 1000) / (now - lastFpsUpdate.current));
        frameCount.current = 0;
        lastFpsUpdate.current = now;
        
        setPerformanceMetrics(prev => ({
          ...prev,
          fps,
          visibleItems: visibleRange.visibleCount,
          scrollPosition: scrollTop,
          renderTime: deltaTime
        }));
      }
    }
    
    lastFrameTime.current = now;
    frameRef.current = requestAnimationFrame(updatePerformanceMetrics);
  }, [visibleRange.visibleCount, scrollTop]);

  // Memory usage monitoring
  const updateMemoryUsage = useCallback(() => {
    if ('memory' in performance) {
      const memory = (performance as any).memory;
      setPerformanceMetrics(prev => ({
        ...prev,
        memoryUsage: memory.usedJSHeapSize / 1024 / 1024 // MB
      }));
    }
  }, []);

  // Start performance monitoring
  useEffect(() => {
    frameRef.current = requestAnimationFrame(updatePerformanceMetrics);
    
    const memoryInterval = setInterval(updateMemoryUsage, 1000);
    
    return () => {
      if (frameRef.current) {
        cancelAnimationFrame(frameRef.current);
      }
      clearInterval(memoryInterval);
    };
  }, [updatePerformanceMetrics, updateMemoryUsage]);

  // Update total items count
  useEffect(() => {
    setPerformanceMetrics(prev => ({
      ...prev,
      totalItems: items.length
    }));
  }, [items.length]);

  return (
    <div className={`virtual-scroller ${className}`}>
      {/* Performance Monitor */}
      <div className="absolute top-2 right-2 z-10 bg-black bg-opacity-75 text-white p-2 rounded text-xs">
        <div className="flex items-center gap-2 mb-1">
          <LucideActivity className="w-3 h-3" />
          <span>Performance</span>
        </div>
        <div className="space-y-1">
          <div className="flex items-center gap-1">
            <LucideZap className="w-3 h-3" />
            <span>{performanceMetrics.fps} FPS</span>
          </div>
          <div className="flex items-center gap-1">
            <LucideHardDrive className="w-3 h-3" />
            <span>{performanceMetrics.memoryUsage.toFixed(1)} MB</span>
          </div>
          <div className="flex items-center gap-1">
            <LucideDatabase className="w-3 h-3" />
            <span>{performanceMetrics.visibleItems}/{performanceMetrics.totalItems}</span>
          </div>
          <div className="flex items-center gap-1">
            <LucideClock className="w-3 h-3" />
            <span>{performanceMetrics.renderTime.toFixed(2)}ms</span>
          </div>
        </div>
      </div>

      {/* Virtual Scroller Container */}
      <div
        ref={containerRef}
        className="relative overflow-auto"
        style={{ height: containerHeight }}
        onScroll={handleScroll}
      >
        <div
          ref={scrollRef}
          style={{
            height: totalHeight,
            position: 'relative'
          }}
        >
          <div
            style={{
              position: 'absolute',
              top: offsetY,
              left: 0,
              right: 0
            }}
          >
            {visibleItems.map((item, index) => (
              <div
                key={`${item.id}-${visibleRange.start + index}`}
                style={{
                  height: itemHeight,
                  position: 'relative'
                }}
              >
                {renderItem(item, visibleRange.start + index)}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default VirtualScroller; 