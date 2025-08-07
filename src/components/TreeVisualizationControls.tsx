import React, { useState, useCallback } from 'react';
import { 
  Settings,
  Filter,
  Eye,
  EyeOff,
  Layers,
  Grid,
  Zap,
  Palette,
  MoreHorizontal,
  ChevronDown,
  ChevronRight,
} from 'lucide-react';

import { 
  LayerType, 
  DomainType, 
  OptimizationConfig,
  LayoutAlgorithm 
} from '@/types';

interface TreeVisualizationControlsProps {
  // Filter states
  filteredLayers: LayerType[];
  filteredDomains: DomainType[];
  onLayerFilterChange: (layers: LayerType[]) => void;
  onDomainFilterChange: (domains: DomainType[]) => void;
  
  // View states
  showMinimap: boolean;
  showControls: boolean;
  showBackground: boolean;
  showGrid: boolean;
  onViewChange: (view: { minimap?: boolean; controls?: boolean; background?: boolean; grid?: boolean }) => void;
  
  // Layout configuration
  layoutAlgorithm: LayoutAlgorithm;
  onLayoutAlgorithmChange: (algorithm: LayoutAlgorithm) => void;
  
  // Performance settings
  performanceMode: 'quality' | 'balanced' | 'performance';
  onPerformanceModeChange: (mode: 'quality' | 'balanced' | 'performance') => void;
  
  // Animation settings
  animationEnabled: boolean;
  animationSpeed: number;
  onAnimationChange: (enabled: boolean, speed: number) => void;
  
  // Statistics
  nodeCount: number;
  edgeCount: number;
  selectedCount: number;
  virtualizedCount: number;
}

const DOMAIN_GROUPS = {
  'Core Business': [DomainType.BUSINESS, DomainType.FINANCE, DomainType.OPERATIONS],
  'Technology': [DomainType.TECHNOLOGY, DomainType.DATA, DomainType.INFRASTRUCTURE],
  'Security & Compliance': [DomainType.SECURITY, DomainType.GOVERNANCE, DomainType.RISK, DomainType.COMPLIANCE, DomainType.LEGAL],
  'Human Resources': [DomainType.HUMAN_RESOURCES, DomainType.MARKETING, DomainType.SALES, DomainType.CUSTOMER_SERVICE],
  'Operations': [DomainType.SUPPLY_CHAIN, DomainType.QUALITY_ASSURANCE, DomainType.PROJECT_MANAGEMENT, DomainType.VENDOR_MANAGEMENT],
  'Innovation': [DomainType.RESEARCH_DEVELOPMENT],
};

const LAYOUT_ALGORITHMS: { value: LayoutAlgorithm; label: string; description: string }[] = [
  { value: 'hierarchical-top-down', label: 'Hierarchical (Top-Down)', description: 'Traditional top-down tree layout' },
  { value: 'hierarchical-bottom-up', label: 'Hierarchical (Bottom-Up)', description: 'Bottom-up tree layout' },
  { value: 'hierarchical-left-right', label: 'Hierarchical (Left-Right)', description: 'Left-to-right tree layout' },
  { value: 'hierarchical-right-left', label: 'Hierarchical (Right-Left)', description: 'Right-to-left tree layout' },
  { value: 'radial-standard', label: 'Radial Standard', description: 'Root at center, children in circles' },
  { value: 'radial-layered', label: 'Radial Layered', description: 'Depth-based concentric rings' },
  { value: 'radial-spiral', label: 'Radial Spiral', description: 'Spiral arrangement pattern' },
  { value: 'force-directed-standard', label: 'Force-Directed', description: 'Physics-based layout' },
  { value: 'force-directed-hierarchical', label: 'Force-Directed (Hierarchical)', description: 'Constrained force layout' },
  { value: 'compact-rectangular', label: 'Compact Rectangular', description: 'Space-efficient rectangular packing' },
  { value: 'compact-circular', label: 'Compact Circular', description: 'Circular space packing' },
  { value: 'organic-flow', label: 'Organic Flow', description: 'Natural flowing arrangement' },
  { value: 'timeline-horizontal', label: 'Timeline (Horizontal)', description: 'Horizontal timeline layout' },
  { value: 'timeline-vertical', label: 'Timeline (Vertical)', description: 'Vertical timeline layout' },
];

