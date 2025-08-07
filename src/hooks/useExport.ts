import { useCallback } from 'react';
import { OptimizationResult, EntityNode } from '@/types';
import { exportUtils } from '@/utils';

export const useExport = () => {
  const exportData = useCallback(async (element: HTMLElement, result: OptimizationResult, entities: EntityNode[], format: string) => {
    switch (format) {
      case 'png':
        await exportUtils.exportPNG(element);
        break;
      case 'svg':
        await exportUtils.exportSVG(element);
        break;
      case 'pdf':
        await exportUtils.exportPDF(element);
        break;
      case 'json':
        await exportUtils.exportDataToJSON(result, entities);
        break;
      default:
        throw new Error('Unsupported export format');
    }
  }, []);

  return {
    exportData,
  };
};

export default useExport; 