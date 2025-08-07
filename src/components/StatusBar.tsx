import React from 'react';
import { 
  Eye, 
  Filter, 
  Layers, 
  Building, 
  Clock, 
  Info,
  AlertTriangle,
  CheckCircle,
  Users
} from 'lucide-react';
import { useAppContext } from '@/contexts/AppContext';
import { LayerType, DomainType } from '@/types';

const StatusBar: React.FC = () => {
  const { state, dispatch } = useAppContext();

  const getFilteredEntities = () => {
    return state.entities.filter(entity => 
      entity.layer && state.selectedLayers.includes(entity.layer) && 
      state.selectedDomains.includes(entity.domain) &&
      (state.searchQuery === '' || 
       entity.name.toLowerCase().includes(state.searchQuery.toLowerCase()) ||
       entity.type.toLowerCase().includes(state.searchQuery.toLowerCase()))
    );
  };

  const filteredEntities = getFilteredEntities();

  const getLayerCounts = () => {
    const counts: Partial<Record<LayerType, number>> = {};
    filteredEntities.forEach(entity => {
      if (entity.layer) {
        counts[entity.layer] = (counts[entity.layer] || 0) + 1;
      }
    });
    return counts;
  };

  const getDomainCounts = () => {
    const counts: Partial<Record<DomainType, number>> = {};
    filteredEntities.forEach(entity => {
      counts[entity.domain] = (counts[entity.domain] || 0) + 1;
    });
    return counts;
  };

  const layerCounts = getLayerCounts();
  const domainCounts = getDomainCounts();

  const getStatusIcon = () => {
    if (state.error) {
      return <AlertTriangle className="h-4 w-4 text-red-500" />;
    }
    if (state.loading) {
      return <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>;
    }
    if (filteredEntities.length > 0) {
      return <CheckCircle className="h-4 w-4 text-green-500" />;
    }
    return <Info className="h-4 w-4 text-gray-400" />;
  };

  const getStatusText = () => {
    if (state.error) {
      return `Error: ${state.error}`;
    }
    if (state.loading) {
      return 'Loading architecture data...';
    }
    if (state.entities.length === 0) {
      return 'No data loaded. Upload a file to get started.';
    }
    if (filteredEntities.length === 0) {
      return 'No entities match current filters.';
    }
    return `Showing ${filteredEntities.length} of ${state.entities.length} entities`;
  };

  const formatViewName = (view: string) => {
    return view.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase());
  };

  return (
    <div className="bg-white border-t border-gray-200 px-4 py-2">
      <div className="flex items-center justify-between">
        {/* Left section - Status */}
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            {getStatusIcon()}
            <span className="text-sm text-gray-600">
              {getStatusText()}
            </span>
          </div>

          {/* Current view */}
          <div className="flex items-center space-x-1 text-sm text-gray-500">
            <Eye className="h-4 w-4" />
            <span>{formatViewName(state.currentView)}</span>
          </div>
        </div>

        {/* Center section - Filter summary */}
        <div className="hidden md:flex items-center space-x-6">
          {/* Layer summary */}
          <div className="flex items-center space-x-2">
            <Layers className="h-4 w-4 text-gray-400" />
            <span className="text-sm text-gray-600">
              Layers: {state.selectedLayers.length}/{Object.keys(LayerType).length}
            </span>
            {Object.entries(layerCounts).length > 0 && (
              <div className="flex space-x-1">
                {Object.entries(layerCounts).map(([layer, count]) => (
                  <span 
                    key={layer}
                    className="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-600"
                  >
                    {layer.charAt(0)}: {count}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Domain summary */}
          <div className="flex items-center space-x-2">
            <Building className="h-4 w-4 text-gray-400" />
            <span className="text-sm text-gray-600">
              Domains: {state.selectedDomains.length}/{Object.keys(DomainType).length}
            </span>
            {Object.entries(domainCounts).slice(0, 3).length > 0 && (
              <div className="flex space-x-1">
                {Object.entries(domainCounts).slice(0, 3).map(([domain, count]) => (
                  <span 
                    key={domain}
                    className="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-600"
                  >
                    {domain.slice(0, 3)}: {count}
                  </span>
                ))}
                {Object.entries(domainCounts).length > 3 && (
                  <span className="text-xs text-gray-500">
                    +{Object.entries(domainCounts).length - 3} more
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Search indicator */}
          {state.searchQuery && (
            <div className="flex items-center space-x-1">
              <Filter className="h-4 w-4 text-blue-500" />
              <span className="text-sm text-blue-600">
                Search: "{state.searchQuery}"
              </span>
            </div>
          )}
        </div>

        {/* Right section - Additional info */}
        <div className="flex items-center space-x-4 text-sm text-gray-500">
          {/* Hierarchy info */}
          {state.hierarchyData && (
            <div className="flex items-center space-x-1">
              <Users className="h-4 w-4" />
              <span>Depth: {state.hierarchyData.maxDepth}</span>
            </div>
          )}

          {/* Last updated */}
          <div className="flex items-center space-x-1">
            <Clock className="h-4 w-4" />
            <span>
              {new Date().toLocaleTimeString([], { 
                hour: '2-digit', 
                minute: '2-digit' 
              })}
            </span>
          </div>

          {/* Upload status */}
          {state.isUploading && (
            <div className="flex items-center space-x-2">
              <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-blue-600"></div>
              <span>Uploading {state.uploadProgress}%</span>
            </div>
          )}
        </div>
      </div>

      {/* Mobile view - simplified */}
      <div className="md:hidden mt-2 flex items-center justify-between text-sm text-gray-500">
        <div className="flex items-center space-x-3">
          <span>L: {state.selectedLayers.length}</span>
          <span>D: {state.selectedDomains.length}</span>
          {state.searchQuery && (
            <span className="text-blue-600">
              Search: "{state.searchQuery.slice(0, 10)}..."
            </span>
          )}
        </div>
        <div className="flex items-center space-x-1">
          <Clock className="h-3 w-3" />
          <span>
            {new Date().toLocaleTimeString([], { 
              hour: '2-digit', 
              minute: '2-digit' 
            })}
          </span>
        </div>
      </div>

      {/* Error banner */}
      {state.error && (
        <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded-md">
          <div className="flex items-center space-x-2">
            <AlertTriangle className="h-4 w-4 text-red-500 flex-shrink-0" />
            <span className="text-sm text-red-700">{state.error}</span>
            <button
              onClick={() => dispatch({ type: 'SET_ERROR', payload: null })}
              className="ml-auto text-red-500 hover:text-red-700"
            >
              <span className="sr-only">Dismiss</span>
              ×
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default StatusBar; 