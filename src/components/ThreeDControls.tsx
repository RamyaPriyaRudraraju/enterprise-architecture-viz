import React, { useState, useCallback } from 'react';
import { 
  LucideCamera, 
  LucideLayers, 
  LucideEye, 
  LucideEyeOff,
  LucideRotateCcw,
  LucideZoomIn,
  LucideZoomOut,
  LucideMove,
  LucideGrid,
  LucideSettings,
  LucideMaximize2,
  LucideMinimize2,
  LucideRefreshCw,
  LucideHome,
  LucideTarget,
  LucideCompass,
  LucideBox,
  LucideCircle
} from 'lucide-react';
import { LayerType, DomainType } from '@/types';

interface CameraPreset {
  id: string;
  name: string;
  position: [number, number, number];
  target: [number, number, number];
  icon: React.ReactNode;
}

interface LayerVisibility {
  [LayerType.STRATEGIC]: boolean;
  [LayerType.TACTICAL]: boolean;
  [LayerType.OPERATIONAL]: boolean;
  [LayerType.CROSS_CUTTING]: boolean;
}

interface ThreeDControlsProps {
  onCameraPreset: (preset: CameraPreset) => void;
  onLayerToggle: (layer: LayerType, visible: boolean) => void;
  onResetCamera: () => void;
  onToggleWireframe: () => void;
  onToggleShadows: () => void;
  onToggleGrid: () => void;
  onToggleLabels: () => void;
  onToggleConnections: () => void;
  onToggleAnimations: () => void;
  layerVisibility: LayerVisibility;
  wireframeEnabled: boolean;
  shadowsEnabled: boolean;
  gridEnabled: boolean;
  labelsEnabled: boolean;
  connectionsEnabled: boolean;
  animationsEnabled: boolean;
  className?: string;
}

