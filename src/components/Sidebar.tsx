import React, { useState } from 'react';
import { 
  ChevronDown, 
  ChevronRight, 
  Filter, 
  X, 
  Layers,
  Building,
  Search,
  RotateCcw
} from 'lucide-react';
import { useAppContext } from '@/contexts/AppContext';
import { LayerType, DomainType } from '@/types';
import Button from './Button';

const Sidebar: React.FC = () => {
  const { state, dispatch } = useAppContext();
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    layers: true,
    domains: true,
    filters: true,
  });

  const toggleSection = (section: string) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  const handleLevelToggle = (level: LayerType) => {
    const newLevels = state.selectedLayers.includes(level)
      ? state.selectedLayers.filter(l => l !== level)
      : [...state.selectedLayers, level];
    
    dispatch({ type: 'SET_SELECTED_LAYERS', payload: newLevels });
  };

  const handleDomainToggle = (domain: DomainType) => {
    const newDomains = state.selectedDomains.includes(domain)
      ? state.selectedDomains.filter(d => d !== domain)
      : [...state.selectedDomains, domain];
    
    dispatch({ type: 'SET_SELECTED_DOMAINS', payload: newDomains });
  };

  const clearFilters = () => {
    dispatch({ type: 'CLEAR_FILTERS' });
  };

  const layerColors: Record<LayerType, string> = {
    [LayerType.STRATEGIC]: 'bg-purple-100 text-purple-800',
    [LayerType.TACTICAL]: 'bg-blue-100 text-blue-800',
    [LayerType.OPERATIONAL]: 'bg-green-100 text-green-800',
    [LayerType.CROSS_CUTTING]: 'bg-gray-100 text-gray-800',
  };

  const levelDescriptions: Record<LayerType, string> = {
    [LayerType.STRATEGIC]: 'Strategic planning and business vision',
    [LayerType.TACTICAL]: 'Tactical planning and initiatives',
    [LayerType.OPERATIONAL]: 'Operational execution and processes',
    [LayerType.CROSS_CUTTING]: 'Cross-cutting services and infrastructure',
  };

  const domainIcons: Record<string, React.ElementType> = {
    BUSINESS: Building,
    TECHNOLOGY: Layers,
    DATA: Search,
    SECURITY: Filter,
    // Add more as needed
  };

  if (!state.sidebarOpen) {
    return null;
  }

  return (
    <aside className="w-80 bg-white border-r border-gray-200 h-full overflow-y-auto">
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900 flex items-center">
            <Filter className="h-5 w-5 mr-2" />
            Filters & Levels
          </h2>
          <button
            onClick={() => dispatch({ type: 'SET_SIDEBAR_OPEN', payload: false })}
            className="p-1 hover:bg-gray-100 rounded-md lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        
        {/* Filter summary */}
        <div className="mt-3 text-sm text-gray-600">
          {state.entities.length} entities • {state.selectedLayers.length}/{Object.keys(LayerType).length} levels • {state.selectedDomains.length}/{Object.keys(DomainType).length} domains
        </div>
        
        {/* Clear filters button */}
        <Button
          variant="outline"
          size="sm"
          icon={RotateCcw}
          onClick={clearFilters}
          className="mt-3 w-full"
        >
          Clear All Filters
        </Button>
      </div>

      {/* Search within sidebar */}
      <div className="p-4 border-b border-gray-200">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search filters..."
            className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          />
        </div>
      </div>

      <div className="p-4 space-y-6">
        {/* Architecture Levels Section */}
        <div>
          <button
            onClick={() => toggleSection('layers')}
            className="flex items-center justify-between w-full text-left"
          >
            <h3 className="text-sm font-medium text-gray-900 flex items-center">
              <Layers className="h-4 w-4 mr-2" />
              Architecture Levels
            </h3>
            {expandedSections.layers ? (
              <ChevronDown className="h-4 w-4 text-gray-500" />
            ) : (
              <ChevronRight className="h-4 w-4 text-gray-500" />
            )}
          </button>
          
          {expandedSections.layers && (
            <div className="mt-3 space-y-2">
              {Object.values(LayerType).map((layer) => {
                const isSelected = state.selectedLayers.includes(layer);
                const entityCount = state.entities.filter(e => e.layer === layer).length;
                
                return (
                  <label
                    key={layer}
                    className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-50 cursor-pointer group"
                  >
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => handleLevelToggle(layer)}
                      className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${layerColors[layer]}`}>
                          {layer}
                        </span>
                        <span className="text-xs text-gray-500">{entityCount}</span>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        {levelDescriptions[layer]}
                      </p>
                    </div>
                  </label>
                );
              })}
            </div>
          )}
        </div>

        {/* Enterprise Domains Section */}
        <div>
          <button
            onClick={() => toggleSection('domains')}
            className="flex items-center justify-between w-full text-left"
          >
            <h3 className="text-sm font-medium text-gray-900 flex items-center">
              <Building className="h-4 w-4 mr-2" />
              Enterprise Domains
            </h3>
            {expandedSections.domains ? (
              <ChevronDown className="h-4 w-4 text-gray-500" />
            ) : (
              <ChevronRight className="h-4 w-4 text-gray-500" />
            )}
          </button>
          
          {expandedSections.domains && (
            <div className="mt-3 space-y-1 max-h-80 overflow-y-auto">
              {Object.values(DomainType).map((domain) => {
                const isSelected = state.selectedDomains.includes(domain);
                const entityCount = state.entities.filter(e => e.domain === domain).length;
                const Icon = domainIcons[domain] || Building;
                
                return (
                  <label
                    key={domain}
                    className="flex items-center space-x-3 p-2 rounded-md hover:bg-gray-50 cursor-pointer group"
                  >
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => handleDomainToggle(domain)}
                      className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                    />
                    <Icon className="h-4 w-4 text-gray-400 group-hover:text-gray-600" />
                    <div className="flex-1 flex items-center justify-between min-w-0">
                      <span className="text-sm text-gray-900 truncate">
                        {domain.replace(/_/g, ' ')}
                      </span>
                      <span className="text-xs text-gray-500 ml-2">{entityCount}</span>
                    </div>
                  </label>
                );
              })}
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div>
          <h3 className="text-sm font-medium text-gray-900 mb-3">Quick Actions</h3>
          <div className="space-y-2">
            <Button
              variant="outline"
              size="sm"
              className="w-full justify-start"
              onClick={() => {
                dispatch({ type: 'SET_SELECTED_LAYERS', payload: Object.values(LayerType) });
              }}
            >
              Select All Layers
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="w-full justify-start"
              onClick={() => {
                dispatch({ type: 'SET_SELECTED_DOMAINS', payload: Object.values(DomainType) });
              }}
            >
              Select All Domains
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="w-full justify-start"
              onClick={() => {
                dispatch({ type: 'SET_SELECTED_LAYERS', payload: [] });
                dispatch({ type: 'SET_SELECTED_DOMAINS', payload: [] });
              }}
            >
              Clear All Selections
            </Button>
          </div>
        </div>

        {/* Current View Info */}
        <div className="bg-gray-50 rounded-lg p-3">
          <h4 className="text-sm font-medium text-gray-900 mb-2">Current View</h4>
          <p className="text-xs text-gray-600 mb-2">
            {state.currentView.replace(/_/g, ' ')}
          </p>
          <div className="flex items-center justify-between text-xs text-gray-500">
            <span>Visible entities:</span>
            <span className="font-medium">
              {state.entities.filter(e => 
                state.selectedLayers.includes(e.layer) && 
                state.selectedDomains.includes(e.domain)
              ).length}
            </span>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar; 