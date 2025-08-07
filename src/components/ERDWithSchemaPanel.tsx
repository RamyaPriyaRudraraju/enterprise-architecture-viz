import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ERDiagramVisualization } from './ERDiagramVisualization';
import { SchemaOverviewPanel } from './SchemaOverviewPanel';
import { SchemaComparisonPanel } from './SchemaComparisonPanel';
import { useSchemaOverview } from '@/hooks/useSchemaOverview';
import { DatabaseEntityData } from '@/utils/databaseEntityConverter';
import { EntityNode } from '@/types';
import { convertEntitiesToDatabaseFormat } from '@/utils/databaseEntityConverter';

interface ERDWithSchemaPanelProps {
  entities: EntityNode[];
  className?: string;
}

export const ERDWithSchemaPanel: React.FC<ERDWithSchemaPanelProps> = ({
  entities,
  className = '',
}) => {
  const [showSchemaPanel, setShowSchemaPanel] = useState(true);
  const [showComparisonPanel, setShowComparisonPanel] = useState(false);
  
  // Convert entities to database format
  const databaseEntities = convertEntitiesToDatabaseFormat(entities);
  
  // Use schema overview hook
  const schemaOverview = useSchemaOverview(databaseEntities);
  
  // Handle schema panel toggle
  const handleSchemaPanelToggle = useCallback(() => {
    setShowSchemaPanel(!showSchemaPanel);
  }, [showSchemaPanel]);
  
  // Handle comparison panel toggle
  const handleComparisonPanelToggle = useCallback(() => {
    setShowComparisonPanel(!showComparisonPanel);
  }, [showComparisonPanel]);
  
  // Handle schema selection
  const handleSchemaSelect = useCallback((schemaId: string) => {
    schemaOverview.handleSchemaSelect(schemaId);
    // You could add logic here to highlight entities from the selected schema
  }, [schemaOverview]);
  
  // Handle entity selection
  const handleEntitySelect = useCallback((entityId: string) => {
    schemaOverview.handleEntitySelect(entityId);
    // You could add logic here to highlight the selected entity
  }, [schemaOverview]);
  
  // Handle schema visibility toggle
  const handleSchemaToggle = useCallback((schemaId: string, visible: boolean) => {
    schemaOverview.handleSchemaToggle(schemaId, visible);
    // You could add logic here to show/hide entities from the schema
  }, [schemaOverview]);
  
  // Handle schema export
  const handleSchemaExport = useCallback((schemaId: string) => {
    schemaOverview.exportSchema(schemaId);
  }, [schemaOverview]);
  
  // Handle comparison export
  const handleComparisonExport = useCallback(() => {
    // Export comparison data
    const exportData = {
      baselineSchema: schemaOverview.comparison.baselineSchema,
      comparisonSchema: schemaOverview.comparison.comparisonSchema,
      differences: schemaOverview.comparison.differences,
      exportDate: new Date().toISOString(),
    };
    
    const blob = new Blob([JSON.stringify(exportData, null, 2)], {
      type: 'application/json',
    });
    
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `schema-comparison-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [schemaOverview.comparison]);
  
  // Filter entities based on schema visibility
  const filteredEntities = entities.filter(entity => {
    const schemaName = entity.domain || 'default';
    return schemaOverview.visibleSchemas.has(schemaName) || schemaOverview.visibleSchemas.size === 0;
  });

  return (
    <div className={`flex h-screen ${className}`}>
      {/* Schema Overview Panel */}
      <AnimatePresence>
        {showSchemaPanel && (
          <motion.div
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 320, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
            className="flex-shrink-0"
          >
            <SchemaOverviewPanel
              entities={databaseEntities}
              selectedSchema={schemaOverview.selectedSchema}
              selectedEntity={schemaOverview.selectedEntity}
              onSchemaSelect={handleSchemaSelect}
              onEntitySelect={handleEntitySelect}
              onSchemaToggle={handleSchemaToggle}
              onExportSchema={handleSchemaExport}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main ERD Visualization */}
      <div className="flex-1 relative">
        {/* Control Bar */}
        <div className="absolute top-4 left-4 z-10 flex items-center space-x-2">
          <motion.button
            onClick={handleSchemaPanelToggle}
            className="flex items-center space-x-2 px-3 py-2 bg-white border border-gray-300 rounded-lg shadow-sm hover:bg-gray-50 transition-colors"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <span className="text-sm font-medium text-gray-700">
              {showSchemaPanel ? 'Hide' : 'Show'} Schema Panel
            </span>
          </motion.button>
          
          {schemaOverview.comparison.mode === 'compare' && (
            <motion.button
              onClick={handleComparisonPanelToggle}
              className="flex items-center space-x-2 px-3 py-2 bg-blue-600 text-white rounded-lg shadow-sm hover:bg-blue-700 transition-colors"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <span className="text-sm font-medium">View Comparison</span>
            </motion.button>
          )}
        </div>

        {/* Statistics Overlay */}
        <div className="absolute top-4 right-4 z-10 bg-white bg-opacity-90 backdrop-blur-sm border border-gray-200 rounded-lg p-3 shadow-lg">
          <div className="text-xs font-semibold text-gray-700 mb-2">Quick Stats</div>
          <div className="space-y-1 text-xs text-gray-600">
            <div>📊 Total: {schemaOverview.schemaStatistics.totalEntities}</div>
            <div>🗂️ Schemas: {schemaOverview.schemaStatistics.totalSchemas}</div>
            <div>📋 Tables: {schemaOverview.schemaStatistics.entityTypes.TABLE || 0}</div>
            <div>👁️ Views: {schemaOverview.schemaStatistics.entityTypes.VIEW || 0}</div>
          </div>
        </div>

        {/* ERD Visualization */}
        <ERDiagramVisualization entities={filteredEntities} />
      </div>

      {/* Schema Comparison Panel */}
      <AnimatePresence>
        {showComparisonPanel && schemaOverview.comparison.baselineSchema && schemaOverview.comparison.comparisonSchema && (
          <SchemaComparisonPanel
            baselineSchema={schemaOverview.comparison.baselineSchema}
            comparisonSchema={schemaOverview.comparison.comparisonSchema}
            differences={schemaOverview.comparison.differences || []}
            onClose={() => setShowComparisonPanel(false)}
            onExportComparison={handleComparisonExport}
          />
        )}
      </AnimatePresence>

      {/* Floating Action Button for Schema Operations */}
      <div className="fixed bottom-6 right-6 z-20">
        <motion.button
          onClick={() => schemaOverview.handleComparisonMode('compare')}
          className="flex items-center justify-center w-14 h-14 bg-blue-600 text-white rounded-full shadow-lg hover:bg-blue-700 transition-colors"
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          title="Compare Schemas"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
        </motion.button>
      </div>

      {/* Schema Selection Modal */}
      {schemaOverview.comparison.mode === 'compare' && !schemaOverview.comparison.baselineSchema && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <motion.div
            className="bg-white rounded-lg shadow-xl p-6 max-w-md w-full mx-4"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
          >
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Select Schemas to Compare</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Baseline Schema
                </label>
                <select
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  onChange={(e) => schemaOverview.compareSchemas(e.target.value, schemaOverview.comparison.comparisonSchema || '')}
                >
                  <option value="">Select baseline schema</option>
                  {schemaOverview.availableSchemas.map(schema => (
                    <option key={schema} value={schema}>{schema}</option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Comparison Schema
                </label>
                <select
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  onChange={(e) => schemaOverview.compareSchemas(schemaOverview.comparison.baselineSchema || '', e.target.value)}
                >
                  <option value="">Select comparison schema</option>
                  {schemaOverview.availableSchemas.map(schema => (
                    <option key={schema} value={schema}>{schema}</option>
                  ))}
                </select>
              </div>
            </div>
            
            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => schemaOverview.handleComparisonMode('single')}
                className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded"
              >
                Cancel
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default ERDWithSchemaPanel; 