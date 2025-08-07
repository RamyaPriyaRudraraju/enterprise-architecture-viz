import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { EntityNode } from '@/types';

// Import OptimizationResult from the tree optimizer service
interface OptimizationResult {
  optimizedNodes: any[];
  layoutDimensions: {
    width: number;
    height: number;
    centerX: number;
    centerY: number;
    boundingBox: {
      minX: number;
      maxX: number;
      minY: number;
      maxY: number;
    };
  };
  optimizationMetrics: {
    totalNodes: number;
    visibleNodes: number;
    virtualizedNodes: number;
    collisionCount: number;
    edgeCrossings: number;
    distributionScore: number;
    performanceScore: number;
    iterations: number;
    processingTime: number;
  };
  zoomConfiguration: {
    recommendedZoom: number;
    fitZoom: number;
    minZoom: number;
    maxZoom: number;
    optimalCenter: { x: number; y: number };
  };
  performance: {
    frameRate: number;
    memoryUsage: number;
    renderComplexity: number;
    lodDistribution: Record<number, number>;
  };
}

export interface ExportOptions {
  format: 'png' | 'svg' | 'pdf' | 'jpeg';
  quality?: number; // 0.1 - 1.0 for JPEG
  scale?: number; // 1-4 for PNG/JPEG
  width?: number;
  height?: number;
  background?: string;
  filename?: string;
  includeMetadata?: boolean;
  compression?: boolean;
}

export interface ExportMetadata {
  title: string;
  description?: string;
  createdAt: string;
  nodeCount: number;
  edgeCount: number;
  layoutAlgorithm: string;
  organizationName?: string;
  authorName?: string;
  version?: string;
}

// Default export options
const DEFAULT_EXPORT_OPTIONS: Required<ExportOptions> = {
  format: 'png',
  quality: 0.92,
  scale: 2,
  width: 1920,
  height: 1080,
  background: '#ffffff',
  filename: 'enterprise-architecture-tree',
  includeMetadata: true,
  compression: true,
};

/**
 * Export tree visualization to various formats
 */
export class TreeVisualizationExporter {
  private element: HTMLElement | null = null;
  private metadata: ExportMetadata | null = null;

  constructor(element?: HTMLElement) {
    this.element = element || null;
  }

  /**
   * Set the DOM element to export
   */
  setElement(element: HTMLElement): void {
    this.element = element;
  }

  /**
   * Set metadata for export
   */
  setMetadata(metadata: Partial<ExportMetadata>): void {
    this.metadata = {
      title: 'Enterprise Architecture Tree',
      createdAt: new Date().toISOString(),
      nodeCount: 0,
      edgeCount: 0,
      layoutAlgorithm: 'hierarchical-top-down',
      ...metadata,
    };
  }