const ThreeDControls: React.FC<ThreeDControlsProps> = ({
  onCameraPreset,
  onLayerToggle,
  onResetCamera,
  onToggleWireframe,
  onToggleShadows,
  onToggleGrid,
  onToggleLabels,
  onToggleConnections,
  onToggleAnimations,
  layerVisibility,
  wireframeEnabled,
  shadowsEnabled,
  gridEnabled,
  labelsEnabled,
  connectionsEnabled,
  animationsEnabled,
  className = ''
}) => {
  const [activeTab, setActiveTab] = useState<'camera' | 'layers' | 'display' | 'shapes'>('camera');
  const [isExpanded, setIsExpanded] = useState(false);

  // Camera presets
  const cameraPresets: CameraPreset[] = [
    {
      id: 'overview',
      name: 'Overview',
      position: [15, 15, 15],
      target: [0, 0, 0],
      icon: <LucideCompass className="w-4 h-4" />
    },
    {
      id: 'strategic',
      name: 'Strategic',
      position: [0, 10, 12],
      target: [0, 0, 8],
      icon: <LucideTarget className="w-4 h-4" />
    },
    {
      id: 'tactical',
      name: 'Tactical',
      position: [0, 8, 8],
      target: [0, 0, 4],
      icon: <LucideTarget className="w-4 h-4" />
    },
    {
      id: 'operational',
      name: 'Operational',
      position: [0, 6, 4],
      target: [0, 0, 0],
      icon: <LucideTarget className="w-4 h-4" />
    },
    {
      id: 'support',
      name: 'Cross-cutting',
      position: [0, 4, 0],
      target: [0, 0, -4],
      icon: <LucideTarget className="w-4 h-4" />
    },
    {
      id: 'top',
      name: 'Top View',
      position: [0, 20, 0],
      target: [0, 0, 0],
      icon: <LucideMaximize2 className="w-4 h-4" />
    },
    {
      id: 'front',
      name: 'Front View',
      position: [0, 0, 20],
      target: [0, 0, 0],
      icon: <LucideMove className="w-4 h-4" />
    },
    {
      id: 'side',
      name: 'Side View',
      position: [20, 0, 0],
      target: [0, 0, 0],
      icon: <LucideMove className="w-4 h-4" />
    }
  ];

  // Shape presets for different domains
  const shapePresets = [
    {
      domain: DomainType.BUSINESS,
      name: 'Business',
      shape: 'box',
      icon: <LucideBox className="w-4 h-4" />
    },
    {
      domain: DomainType.TECHNOLOGY,
      name: 'Technology',
      shape: 'sphere',
      icon: <LucideCircle className="w-4 h-4" />
    },
    {
      domain: DomainType.DATA,
      name: 'Data',
      shape: 'cylinder',
      icon: <LucideBox className="w-4 h-4" />
    },
    {
      domain: DomainType.APPLICATION,
      name: 'Application',
      shape: 'torus',
      icon: <LucideCircle className="w-4 h-4" />
    }
  ];

  const handleLayerToggle = useCallback((layer: LayerType) => {
    onLayerToggle(layer, !layerVisibility[layer]);
  }, [layerVisibility, onLayerToggle]);

  return (
    <div className={`three-d-controls ${className}`}>
      {/* Main Control Panel */}
      <div className="fixed top-4 right-4 z-50 bg-white rounded-lg shadow-lg border">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b">
          <h3 className="font-semibold text-sm">3D Controls</h3>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="p-1 hover:bg-gray-100 rounded"
              title={isExpanded ? 'Collapse' : 'Expand'}
            >
              {isExpanded ? <LucideMinimize2 className="w-4 h-4" /> : <LucideMaximize2 className="w-4 h-4" />}
            </button>
            <button
              onClick={onResetCamera}
              className="p-1 hover:bg-gray-100 rounded"
              title="Reset Camera"
            >
              <LucideRefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b">
          {[
            { id: 'camera', name: 'Camera', icon: <LucideCamera className="w-4 h-4" /> },
            { id: 'layers', name: 'Layers', icon: <LucideLayers className="w-4 h-4" /> },
            { id: 'display', name: 'Display', icon: <LucideEye className="w-4 h-4" /> },
            { id: 'shapes', name: 'Shapes', icon: <LucideGrid className="w-4 h-4" /> }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-3 py-2 text-xs font-medium transition-colors ${
                activeTab === tab.id
                  ? 'bg-blue-100 text-blue-700 border-b-2 border-blue-700'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              {tab.icon}
              {isExpanded && <span>{tab.name}</span>}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="p-4">
          {/* Camera Tab */}
          {activeTab === 'camera' && (
            <div className="space-y-3">
              <div className="text-xs font-medium text-gray-700 mb-2">Camera Presets</div>
              <div className="grid grid-cols-2 gap-2">
                {cameraPresets.map((preset) => (
                  <button
                    key={preset.id}
                    onClick={() => onCameraPreset(preset)}
                    className="flex items-center gap-2 p-2 text-xs bg-gray-50 hover:bg-gray-100 rounded transition-colors"
                    title={preset.name}
                  >
                    {preset.icon}
                    {isExpanded && <span>{preset.name}</span>}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Layers Tab */}
          {activeTab === 'layers' && (
            <div className="space-y-3">
              <div className="text-xs font-medium text-gray-700 mb-2">Layer Visibility</div>
              <div className="space-y-2">
                {Object.values(LayerType).map((layer) => (
                  <label key={layer} className="flex items-center gap-2 text-xs">
                    <input
                      type="checkbox"
                      checked={layerVisibility[layer]}
                      onChange={() => handleLayerToggle(layer)}
                      className="w-3 h-3"
                    />
                    <span className="capitalize">{layer}</span>
                    {layerVisibility[layer] ? (
                      <LucideEye className="w-3 h-3 text-green-600" />
                    ) : (
                      <LucideEyeOff className="w-3 h-3 text-gray-400" />
                    )}
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Display Tab */}
          {activeTab === 'display' && (
            <div className="space-y-3">
              <div className="text-xs font-medium text-gray-700 mb-2">Display Options</div>
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={wireframeEnabled}
                    onChange={onToggleWireframe}
                    className="w-3 h-3"
                  />
                  <span>Wireframe Mode</span>
                </label>
                <label className="flex items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={shadowsEnabled}
                    onChange={onToggleShadows}
                    className="w-3 h-3"
                  />
                  <span>Shadows</span>
                </label>
                <label className="flex items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={gridEnabled}
                    onChange={onToggleGrid}
                    className="w-3 h-3"
                  />
                  <span>Grid</span>
                </label>
                <label className="flex items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={labelsEnabled}
                    onChange={onToggleLabels}
                    className="w-3 h-3"
                  />
                  <span>Labels</span>
                </label>
                <label className="flex items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={connectionsEnabled}
                    onChange={onToggleConnections}
                    className="w-3 h-3"
                  />
                  <span>Connections</span>
                </label>
                <label className="flex items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={animationsEnabled}
                    onChange={onToggleAnimations}
                    className="w-3 h-3"
                  />
                  <span>Animations</span>
                </label>
              </div>
            </div>
          )}

          {/* Shapes Tab */}
          {activeTab === 'shapes' && (
            <div className="space-y-3">
              <div className="text-xs font-medium text-gray-700 mb-2">Shape Mapping</div>
              <div className="space-y-2">
                {shapePresets.map((preset) => (
                  <div key={preset.domain} className="flex items-center gap-2 text-xs">
                    {preset.icon}
                    <span className="flex-1">{preset.name}</span>
                    <span className="text-gray-500 capitalize">{preset.shape}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Quick Camera Controls */}
      <div className="fixed bottom-4 right-4 z-50 bg-white rounded-lg shadow-lg border p-2">
        <div className="flex items-center gap-2">
          <button
            onClick={() => onCameraPreset(cameraPresets.find(p => p.id === 'overview')!)}
            className="p-2 hover:bg-gray-100 rounded"
            title="Overview"
          >
            <LucideHome className="w-4 h-4" />
          </button>
          <button
            onClick={() => onCameraPreset(cameraPresets.find(p => p.id === 'top')!)}
            className="p-2 hover:bg-gray-100 rounded"
            title="Top View"
          >
            <LucideMaximize2 className="w-4 h-4" />
          </button>
          <button
            onClick={onResetCamera}
            className="p-2 hover:bg-gray-100 rounded"
            title="Reset Camera"
          >
            <LucideRotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ThreeDControls; 