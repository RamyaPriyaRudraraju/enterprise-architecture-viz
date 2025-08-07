import React, { useState, useCallback, useEffect } from 'react';
import { TreeVisualization } from './TreeVisualization';
import { TreeVisualizationControls } from './TreeVisualizationControls';
import UploadZone from './UploadZone';
import { 
  useTreeOptimizer,
  useHierarchyBuilder,
  useDomainClassifier,
  useRelationshipMapping,
} from '@/hooks';
import { 
  EntityNode, 
  LayerType, 
  DomainType, 
  LayoutAlgorithm
} from '@/types';
import { exportUtils } from '@/utils';
import {
  RefreshCw,
  Settings,
  Download,
  CheckCircle,
  AlertCircle,
} from 'lucide-react';

interface ProcessingStage {
  id: string;
  name: string;
  description: string;
  status: 'pending' | 'processing' | 'completed' | 'error';
  progress: number;
  error?: string;
  duration?: number;
}

export const IntegratedTreeView: React.FC = () => {
  // State management for different services
  const [entities, setEntities] = useState<EntityNode[]>([]);
  const [currentStage, setCurrentStage] = useState<string>('upload');
  const [processingStages, setProcessingStages] = useState<ProcessingStage[]>([]);
  const [showControls, setShowControls] = useState(false);
  const [selectedNodeIds, setSelectedNodeIds] = useState<string[]>([]);

  // Service hooks
  const {
    optimizationResult,
    isOptimizing,
    optimizationProgress,
    optimizeTree,
    clearOptimization,
    setLayoutAlgorithm,
    getAvailableAlgorithms,
    setPerformanceMode,
    viewport,
    updateViewport,
    fitToContent,
    getLayoutQuality,
    getPerformanceRecommendations,
  } = useTreeOptimizer();

  const {
    classifications,
    isClassifying,
    classificationProgress,
    classifyEntities,
    getDomainDistribution,
  } = useDomainClassifier();

  const {
    hierarchyStructure,
    isBuilding,
    buildHierarchy,
  } = useHierarchyBuilder();

  const {
    mappingResult,
    isMapping,
    mapRelationships,
  } = useRelationshipMapping();

  // Filter states for visualization controls
  const [filteredLayers, setFilteredLayers] = useState<LayerType[]>(Object.values(LayerType));
  const [filteredDomains, setFilteredDomains] = useState<DomainType[]>(Object.values(DomainType));
  const [layoutAlgorithm, setLayoutAlgorithmState] = useState<LayoutAlgorithm>('hierarchical-top-down');
  const [performanceMode, setPerformanceModeState] = useState<'quality' | 'balanced' | 'performance'>('balanced');
  const [animationEnabled, setAnimationEnabled] = useState(true);
  const [animationSpeed, setAnimationSpeed] = useState(1);
  const [showMinimap, setShowMinimap] = useState(true);
  const [showControlsPanel, setShowControlsPanel] = useState(true);
  const [showBackground, setShowBackground] = useState(true);
  const [showGrid, setShowGrid] = useState(false);

  // Initialize processing stages
  useEffect(() => {
    setProcessingStages([
      {
        id: 'upload',
        name: 'File Upload',
        description: 'Upload and parse Excel file',
        status: 'pending',
        progress: 0,
      },
      {
        id: 'classification',
        name: 'Domain Classification',
        description: 'Classify entities by enterprise domains',
        status: 'pending',
        progress: 0,
      },
      {
        id: 'relationships',
        name: 'Relationship Mapping',
        description: 'Analyze entity relationships and dependencies',
        status: 'pending',
        progress: 0,
      },
      {
        id: 'hierarchy',
        name: 'Hierarchy Building',
        description: 'Build hierarchical tree structures',
        status: 'pending',
        progress: 0,
      },
      {
        id: 'optimization',
        name: 'Tree Optimization',
        description: 'Optimize layout for visual clarity and performance',
        status: 'pending',
        progress: 0,
      },
    ]);
  }, []);

  // Update processing stage status
  const updateStageStatus = useCallback((
    stageId: string, 
    status: ProcessingStage['status'], 
    progress: number = 0,
    error?: string
  ) => {
    setProcessingStages(prev => prev.map(stage => 
      stage.id === stageId 
        ? { ...stage, status, progress, error }
        : stage
    ));
  }, []);

  // Handle file upload and start processing pipeline
  const handleFileUpload = useCallback(async (uploadedEntities: EntityNode[]) => {
    try {
      setEntities(uploadedEntities);
      setCurrentStage('classification');
      updateStageStatus('upload', 'completed', 100);

      console.log(`Starting processing pipeline with ${uploadedEntities.length} entities`);

      // Stage 1: Domain Classification
      updateStageStatus('classification', 'processing', 0);
      try {
        await classifyEntities(uploadedEntities);
        updateStageStatus('classification', 'completed', 100);
        console.log('Domain classification completed');
      } catch (error) {
        updateStageStatus('classification', 'error', 0, error instanceof Error ? error.message : 'Classification failed');
        return;
      }

      // Stage 2: Relationship Mapping
      setCurrentStage('relationships');
      updateStageStatus('relationships', 'processing', 0);
      try {
        await mapRelationships(uploadedEntities);
        updateStageStatus('relationships', 'completed', 100);
        console.log('Relationship mapping completed');
      } catch (error) {
        updateStageStatus('relationships', 'error', 0, error instanceof Error ? error.message : 'Relationship mapping failed');
        return;
      }

      // Stage 3: Hierarchy Building
      setCurrentStage('hierarchy');
      updateStageStatus('hierarchy', 'processing', 0);
      try {
        await buildHierarchy(uploadedEntities);
        updateStageStatus('hierarchy', 'completed', 100);
        console.log('Hierarchy building completed');
      } catch (error) {
        updateStageStatus('hierarchy', 'error', 0, error instanceof Error ? error.message : 'Hierarchy building failed');
        return;
      }

      // Stage 4: Tree Optimization
      setCurrentStage('optimization');
      updateStageStatus('optimization', 'processing', 0);
      try {
        await optimizeTree(uploadedEntities);
        updateStageStatus('optimization', 'completed', 100);
        setCurrentStage('visualization');
        console.log('Tree optimization completed');
        
        // Auto-fit view after optimization
        setTimeout(() => {
          fitToContent();
        }, 500);
      } catch (error) {
        updateStageStatus('optimization', 'error', 0, error instanceof Error ? error.message : 'Tree optimization failed');
        return;
      }

    } catch (error) {
      console.error('Processing pipeline failed:', error);
    }
  }, [
    classifyEntities,
    mapRelationships,
    buildHierarchy,
    optimizeTree,
    updateStageStatus,
    fitToContent,
  ]);

  // Handle layout algorithm change
  const handleLayoutAlgorithmChange = useCallback(async (algorithm: LayoutAlgorithm) => {
    setLayoutAlgorithmState(algorithm);
    await setLayoutAlgorithm(algorithm);
  }, [setLayoutAlgorithm]);

  // Handle performance mode change
  const handlePerformanceModeChange = useCallback(async (mode: 'quality' | 'balanced' | 'performance') => {
    setPerformanceModeState(mode);
    await setPerformanceMode(mode);
  }, [setPerformanceMode]);

  // Handle view settings change
  const handleViewChange = useCallback((view: { 
    minimap?: boolean; 
    controls?: boolean; 
    background?: boolean; 
    grid?: boolean; 
  }) => {
    if (view.minimap !== undefined) setShowMinimap(view.minimap);
    if (view.controls !== undefined) setShowControlsPanel(view.controls);
    if (view.background !== undefined) setShowBackground(view.background);
    if (view.grid !== undefined) setShowGrid(view.grid);
  }, []);

  // Handle animation settings change
  const handleAnimationChange = useCallback((enabled: boolean, speed: number) => {
    setAnimationEnabled(enabled);
    setAnimationSpeed(speed);
  }, []);

  // Handle node selection
  const handleNodeSelect = useCallback((node: EntityNode) => {
    setSelectedNodeIds([node.id]);
    console.log('Selected node:', node);
  }, []);

  const handleNodesSelect = useCallback((nodes: EntityNode[]) => {
    setSelectedNodeIds(nodes.map(node => node.id));
    console.log('Selected nodes:', nodes.length);
  }, []);

  // Export functions
  const handleExportPNG = useCallback(async () => {
    const element = document.getElementById('tree-visualization-container');
    if (element && optimizationResult) {
      try {
        await exportUtils.exportPNG(element, 'enterprise-architecture-tree');
      } catch (error) {
        console.error('PNG export failed:', error);
      }
    }
  }, [optimizationResult]);

  const handleExportSVG = useCallback(async () => {
    const element = document.getElementById('tree-visualization-container');
    if (element && optimizationResult) {
      try {
        await exportUtils.exportSVG(element, 'enterprise-architecture-tree');
      } catch (error) {
        console.error('SVG export failed:', error);
      }
    }
  }, [optimizationResult]);

  const handleExportPDF = useCallback(async () => {
    const element = document.getElementById('tree-visualization-container');
    if (element && optimizationResult) {
      try {
        await exportUtils.exportPDF(element, 'enterprise-architecture-tree');
      } catch (error) {
        console.error('PDF export failed:', error);
      }
    }
  }, [optimizationResult]);

  // Clear all data and reset
  const handleReset = useCallback(() => {
    setEntities([]);
    setSelectedNodeIds([]);
    setCurrentStage('upload');
    clearOptimization();
    setProcessingStages(prev => prev.map(stage => ({ 
      ...stage, 
      status: 'pending', 
      progress: 0, 
      error: undefined 
    })));
  }, [clearOptimization]);

  // Calculate metrics for display
  const metrics = React.useMemo(() => {
    if (!optimizationResult) return null;

    const domainDistribution = getDomainDistribution(entities);
    const layoutQuality = getLayoutQuality();
    const recommendations = getPerformanceRecommendations();

    return {
      totalNodes: optimizationResult.optimizationMetrics.totalNodes,
      visibleNodes: optimizationResult.optimizationMetrics.visibleNodes,
      virtualizedNodes: optimizationResult.optimizationMetrics.virtualizedNodes,
      collisions: optimizationResult.optimizationMetrics.collisionCount,
      edgeCrossings: optimizationResult.optimizationMetrics.edgeCrossings,
      layoutQuality: Math.round(layoutQuality * 100),
      processingTime: optimizationResult.optimizationMetrics.processingTime,
      domainCount: Object.keys(domainDistribution).length,
      selectedCount: selectedNodeIds.length,
      recommendations,
    };
  }, [optimizationResult, getDomainDistribution, getLayoutQuality, getPerformanceRecommendations, selectedNodeIds, entities]);

  return (
    <div className="h-full flex flex-col bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Enterprise Architecture Tree View</h1>
            <p className="text-sm text-gray-600 mt-1">
              Interactive visualization of enterprise architecture with advanced analytics
            </p>
          </div>
          
          <div className="flex items-center space-x-3">
            {/* Processing Status */}
            {currentStage !== 'upload' && currentStage !== 'visualization' && (
              <div className="flex items-center space-x-2 px-3 py-2 bg-blue-50 rounded-lg">
                <RefreshCw className="w-4 h-4 text-blue-600 animate-spin" />
                <span className="text-sm text-blue-800">
                  Processing {currentStage}...
                </span>
              </div>
            )}

            {/* Controls Toggle */}
            <button
              onClick={() => setShowControls(!showControls)}
              className={`p-2 rounded-lg transition-colors ${
                showControls 
                  ? 'bg-blue-100 text-blue-800' 
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
              title="Toggle Controls"
            >
              <Settings className="w-5 h-5" />
            </button>

            {/* Export Menu */}
            {optimizationResult && (
              <div className="relative">
                <div className="flex space-x-1">
                  <button
                    onClick={handleExportPNG}
                    className="px-3 py-2 text-sm bg-green-100 text-green-800 rounded-lg hover:bg-green-200 flex items-center space-x-1"
                    title="Export as PNG"
                  >
                    <Download className="w-4 h-4" />
                    <span>PNG</span>
                  </button>
                  <button
                    onClick={handleExportSVG}
                    className="px-3 py-2 text-sm bg-blue-100 text-blue-800 rounded-lg hover:bg-blue-200 flex items-center space-x-1"
                    title="Export as SVG"
                  >
                    <Download className="w-4 h-4" />
                    <span>SVG</span>
                  </button>
                  <button
                    onClick={handleExportPDF}
                    className="px-3 py-2 text-sm bg-red-100 text-red-800 rounded-lg hover:bg-red-200 flex items-center space-x-1"
                    title="Export as PDF"
                  >
                    <Download className="w-4 h-4" />
                    <span>PDF</span>
                  </button>
                </div>
              </div>
            )}

            {/* Reset Button */}
            {entities.length > 0 && (
              <button
                onClick={handleReset}
                className="px-4 py-2 text-sm bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
              >
                Reset
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Panel - Controls and Status */}
        {showControls && (
          <div className="w-96 bg-white border-r border-gray-200 flex flex-col overflow-hidden">
            {/* Processing Stages */}
            <div className="p-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900 mb-3">Processing Pipeline</h3>
              <div className="space-y-3">
                {processingStages.map((stage, index) => (
                  <div key={stage.id} className="flex items-center space-x-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                      stage.status === 'completed' 
                        ? 'bg-green-100 text-green-800'
                        : stage.status === 'processing'
                        ? 'bg-blue-100 text-blue-800'
                        : stage.status === 'error'
                        ? 'bg-red-100 text-red-800'
                        : 'bg-gray-100 text-gray-600'
                    }`}>
                      {stage.status === 'completed' ? (
                        <CheckCircle className="w-4 h-4" />
                      ) : stage.status === 'error' ? (
                        <AlertCircle className="w-4 h-4" />
                      ) : (
                        index + 1
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900">{stage.name}</p>
                      <p className="text-xs text-gray-500">{stage.description}</p>
                      {stage.status === 'processing' && (
                        <div className="mt-1 w-full bg-gray-200 rounded-full h-1">
                          <div 
                            className="bg-blue-600 h-1 rounded-full transition-all duration-300"
                            style={{ width: `${stage.progress}%` }}
                          />
                        </div>
                      )}
                      {stage.error && (
                        <p className="text-xs text-red-600 mt-1">{stage.error}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Metrics Dashboard */}
            {metrics && (
              <div className="p-4 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900 mb-3">Metrics</h3>
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-blue-50 rounded-lg p-3">
                    <div className="text-lg font-bold text-blue-900">{metrics.totalNodes}</div>
                    <div className="text-xs text-blue-600">Total Nodes</div>
                  </div>
                  <div className="bg-green-50 rounded-lg p-3">
                    <div className="text-lg font-bold text-green-900">{metrics.visibleNodes}</div>
                    <div className="text-xs text-green-600">Visible</div>
                  </div>
                  <div className="bg-purple-50 rounded-lg p-3">
                    <div className="text-lg font-bold text-purple-900">{metrics.layoutQuality}%</div>
                    <div className="text-xs text-purple-600">Quality</div>
                  </div>
                  <div className="bg-orange-50 rounded-lg p-3">
                    <div className="text-lg font-bold text-orange-900">{metrics.processingTime}ms</div>
                    <div className="text-xs text-orange-600">Process Time</div>
                  </div>
                </div>

                {metrics.recommendations.length > 0 && (
                  <div className="mt-3 p-2 bg-yellow-50 rounded-lg">
                    <h4 className="text-xs font-medium text-yellow-800 mb-1">Recommendations</h4>
                    <ul className="text-xs text-yellow-700 space-y-1">
                      {metrics.recommendations.slice(0, 2).map((rec, index) => (
                        <li key={index}>• {rec}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {/* Visualization Controls */}
            {optimizationResult && (
              <div className="flex-1 overflow-auto">
                <TreeVisualizationControls
                  filteredLayers={filteredLayers}
                  filteredDomains={filteredDomains}
                  onLayerFilterChange={setFilteredLayers}
                  onDomainFilterChange={setFilteredDomains}
                  showMinimap={showMinimap}
                  showControls={showControlsPanel}
                  showBackground={showBackground}
                  showGrid={showGrid}
                  onViewChange={handleViewChange}
                  layoutAlgorithm={layoutAlgorithm}
                  onLayoutAlgorithmChange={handleLayoutAlgorithmChange}
                  performanceMode={performanceMode}
                  onPerformanceModeChange={handlePerformanceModeChange}
                  animationEnabled={animationEnabled}
                  animationSpeed={animationSpeed}
                  onAnimationChange={handleAnimationChange}
                  nodeCount={metrics?.totalNodes || 0}
                  edgeCount={metrics?.totalNodes || 0}
                  selectedCount={metrics?.selectedCount || 0}
                  virtualizedCount={metrics?.virtualizedNodes || 0}
                />
              </div>
            )}
          </div>
        )}

        {/* Main Visualization Area */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {currentStage === 'upload' ? (
            // Upload Zone
            <div className="flex-1 flex items-center justify-center p-8">
              <div className="w-full max-w-2xl">
                <UploadZone
                  onFileUpload={handleFileUpload}
                />
              </div>
            </div>
          ) : currentStage === 'visualization' && optimizationResult ? (
            // Tree Visualization
            <div 
              id="tree-visualization-container"
              className="flex-1 overflow-hidden"
            >
              <TreeVisualization
                optimizationResult={optimizationResult}
                viewport={viewport}
                onNodeSelect={handleNodeSelect}
                onNodesSelect={handleNodesSelect}
                className="h-full"
              />
            </div>
          ) : (
            // Processing View
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <RefreshCw className="w-12 h-12 text-blue-600 animate-spin mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  Processing Your Data
                </h3>
                <p className="text-gray-600 mb-4">
                  Running {currentStage} analysis...
                </p>
                
                {/* Current Stage Progress */}
                {(isClassifying || isMapping || isBuilding || isOptimizing) && (
                  <div className="w-64 mx-auto">
                    <div className="bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                        style={{ 
                          width: `${
                            classificationProgress?.progress ||
                            optimizationProgress?.progress ||
                            0
                          }%` 
                        }}
                      />
                    </div>
                    <p className="text-sm text-gray-500 mt-2">
                      {classificationProgress?.message ||
                       optimizationProgress?.message ||
                       'Processing...'}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default IntegratedTreeView; 