export const TreeVisualizationControls: React.FC<TreeVisualizationControlsProps> = ({
  filteredLayers,
  filteredDomains,
  onLayerFilterChange,
  onDomainFilterChange,
  showMinimap,
  showControls,
  showBackground,
  showGrid,
  onViewChange,
  layoutAlgorithm,
  onLayoutAlgorithmChange,
  performanceMode,
  onPerformanceModeChange,
  animationEnabled,
  animationSpeed,
  onAnimationChange,
  nodeCount,
  edgeCount,
  selectedCount,
  virtualizedCount,
}) => {
  const [activeTab, setActiveTab] = useState<'filters' | 'layout' | 'view' | 'performance'>('filters');
  const [expandedDomainGroups, setExpandedDomainGroups] = useState<string[]>(['Core Business']);

  // Layer filter handlers
  const toggleLayer = useCallback((layer: LayerType) => {
    const newLayers = filteredLayers.includes(layer)
      ? filteredLayers.filter(l => l !== layer)
      : [...filteredLayers, layer];
    onLayerFilterChange(newLayers);
  }, [filteredLayers, onLayerFilterChange]);

  const toggleAllLayers = useCallback(() => {
    const allLayers = Object.values(LayerType);
    onLayerFilterChange(filteredLayers.length === allLayers.length ? [] : allLayers);
  }, [filteredLayers, onLayerFilterChange]);

  // Domain filter handlers
  const toggleDomain = useCallback((domain: DomainType) => {
    const newDomains = filteredDomains.includes(domain)
      ? filteredDomains.filter(d => d !== domain)
      : [...filteredDomains, domain];
    onDomainFilterChange(newDomains);
  }, [filteredDomains, onDomainFilterChange]);

  const toggleDomainGroup = useCallback((groupDomains: DomainType[]) => {
    const allSelected = groupDomains.every(domain => filteredDomains.includes(domain));
    let newDomains: DomainType[];
    
    if (allSelected) {
      // Deselect all in group
      newDomains = filteredDomains.filter(domain => !groupDomains.includes(domain));
    } else {
      // Select all in group
      newDomains = [...new Set([...filteredDomains, ...groupDomains])];
    }
    
    onDomainFilterChange(newDomains);
  }, [filteredDomains, onDomainFilterChange]);

  const toggleAllDomains = useCallback(() => {
    const allDomains = Object.values(DomainType);
    onDomainFilterChange(filteredDomains.length === allDomains.length ? [] : allDomains);
  }, [filteredDomains, onDomainFilterChange]);

  const toggleDomainGroupExpansion = useCallback((groupName: string) => {
    setExpandedDomainGroups(prev => 
      prev.includes(groupName)
        ? prev.filter(name => name !== groupName)
        : [...prev, groupName]
    );
  }, []);

  return (
    <div className="bg-white rounded-lg shadow-lg border border-gray-200 w-80">
      {/* Header */}
      <div className="border-b border-gray-200 p-4">
        <h3 className="text-lg font-medium text-gray-900 flex items-center">
          <Settings className="w-5 h-5 mr-2" />
          Visualization Controls
        </h3>
        
        {/* Statistics */}
        <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
          <div className="bg-blue-50 rounded-lg p-2">
            <div className="text-blue-600 font-medium">{nodeCount}</div>
            <div className="text-blue-500 text-xs">Nodes</div>
          </div>
          <div className="bg-green-50 rounded-lg p-2">
            <div className="text-green-600 font-medium">{edgeCount}</div>
            <div className="text-green-500 text-xs">Edges</div>
          </div>
          <div className="bg-purple-50 rounded-lg p-2">
            <div className="text-purple-600 font-medium">{selectedCount}</div>
            <div className="text-purple-500 text-xs">Selected</div>
          </div>
          <div className="bg-orange-50 rounded-lg p-2">
            <div className="text-orange-600 font-medium">{virtualizedCount}</div>
            <div className="text-orange-500 text-xs">Virtualized</div>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="border-b border-gray-200">
        <nav className="flex">
          {[
            { id: 'filters', label: 'Filters', icon: Filter },
            { id: 'layout', label: 'Layout', icon: Grid },
            { id: 'view', label: 'View', icon: Eye },
            { id: 'performance', label: 'Performance', icon: Zap },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex-1 px-3 py-2 text-sm font-medium border-b-2 transition-colors ${
                activeTab === tab.id
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <tab.icon className="w-4 h-4 mx-auto mb-1" />
              <div>{tab.label}</div>
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="p-4 max-h-96 overflow-y-auto">
        {/* Filters Tab */}
        {activeTab === 'filters' && (
          <div className="space-y-6">
            {/* Layer Filters */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-sm font-medium text-gray-900 flex items-center">
                  <Layers className="w-4 h-4 mr-2" />
                  Architecture Layers
                </h4>
                <button
                  onClick={toggleAllLayers}
                  className="text-xs text-blue-600 hover:text-blue-800"
                >
                  {filteredLayers.length === Object.values(LayerType).length ? 'None' : 'All'}
                </button>
              </div>
              
              <div className="space-y-2">
                {Object.values(LayerType).map(layer => (
                  <label key={layer} className="flex items-center">
                    <input
                      type="checkbox"
                      checked={filteredLayers.includes(layer)}
                      onChange={() => toggleLayer(layer)}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="ml-2 text-sm text-gray-700 capitalize">
                      {layer.toLowerCase().replace('_', ' ')}
                    </span>
                    <span className="ml-auto text-xs text-gray-500">
                      {/* Node count would go here */}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            {/* Domain Filters */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-sm font-medium text-gray-900">
                  Enterprise Domains
                </h4>
                <button
                  onClick={toggleAllDomains}
                  className="text-xs text-blue-600 hover:text-blue-800"
                >
                  {filteredDomains.length === Object.values(DomainType).length ? 'None' : 'All'}
                </button>
              </div>
              
              <div className="space-y-2">
                {Object.entries(DOMAIN_GROUPS).map(([groupName, groupDomains]) => {
                  const isExpanded = expandedDomainGroups.includes(groupName);
                  const allSelected = groupDomains.every(domain => filteredDomains.includes(domain));
                  const someSelected = groupDomains.some(domain => filteredDomains.includes(domain));
                  
                  return (
                    <div key={groupName}>
                      <div className="flex items-center">
                        <button
                          onClick={() => toggleDomainGroupExpansion(groupName)}
                          className="flex items-center flex-1 text-left py-1"
                        >
                          {isExpanded ? (
                            <ChevronDown className="w-4 h-4 mr-1 text-gray-400" />
                          ) : (
                            <ChevronRight className="w-4 h-4 mr-1 text-gray-400" />
                          )}
                          <span className="text-sm font-medium text-gray-700">{groupName}</span>
                        </button>
                        <input
                          type="checkbox"
                          checked={allSelected}
                          ref={input => {
                            if (input) input.indeterminate = someSelected && !allSelected;
                          }}
                          onChange={() => toggleDomainGroup(groupDomains)}
                          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                      </div>
                      
                      {isExpanded && (
                        <div className="ml-5 mt-1 space-y-1">
                          {groupDomains.map(domain => (
                            <label key={domain} className="flex items-center">
                              <input
                                type="checkbox"
                                checked={filteredDomains.includes(domain)}
                                onChange={() => toggleDomain(domain)}
                                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                              />
                              <span className="ml-2 text-xs text-gray-600">
                                {domain.toLowerCase().replace(/_/g, ' ')}
                              </span>
                            </label>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Layout Tab */}
        {activeTab === 'layout' && (
          <div className="space-y-6">
            {/* Layout Algorithm */}
            <div>
              <h4 className="text-sm font-medium text-gray-900 mb-3">Layout Algorithm</h4>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {LAYOUT_ALGORITHMS.map(algorithm => (
                  <label key={algorithm.value} className="flex items-start">
                    <input
                      type="radio"
                      name="layout-algorithm"
                      value={algorithm.value}
                      checked={layoutAlgorithm === algorithm.value}
                      onChange={() => onLayoutAlgorithmChange(algorithm.value)}
                      className="mt-1 border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <div className="ml-2">
                      <div className="text-sm text-gray-900">{algorithm.label}</div>
                      <div className="text-xs text-gray-500">{algorithm.description}</div>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            {/* Animation Settings */}
            <div>
              <h4 className="text-sm font-medium text-gray-900 mb-3">Animation</h4>
              <div className="space-y-3">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={animationEnabled}
                    onChange={(e) => onAnimationChange(e.target.checked, animationSpeed)}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="ml-2 text-sm text-gray-700">Enable animations</span>
                </label>
                
                {animationEnabled && (
                  <div>
                    <label className="block text-xs text-gray-600 mb-1">
                      Animation Speed: {animationSpeed}x
                    </label>
                    <input
                      type="range"
                      min="0.5"
                      max="3"
                      step="0.5"
                      value={animationSpeed}
                      onChange={(e) => onAnimationChange(animationEnabled, parseFloat(e.target.value))}
                      className="w-full"
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* View Tab */}
        {activeTab === 'view' && (
          <div className="space-y-6">
            {/* View Components */}
            <div>
              <h4 className="text-sm font-medium text-gray-900 mb-3">View Components</h4>
              <div className="space-y-3">
                <label className="flex items-center justify-between">
                  <span className="text-sm text-gray-700">Minimap</span>
                  <input
                    type="checkbox"
                    checked={showMinimap}
                    onChange={(e) => onViewChange({ minimap: e.target.checked })}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                </label>
                
                <label className="flex items-center justify-between">
                  <span className="text-sm text-gray-700">Zoom Controls</span>
                  <input
                    type="checkbox"
                    checked={showControls}
                    onChange={(e) => onViewChange({ controls: e.target.checked })}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                </label>
                
                <label className="flex items-center justify-between">
                  <span className="text-sm text-gray-700">Background Pattern</span>
                  <input
                    type="checkbox"
                    checked={showBackground}
                    onChange={(e) => onViewChange({ background: e.target.checked })}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                </label>
                
                <label className="flex items-center justify-between">
                  <span className="text-sm text-gray-700">Grid Lines</span>
                  <input
                    type="checkbox"
                    checked={showGrid}
                    onChange={(e) => onViewChange({ grid: e.target.checked })}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                </label>
              </div>
            </div>

            {/* Visual Styling */}
            <div>
              <h4 className="text-sm font-medium text-gray-900 mb-3 flex items-center">
                <Palette className="w-4 h-4 mr-2" />
                Visual Styling
              </h4>
              <div className="text-sm text-gray-600">
                Node colors are automatically assigned based on:
                <ul className="list-disc list-inside mt-1 space-y-1">
                  <li>Layer type (background gradient)</li>
                  <li>Domain type (indicator color)</li>
                  <li>Entity criticality (accent colors)</li>
                  <li>Selection state (highlighting)</li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* Performance Tab */}
        {activeTab === 'performance' && (
          <div className="space-y-6">
            {/* Performance Mode */}
            <div>
              <h4 className="text-sm font-medium text-gray-900 mb-3">Performance Mode</h4>
              <div className="space-y-2">
                {[
                  { 
                    value: 'quality', 
                    label: 'Quality', 
                    description: 'Best visual quality, slower for large datasets' 
                  },
                  { 
                    value: 'balanced', 
                    label: 'Balanced', 
                    description: 'Good balance of quality and performance' 
                  },
                  { 
                    value: 'performance', 
                    label: 'Performance', 
                    description: 'Best performance, reduced visual quality' 
                  },
                ].map(mode => (
                  <label key={mode.value} className="flex items-start">
                    <input
                      type="radio"
                      name="performance-mode"
                      value={mode.value}
                      checked={performanceMode === mode.value}
                      onChange={() => onPerformanceModeChange(mode.value as any)}
                      className="mt-1 border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <div className="ml-2">
                      <div className="text-sm text-gray-900">{mode.label}</div>
                      <div className="text-xs text-gray-500">{mode.description}</div>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            {/* Performance Metrics */}
            <div>
              <h4 className="text-sm font-medium text-gray-900 mb-3">Performance Metrics</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Virtualization:</span>
                  <span className="text-gray-900">
                    {virtualizedCount > 0 ? 'Active' : 'Disabled'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Visible Ratio:</span>
                  <span className="text-gray-900">
                    {nodeCount > 0 ? Math.round(((nodeCount - virtualizedCount) / nodeCount) * 100) : 0}%
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Memory Usage:</span>
                  <span className="text-gray-900">
                    ~{Math.round(nodeCount * 0.001 * 100) / 100}MB
                  </span>
                </div>
              </div>
            </div>

            {/* Performance Tips */}
            <div>
              <h4 className="text-sm font-medium text-gray-900 mb-3">Performance Tips</h4>
              <div className="text-xs text-gray-600 space-y-1">
                <p>• Use Performance mode for datasets &gt; 1000 nodes</p>
                <p>• Filter layers and domains to reduce visible nodes</p>
                <p>• Disable animations for large datasets</p>
                <p>• Hide minimap and background for better performance</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TreeVisualizationControls; 