  /**
   * Export to PNG format
   */
  async exportToPNG(options: Partial<ExportOptions> = {}): Promise<void> {
    if (!this.element) {
      throw new Error('No element set for export');
    }

    const exportOptions = { ...DEFAULT_EXPORT_OPTIONS, ...options, format: 'png' as const };
    
    try {
      // Configure html2canvas options
      const canvas = await (window as any).html2canvas(this.element, {
        width: exportOptions.width,
        height: exportOptions.height,
        scale: exportOptions.scale,
        backgroundColor: exportOptions.background,
        useCORS: true,
        allowTaint: true,
        scrollX: 0,
        scrollY: 0,
        windowWidth: exportOptions.width,
        windowHeight: exportOptions.height,
        removeContainer: true,
      });

      // Convert canvas to blob
      const blob = await new Promise<Blob>((resolve) => {
        canvas.toBlob(resolve, 'image/png');
      });

      if (!blob) {
        throw new Error('Failed to create PNG blob');
      }

      // Add metadata if requested
      if (exportOptions.includeMetadata && this.metadata) {
        await this.addMetadataToPNG(blob, this.metadata);
      }

      // Download file
      await this.downloadBlob(blob, `${exportOptions.filename}.png`);

    } catch (error) {
      console.error('PNG export failed:', error);
      throw new Error(`PNG export failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Export to SVG format
   */
  async exportToSVG(options: Partial<ExportOptions> = {}): Promise<void> {
    if (!this.element) {
      throw new Error('No element set for export');
    }

    const exportOptions = { ...DEFAULT_EXPORT_OPTIONS, ...options, format: 'svg' as const };

    try {
      // Clone the element to avoid modifying the original
      const clonedElement = this.element.cloneNode(true) as HTMLElement;
      
      // Set dimensions
      clonedElement.style.width = `${exportOptions.width}px`;
      clonedElement.style.height = `${exportOptions.height}px`;
      
      // Create SVG wrapper
      const svgWrapper = document.createElement('div');
      svgWrapper.style.position = 'absolute';
      svgWrapper.style.top = '-9999px';
      svgWrapper.style.left = '-9999px';
      svgWrapper.style.width = `${exportOptions.width}px`;
      svgWrapper.style.height = `${exportOptions.height}px`;
      svgWrapper.style.backgroundColor = exportOptions.background;
      svgWrapper.appendChild(clonedElement);
      
      document.body.appendChild(svgWrapper);

      // Convert to SVG string
      const svgString = await this.elementToSVG(svgWrapper, exportOptions);
      
      // Clean up
      document.body.removeChild(svgWrapper);

      // Add metadata if requested
      const finalSvgString = exportOptions.includeMetadata && this.metadata
        ? this.addMetadataToSVG(svgString, this.metadata)
        : svgString;

      // Create blob and download
      const blob = new Blob([finalSvgString], { type: 'image/svg+xml' });
      await this.downloadBlob(blob, `${exportOptions.filename}.svg`);

    } catch (error) {
      console.error('SVG export failed:', error);
      throw new Error(`SVG export failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Export to PDF format
   */
  async exportToPDF(options: Partial<ExportOptions> = {}): Promise<void> {
    if (!this.element) {
      throw new Error('No element set for export');
    }

    const exportOptions = { ...DEFAULT_EXPORT_OPTIONS, ...options, format: 'pdf' as const };

    try {
      // First export to canvas
      const canvas = await (window as any).html2canvas(this.element, {
        width: exportOptions.width,
        height: exportOptions.height,
        scale: exportOptions.scale,
        backgroundColor: exportOptions.background,
        useCORS: true,
        allowTaint: true,
      });

      // Create PDF
      const pdf = new jsPDF({
        orientation: exportOptions.width > exportOptions.height ? 'landscape' : 'portrait',
        unit: 'px',
        format: [exportOptions.width, exportOptions.height],
      });

      // Add metadata if requested
      if (exportOptions.includeMetadata && this.metadata) {
        pdf.setProperties({
          title: this.metadata.title,
          subject: this.metadata.description || 'Enterprise Architecture Visualization',
          author: this.metadata.authorName || 'Enterprise Architecture Tool',
          creator: 'Enterprise Architecture Visualization Tool',
          // creationDate: new Date(this.metadata.createdAt), // Removed due to type incompatibility
        });

        // Add metadata page
        pdf.addPage();
        this.addMetadataToPDF(pdf, this.metadata);
      }

      // Add the main visualization
      const imgData = canvas.toDataURL('image/png');
      pdf.addImage(
        imgData,
        'PNG',
        0,
        0,
        exportOptions.width,
        exportOptions.height,
        undefined,
        exportOptions.compression ? 'MEDIUM' : 'NONE'
      );

      // Save PDF
      pdf.save(`${exportOptions.filename}.pdf`);

    } catch (error) {
      console.error('PDF export failed:', error);
      throw new Error(`PDF export failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Export to JPEG format
   */
  async exportToJPEG(options: Partial<ExportOptions> = {}): Promise<void> {
    if (!this.element) {
      throw new Error('No element set for export');
    }

    const exportOptions = { ...DEFAULT_EXPORT_OPTIONS, ...options, format: 'jpeg' as const };

    try {
      const canvas = await (window as any).html2canvas(this.element, {
        width: exportOptions.width,
        height: exportOptions.height,
        scale: exportOptions.scale,
        backgroundColor: exportOptions.background,
        useCORS: true,
        allowTaint: true,
      });

      const blob = await new Promise<Blob>((resolve) => {
        canvas.toBlob(resolve, 'image/jpeg', exportOptions.quality);
      });

      if (!blob) {
        throw new Error('Failed to create JPEG blob');
      }

      await this.downloadBlob(blob, `${exportOptions.filename}.jpg`);

    } catch (error) {
      console.error('JPEG export failed:', error);
      throw new Error(`JPEG export failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Export optimization result data to JSON
   */
  async exportDataToJSON(
    optimizationResult: OptimizationResult,
    entities: EntityNode[],
    options: Partial<ExportOptions> = {}
  ): Promise<void> {
    const exportOptions = { ...DEFAULT_EXPORT_OPTIONS, ...options };

    const exportData = {
      metadata: this.metadata || {
        title: 'Enterprise Architecture Data Export',
        createdAt: new Date().toISOString(),
        nodeCount: entities.length,
        edgeCount: optimizationResult.optimizationMetrics.totalNodes,
        layoutAlgorithm: 'unknown',
      },
      entities,
      optimizationResult: {
        layoutDimensions: optimizationResult.layoutDimensions,
        optimizationMetrics: optimizationResult.optimizationMetrics,
        zoomConfiguration: optimizationResult.zoomConfiguration,
        performance: optimizationResult.performance,
      },
      nodes: optimizationResult.optimizedNodes.map(node => ({
        id: node.id,
        position: node.position,
        entity: node.entity,
        layoutProperties: node.layoutProperties,
        visualProperties: node.visualProperties,
      })),
      exportInfo: {
        version: '1.0.0',
        format: 'enterprise-architecture-json',
        exportedAt: new Date().toISOString(),
        tool: 'Enterprise Architecture Visualization Tool',
      },
    };

    const jsonString = JSON.stringify(exportData, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    await this.downloadBlob(blob, `${exportOptions.filename}.json`);
  }

  /**
   * Convert element to SVG string
   */
  private async elementToSVG(element: HTMLElement, options: Required<ExportOptions>): Promise<string> {
    const serializer = new XMLSerializer();
    const svgElement = this.createSVGFromElement(element, options);
    return serializer.serializeToString(svgElement);
  }

  /**
   * Create SVG element from HTML element
   */
  private createSVGFromElement(element: HTMLElement, options: Required<ExportOptions>): SVGElement {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', options.width.toString());
    svg.setAttribute('height', options.height.toString());
    svg.setAttribute('viewBox', `0 0 ${options.width} ${options.height}`);
    svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');

    // Add background
    const background = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    background.setAttribute('width', '100%');
    background.setAttribute('height', '100%');
    background.setAttribute('fill', options.background);
    svg.appendChild(background);

    // Convert HTML to SVG foreignObject
    const foreignObject = document.createElementNS('http://www.w3.org/2000/svg', 'foreignObject');
    foreignObject.setAttribute('width', '100%');
    foreignObject.setAttribute('height', '100%');
    foreignObject.appendChild(element.cloneNode(true));
    svg.appendChild(foreignObject);

    return svg;
  }

  /**
   * Add metadata to SVG string
   */
  private addMetadataToSVG(svgString: string, metadata: ExportMetadata): string {
    const metadataXML = `
      <metadata>
        <rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"
                 xmlns:dc="http://purl.org/dc/elements/1.1/">
          <rdf:Description>
            <dc:title>${metadata.title}</dc:title>
            <dc:description>${metadata.description || ''}</dc:description>
            <dc:creator>${metadata.authorName || 'Enterprise Architecture Tool'}</dc:creator>
            <dc:date>${metadata.createdAt}</dc:date>
            <dc:format>image/svg+xml</dc:format>
            <dc:subject>Enterprise Architecture Visualization</dc:subject>
          </rdf:Description>
        </rdf:RDF>
      </metadata>
    `;

    return svgString.replace('<svg', `<svg${metadataXML}<svg`);
  }

  /**
   * Add metadata to PNG (simplified approach - would need proper PNG metadata library)
   */
  private async addMetadataToPNG(blob: Blob, metadata: ExportMetadata): Promise<void> {
    // For now, just log metadata. In a production environment,
    // you would use a library like png-metadata to embed metadata
    console.log('PNG Metadata:', metadata);
  }

  /**
   * Add metadata page to PDF
   */
  private addMetadataToPDF(pdf: jsPDF, metadata: ExportMetadata): void {
    pdf.setFontSize(20);
    pdf.text(metadata.title, 20, 40);

    pdf.setFontSize(12);
    let yPosition = 80;

    const metadataItems = [
      ['Created:', new Date(metadata.createdAt).toLocaleString()],
      ['Nodes:', metadata.nodeCount.toString()],
      ['Edges:', metadata.edgeCount.toString()],
      ['Layout Algorithm:', metadata.layoutAlgorithm],
      ['Organization:', metadata.organizationName || 'N/A'],
      ['Author:', metadata.authorName || 'N/A'],
      ['Version:', metadata.version || '1.0.0'],
    ];

    metadataItems.forEach(([label, value]) => {
      pdf.text(`${label} ${value}`, 20, yPosition);
      yPosition += 20;
    });

    if (metadata.description) {
      yPosition += 20;
      pdf.text('Description:', 20, yPosition);
      yPosition += 20;
      
      // Split long descriptions into multiple lines
      const lines = pdf.splitTextToSize(metadata.description, 400);
      lines.forEach((line: string) => {
        pdf.text(line, 20, yPosition);
        yPosition += 15;
      });
    }
  }

  /**
   * Download blob as file
   */
  private async downloadBlob(blob: Blob, filename: string): Promise<void> {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.style.display = 'none';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    // Clean up
    setTimeout(() => URL.revokeObjectURL(url), 100);
  }

  /**
   * Generate export from optimization result
   */
  static async exportOptimizationResult(
    optimizationResult: OptimizationResult,
    entities: EntityNode[],
    element: HTMLElement,
    options: Partial<ExportOptions> & { 
      metadata?: Partial<ExportMetadata>;
    } = {}
  ): Promise<void> {
    const exporter = new TreeVisualizationExporter(element);
    
    // Set metadata
    exporter.setMetadata({
      title: 'Enterprise Architecture Tree Visualization',
      nodeCount: optimizationResult.optimizationMetrics.totalNodes,
      edgeCount: optimizationResult.optimizedNodes.reduce((sum, node) => sum + node.children.length, 0),
      layoutAlgorithm: 'optimized',
      ...options.metadata,
    });

    // Export based on format
    switch (options.format) {
      case 'png':
        await exporter.exportToPNG(options);
        break;
      case 'svg':
        await exporter.exportToSVG(options);
        break;
      case 'pdf':
        await exporter.exportToPDF(options);
        break;
      case 'jpeg':
        await exporter.exportToJPEG(options);
        break;
      default:
        await exporter.exportToPNG(options);
    }
  }
}

// Utility functions for common export operations
export const exportUtils = {
  /**
   * Quick PNG export with default settings
   */
  async exportPNG(element: HTMLElement, filename = 'tree-visualization'): Promise<void> {
    const exporter = new TreeVisualizationExporter(element);
    await exporter.exportToPNG({ filename });
  },

  /**
   * Quick SVG export with default settings
   */
  async exportSVG(element: HTMLElement, filename = 'tree-visualization'): Promise<void> {
    const exporter = new TreeVisualizationExporter(element);
    await exporter.exportToSVG({ filename });
  },

  /**
   * Quick PDF export with default settings
   */
  async exportPDF(element: HTMLElement, filename = 'tree-visualization'): Promise<void> {
    const exporter = new TreeVisualizationExporter(element);
    await exporter.exportToPDF({ filename });
  },

  /**
   * Export data to JSON format
   */
  async exportDataToJSON(
    optimizationResult: OptimizationResult,
    entities: EntityNode[],
    filename = 'architecture-data'
  ): Promise<void> {
    const exporter = new TreeVisualizationExporter();
    await exporter.exportDataToJSON(optimizationResult, entities, { filename });
  },

  /**
   * Export with custom metadata
   */
  async exportWithMetadata(
    element: HTMLElement,
    optimizationResult: OptimizationResult,
    entities: EntityNode[],
    options: ExportOptions & { metadata: ExportMetadata }
  ): Promise<void> {
    await TreeVisualizationExporter.exportOptimizationResult(
      optimizationResult,
      entities,
      element,
      options
    );
  },

  /**
   * Batch export multiple formats
   */
  async exportMultipleFormats(
    element: HTMLElement,
    optimizationResult: OptimizationResult,
    entities: EntityNode[],
    formats: ExportOptions['format'][],
    baseOptions: Partial<ExportOptions> = {}
  ): Promise<void> {
    const exporter = new TreeVisualizationExporter(element);
    exporter.setMetadata({
      title: 'Enterprise Architecture Tree Visualization',
      nodeCount: optimizationResult.optimizationMetrics.totalNodes,
      edgeCount: optimizationResult.optimizedNodes.reduce((sum, node) => sum + node.children.length, 0),
    });

    await Promise.all(
      formats.map(async (format) => {
        const options = { ...baseOptions, format };
        switch (format) {
          case 'png':
            await exporter.exportToPNG(options);
            break;
          case 'svg':
            await exporter.exportToSVG(options);
            break;
          case 'pdf':
            await exporter.exportToPDF(options);
            break;
          case 'jpeg':
            await exporter.exportToJPEG(options);
            break;
        }
      })
    );
  },
};

export default TreeVisualizationExporter; 