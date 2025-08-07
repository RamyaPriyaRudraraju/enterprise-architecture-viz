import React, { useState, useEffect } from 'react';
import Header from './Header';
import StatusBar from './StatusBar';
import { FileUpload } from './FileUpload';
import { TreeVisualization } from './TreeVisualization';
import { ERDiagramVisualization } from './ERDiagramVisualization';
import { ERDVerticalLayout } from './ERDVerticalLayout';
import { ERDiagramVisualizationEnhanced } from './ERDiagramVisualizationEnhanced';
import UploadModal from './UploadModal';
import Dashboard from './Dashboard';
import { EntityNode, Relationship, Attribute } from '@/types';
import { ParseResult } from '@/services/excelParser';
import { useTreeOptimizer } from '@/hooks/useTreeOptimizer';
import { useAppContext } from '@/contexts/AppContext';
import ErrorBoundary from './ErrorBoundary';

type ViewMode = 'tree' | 'er-diagram';

// Function to ensure entities have enhanced structure
const ensureEnhancedEntityStructure = (entities: EntityNode[]): EntityNode[] => {
  return entities.map(entity => {
    // If entity already has attributes, return as is
    if (entity.attributes && entity.attributes.length > 0) {
      return entity;
    }

    // Create enhanced entity structure
    const enhancedEntity: EntityNode = {
      ...entity,
      attributes: entity.attributes || [],
      relationships: entity.relationships || [],
      primaryKey: entity.primaryKey || `${entity.name.toLowerCase().replace(/\s+/g, '_')}_id`,
      foreignKeys: entity.foreignKeys || [],
      color: entity.color || '#059669'
    };

    // If no attributes exist, create sample attributes based on entity name
    if (!enhancedEntity.attributes || enhancedEntity.attributes.length === 0) {
      const entityName = entity.name.toLowerCase();
      const sampleAttributes: Attribute[] = [];

      // Primary key attribute
      const primaryKeyAttribute: Attribute = {
        name: enhancedEntity.primaryKey || `${entityName.replace(/\s+/g, '_')}_id`,
        displayName: enhancedEntity.primaryKey || `${entityName.replace(/\s+/g, '_')}_id`,
        type: 'pk',
        isPrimaryKey: true,
        isForeignKey: false,
        dataType: 'INT',
        isRequired: true,
        isUnique: true,
        description: `Primary key for ${entity.name}`
      };
      sampleAttributes.push(primaryKeyAttribute);

      // Generate sample attributes based on entity name
      if (entityName.includes('strategy') || entityName.includes('framework')) {
        sampleAttributes.push(
          {
            name: 'name',
            displayName: 'name',
            type: 'regular',
            isPrimaryKey: false,
            isForeignKey: false,
            dataType: 'VARCHAR(255)',
            isRequired: true,
            isUnique: false,
            description: 'Name of the strategy/framework'
          },
          {
            name: 'description',
            displayName: 'description',
            type: 'regular',
            isPrimaryKey: false,
            isForeignKey: false,
            dataType: 'TEXT',
            isRequired: true,
            isUnique: false,
            description: 'Detailed description'
          },
          {
            name: 'created_date',
            displayName: 'created_date',
            type: 'regular',
            isPrimaryKey: false,
            isForeignKey: false,
            dataType: 'DATETIME',
            isRequired: true,
            isUnique: false,
            description: 'Creation date'
          }
        );
      } else if (entityName.includes('employee') || entityName.includes('profile')) {
        sampleAttributes.push(
          {
            name: 'first_name',
            displayName: 'first_name',
            type: 'regular',
            isPrimaryKey: false,
            isForeignKey: false,
            dataType: 'VARCHAR(100)',
            isRequired: true,
            isUnique: false,
            description: 'First name'
          },
          {
            name: 'last_name',
            displayName: 'last_name',
            type: 'regular',
            isPrimaryKey: false,
            isForeignKey: false,
            dataType: 'VARCHAR(100)',
            isRequired: true,
            isUnique: false,
            description: 'Last name'
          },
          {
            name: 'email',
            displayName: 'email',
            type: 'regular',
            isPrimaryKey: false,
            isForeignKey: false,
            dataType: 'VARCHAR(255)',
            isRequired: true,
            isUnique: true,
            description: 'Email address'
          },
          {
            name: 'department_id',
            displayName: 'department_id',
            type: 'fk',
            isPrimaryKey: false,
            isForeignKey: true,
            targetEntity: 'Department',
            targetField: 'department_id',
            dataType: 'INT',
            isRequired: true,
            isUnique: false,
            description: 'Department reference'
          }
        );
      } else if (entityName.includes('review') || entityName.includes('performance')) {
        sampleAttributes.push(
          {
            name: 'employee_id',
            displayName: 'employee_id',
            type: 'fk',
            isPrimaryKey: false,
            isForeignKey: true,
            targetEntity: 'Employee Profile',
            targetField: 'employee_id',
            dataType: 'INT',
            isRequired: true,
            isUnique: false,
            description: 'Employee reference'
          },
          {
            name: 'review_period',
            displayName: 'review_period',
            type: 'regular',
            isPrimaryKey: false,
            isForeignKey: false,
            dataType: 'VARCHAR(50)',
            isRequired: true,
            isUnique: false,
            description: 'Review period'
          },
          {
            name: 'rating',
            displayName: 'rating',
            type: 'regular',
            isPrimaryKey: false,
            isForeignKey: false,
            dataType: 'DECIMAL(3,1)',
            isRequired: true,
            isUnique: false,
            description: 'Performance rating'
          },
          {
            name: 'comments',
            displayName: 'comments',
            type: 'regular',
            isPrimaryKey: false,
            isForeignKey: false,
            dataType: 'TEXT',
            isRequired: false,
            isUnique: false,
            description: 'Review comments'
          }
        );
      } else {
        // Default attributes for other entities
        sampleAttributes.push(
          {
            name: 'name',
            displayName: 'name',
            type: 'regular',
            isPrimaryKey: false,
            isForeignKey: false,
            dataType: 'VARCHAR(255)',
            isRequired: true,
            isUnique: false,
            description: 'Name of the entity'
          },
          {
            name: 'description',
            displayName: 'description',
            type: 'regular',
            isPrimaryKey: false,
            isForeignKey: false,
            dataType: 'TEXT',
            isRequired: false,
            isUnique: false,
            description: 'Entity description'
          },
          {
            name: 'status',
            displayName: 'status',
            type: 'regular',
            isPrimaryKey: false,
            isForeignKey: false,
            dataType: 'VARCHAR(50)',
            isRequired: true,
            isUnique: false,
            description: 'Entity status'
          }
        );
      }

      enhancedEntity.attributes = sampleAttributes;
    }

    return enhancedEntity;
  });
};

