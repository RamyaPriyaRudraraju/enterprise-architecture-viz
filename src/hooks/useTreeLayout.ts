import { useState, useCallback } from 'react';
import { HierarchyData, LayoutAlgorithm, OptimizedNode } from '@/types';
import { treeOptimizer } from '@/services';

export const useTreeLayout = () => {
  const [layout, setLayout] = useState<OptimizedNode[]>([]);
  const [algorithm, setAlgorithm] = useState<LayoutAlgorithm>('hierarchical-top-down');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const updateLayout = useCallback(async (hierarchy: HierarchyData, algo?: LayoutAlgorithm) => {
    setLoading(true);
    setError(null);
    try {
      const result = await treeOptimizer.optimizeTree(Array.from(hierarchy.allNodes.values()), [], {
        layout: {
          algorithm: algo || algorithm,
          nodeSpacing: {
            horizontal: 100,
            vertical: 80,
            radial: 120,
            minimum: 50,
          },
          edgeRouting: {
            style: 'straight',
            curvature: 0.3,
            smoothing: 0.5,
          },
          padding: {
            top: 20,
            bottom: 20,
            left: 20,
            right: 20,
          },
        },
      });
      setLayout(result.optimizedNodes);
    } catch (err) {
      setError('Failed to calculate layout');
    } finally {
      setLoading(false);
    }
  }, [algorithm]);

  const recalcLayout = useCallback(() => {
    setLayout([]);
  }, []);

  return {
    layout,
    algorithm,
    setAlgorithm,
    loading,
    error,
    updateLayout,
    recalcLayout,
  };
};

export default useTreeLayout; 