// Error Boundary Component for individual sections
const ErrorFallback: React.FC<{ error?: Error; children: React.ReactNode }> = ({ error, children }) => {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div className="h-full flex items-center justify-center bg-gray-100">
        <div className="text-center p-6">
          <div className="text-red-600 text-lg font-semibold mb-2">Component Error</div>
          <div className="text-gray-600 mb-4">
            {error?.message || 'Something went wrong with this component'}
          </div>
          <button
            onClick={() => setHasError(false)}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <React.Fragment>
      {React.Children.map(children, (child) => {
        try {
          return child;
        } catch (err) {
          setHasError(true);
          return null;
        }
      })}
    </React.Fragment>
  );
};

const Layout: React.FC = () => {
  console.log('Layout component rendering');
  
  const [viewMode, setViewMode] = useState<ViewMode>('tree');
  const [optimizationError, setOptimizationError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0); // Force refresh key
  const { state, dispatch } = useAppContext();

  // Use tree optimizer hook at the top level
  const treeOptimizerResult = useTreeOptimizer();
  const { optimizationResult, optimizeTree, error: optimizerError } = treeOptimizerResult;

  // Handle optimizer errors
  useEffect(() => {
    if (optimizerError) {
      console.error('Tree optimizer error:', optimizerError);
      setOptimizationError(optimizerError);
    } else {
      setOptimizationError(null);
    }
  }, [optimizerError]);

  // Note: Auto-scroll behavior removed - navigation now only happens on Enter key press
  // This prevents unwanted screen jumping when typing in search

  // Handle navigation to next match (Enter key only)
  useEffect(() => {
    if (state.searchQuery.trim() && state.currentMatchIndex > 0) {
      const matchingEntities = state.entities.filter(entity => 
        entity.name.toLowerCase().includes(state.searchQuery.toLowerCase())
      );
      
      if (matchingEntities.length > 0) {
        const currentIndex = state.currentMatchIndex % matchingEntities.length;
        const targetEntity = matchingEntities[currentIndex];
        
        setTimeout(() => {
          const element = document.querySelector(`[data-entity-id="${targetEntity.id}"]`);
          if (element) {
            element.scrollIntoView({ 
              behavior: 'smooth', 
              block: 'center' 
            });
          }
        }, 100);
      }
    }
  }, [state.currentMatchIndex, state.entities]); // Removed state.searchQuery dependency to prevent auto-navigation when typing

  console.log('Layout - App state:', state);
  console.log('Layout - Current view:', state.currentView);
  console.log('Layout - Optimization error:', optimizerError);

  const closeUploadModal = () => {
    dispatch({ type: 'SET_UPLOAD_MODAL_OPEN', payload: false });
  };

  const switchToDashboard = () => {
    dispatch({ type: 'SET_CURRENT_VIEW', payload: 'DASHBOARD' });
  };

  const switchToArchitecture = () => {
    dispatch({ type: 'SET_CURRENT_VIEW', payload: 'ARCHITECTURE' });
  };

  const refreshEnhancedFeatures = () => {
    setRefreshKey(prev => prev + 1);
    console.log('Enhanced features refreshed');
  };

  // Render visualization with error handling
  const renderVisualization = () => {
    try {
      // If there's an optimization error, show a simple dashboard
      if (optimizationError) {
        return (
          <div className="h-full flex items-center justify-center bg-gray-100">
            <div className="text-center p-6 max-w-md">
              <div className="text-yellow-600 text-lg font-semibold mb-2">Dashboard Mode</div>
              <div className="text-gray-600 mb-4">
                Tree optimization is currently disabled. You can still view and manage your enterprise architecture data.
              </div>
              <div className="space-y-4">
                <div className="bg-white p-4 rounded-lg shadow">
                  <h3 className="font-semibold text-gray-800 mb-2">Data Overview</h3>
                  <div className="text-sm text-gray-600">
                    <div>Total Entities: {state.entities.length}</div>
                    <div>Selected Entity: {state.selectedEntityId || 'None'}</div>
                  </div>
                </div>
                <button
                  onClick={refreshEnhancedFeatures}
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                >
                  Retry Optimization
                </button>
              </div>
            </div>
          </div>
        );
      }

      // Pass all entities to visualization components - let them handle dimming
      const allEntities = state.entities;

      if (viewMode === 'tree') {
        return (
          <ErrorFallback>
            <TreeVisualization 
              optimizationResult={optimizationResult} 
              filteredEntities={allEntities}
              searchQuery={state.searchQuery}
            />
          </ErrorFallback>
        );
      } else {
        // Ensure entities have enhanced structure
        const enhancedEntities = ensureEnhancedEntityStructure(allEntities);
        
        // Extract relationships from entities for the enhanced ER diagram
        const allRelationships: Relationship[] = [];
        enhancedEntities.forEach(entity => {
          if (entity.relationships) {
            allRelationships.push(...entity.relationships);
          }
        });
        
        return (
          <ErrorFallback>
            <ERDiagramVisualizationEnhanced
              key={refreshKey} // Force re-render when refresh key changes
              entities={enhancedEntities}
              relationships={allRelationships}
              selectedEntityId={state.selectedEntityId || undefined}
              onEntitySelect={(entityId) => dispatch({ type: 'SELECT_ENTITY', payload: entityId })}
              onEntityExpand={(entityId) => console.log('Entity expanded:', entityId)}
              searchQuery={state.searchQuery}
            />
          </ErrorFallback>
        );
      }
    } catch (error) {
      console.error('Visualization rendering error:', error);
      return (
        <div className="h-full flex items-center justify-center bg-gray-100">
          <div className="text-center p-6">
            <div className="text-red-600 text-lg font-semibold mb-2">Visualization Error</div>
            <div className="text-gray-600 mb-4">
              {error instanceof Error ? error.message : 'Failed to render visualization'}
            </div>
            <button
              onClick={refreshEnhancedFeatures}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              Retry
            </button>
          </div>
        </div>
      );
    }
  };

  return (
    <div className="flex h-screen bg-gray-50" style={{ zIndex: 1 }}>
      <div className="flex-1 flex flex-col" style={{ zIndex: 1 }}>
        <ErrorFallback>
          <Header />
        </ErrorFallback>
        
        <div className="flex-1 flex relative" style={{ zIndex: 1 }}>
          {/* Main Content */}
          <div className="flex-1" style={{ zIndex: 1 }}>
            {/* Navigation and View Controls - Always visible */}
            {state.entities.length > 0 && (
              <div className="p-4 border-b border-gray-200 bg-white">
                <div className="flex items-center justify-between">
                  {/* View Navigation */}
                  <div className="flex gap-2">
                    <button
                      onClick={switchToDashboard}
                      className={`px-4 py-2 rounded-lg font-medium ${
                        state.currentView === 'DASHBOARD'
                          ? 'bg-blue-600 text-white'
                          : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                      }`}
                    >
                      Dashboard
                    </button>
                    <button
                      onClick={switchToArchitecture}
                      className={`px-4 py-2 rounded-lg font-medium ${
                        state.currentView === 'ARCHITECTURE'
                          ? 'bg-blue-600 text-white'
                          : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                      }`}
                    >
                      Architecture
                    </button>
                  </div>

                  {/* View Mode Toggle - Only show when in Architecture view */}
                  {state.currentView === 'ARCHITECTURE' && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => setViewMode('tree')}
                        className={`px-4 py-2 rounded-lg font-medium ${
                          viewMode === 'tree'
                            ? 'bg-green-600 text-white'
                            : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                        }`}
                      >
                        Tree View
                      </button>
                      <button
                        onClick={() => setViewMode('er-diagram')}
                        className={`px-4 py-2 rounded-lg font-medium ${
                          viewMode === 'er-diagram'
                            ? 'bg-green-600 text-white'
                            : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                        }`}
                      >
                        ER Diagram
                      </button>
                      {viewMode === 'er-diagram' && (
                        <button
                          onClick={refreshEnhancedFeatures}
                          className="px-4 py-2 rounded-lg font-medium bg-purple-600 text-white hover:bg-purple-700"
                          title="Refresh Enhanced ER Diagram Features"
                        >
                          🔄 Enhanced Features
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Main Content Area */}
            {state.currentView === 'DASHBOARD' ? (
              <ErrorFallback>
                <Dashboard />
              </ErrorFallback>
            ) : state.entities.length === 0 ? (
              <div className="h-full flex items-center justify-center p-4">
                <div className="text-center">
                  <h3 className="text-lg font-semibold text-gray-700 mb-4">No Data Loaded</h3>
                  <p className="text-gray-500 mb-4">Please upload data to view visualizations</p>
                  <button
                    onClick={() => dispatch({ type: 'SET_UPLOAD_MODAL_OPEN', payload: true })}
                    className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                  >
                    Upload Data
                  </button>
                </div>
              </div>
            ) : (
              <div className="h-full p-4" style={{ zIndex: 1 }}>
                {/* Error display for optimization issues */}
                {(optimizerError || optimizationError) && (
                  <div className="mb-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <div className="flex items-center">
                      <div className="text-yellow-600 mr-2">⚠️</div>
                      <div className="text-yellow-800">
                        <strong>Optimization Warning:</strong> {optimizerError || optimizationError}
                        <br />
                        <span className="text-sm">Visualization may be limited but the application is still functional.</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Visualization */}
                <div className="h-full border rounded-lg overflow-hidden" style={{ zIndex: 1 }}>
                  {renderVisualization()}
                </div>
              </div>
            )}
          </div>
        </div>
        
        <ErrorFallback>
          <StatusBar />
        </ErrorFallback>
      </div>
      
      {/* Upload Modal */}
      <ErrorFallback>
        <UploadModal
          isOpen={state.uploadModalOpen}
          onClose={closeUploadModal}
        />
      </ErrorFallback>
    </div>
  );
};

const LayoutWithErrorBoundary: React.FC = () => {
  return (
    <ErrorBoundary>
      <Layout />
    </ErrorBoundary>
  );
};

export { LayoutWithErrorBoundary as Layout }; 