import React, { useState, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ChevronDown, 
  ChevronRight, 
  Database, 
  Table, 
  Eye, 
  FileText, 
  Settings, 
  Search, 
  Filter, 
  Map, 
  BarChart3, 
  Download, 
  Compare, 
  EyeOff,
  Layers,
  Palette,
  ZoomIn,
  ZoomOut,
  Move
} from 'lucide-react';
import { EntityNode, DomainType, LayerType } from '@/types';
import { DatabaseEntityData } from '@/utils/databaseEntityConverter';

interface SchemaNode {
  id: string;
  name: string;
  type: 'schema' | 'entity';
  entityType?: 'TABLE' | 'VIEW' | 'STORED_PROCEDURE' | 'FUNCTION' | 'TRIGGER';
  entityCount?: number;
  entities?: DatabaseEntityData[];
  children?: SchemaNode[];
  isExpanded?: boolean;
  isVisible?: boolean;
  color?: string;
}

interface SchemaOverviewPanelProps {
  entities: DatabaseEntityData[];
  selectedSchema?: string;
  selectedEntity?: string;
  onSchemaSelect?: (schemaId: string) => void;
  onEntitySelect?: (entityId: string) => void;
  onSchemaToggle?: (schemaId: string, visible: boolean) => void;
  onExportSchema?: (schemaId: string) => void;
  className?: string;
}

interface MiniMapProps {
  entities: DatabaseEntityData[];
  viewport: { x: number; y: number; width: number; height: number };
  onViewportChange?: (viewport: { x: number; y: number; width: number; height: number }) => void;
}

const SCHEMA_COLORS = [
  '#3B82F6', // Blue
  '#10B981', // Green
  '#F59E0B', // Yellow
  '#EF4444', // Red
  '#8B5CF6', // Purple
  '#06B6D4', // Cyan
  '#F97316', // Orange
  '#EC4899', // Pink
];

const ENTITY_TYPE_ICONS = {
  TABLE: Table,
  VIEW: Eye,
  STORED_PROCEDURE: FileText,
  FUNCTION: Settings,
  TRIGGER: Settings,
};

const ENTITY_TYPE_COLORS = {
  TABLE: '#3B82F6',
  VIEW: '#10B981',
  STORED_PROCEDURE: '#F59E0B',
  FUNCTION: '#8B5CF6',
  TRIGGER: '#EF4444',
};

const MiniMap: React.FC<MiniMapProps> = ({ entities, viewport, onViewportChange }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  const bounds = useMemo(() => {
    if (entities.length === 0) return { minX: 0, minY: 0, maxX: 100, maxY: 100 };
    
    const xs = entities.map(e => e.position.x);
    const ys = entities.map(e => e.position.y);
    
    return {
      minX: Math.min(...xs),
      minY: Math.min(...ys),
      maxX: Math.max(...xs),
      maxY: Math.max(...ys),
    };
  }, [entities]);

  const scale = 200 / Math.max(bounds.maxX - bounds.minX, bounds.maxY - bounds.minY);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX, y: e.clientY });
  }, []);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isDragging) return;
    
    const deltaX = e.clientX - dragStart.x;
    const deltaY = e.clientY - dragStart.y;
    
    onViewportChange?.({
      ...viewport,
      x: viewport.x - deltaX / scale,
      y: viewport.y - deltaY / scale,
    });
    
    setDragStart({ x: e.clientX, y: e.clientY });
  }, [isDragging, dragStart, viewport, scale, onViewportChange]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-3">
      <div className="flex items-center justify-between mb-2">
        <h4 className="text-sm font-semibold text-gray-700">Mini Map</h4>
        <div className="flex space-x-1">
          <button className="p-1 hover:bg-gray-100 rounded">
            <ZoomIn size={12} />
          </button>
          <button className="p-1 hover:bg-gray-100 rounded">
            <ZoomOut size={12} />
          </button>
        </div>
      </div>
      
      <div 
        className="relative bg-gray-50 border border-gray-300 rounded overflow-hidden"
        style={{ width: 200, height: 150 }}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        {/* Entity dots */}
        {entities.map(entity => (
          <div
            key={entity.id}
            className="absolute w-1 h-1 bg-blue-500 rounded-full"
            style={{
              left: (entity.position.x - bounds.minX) * scale,
              top: (entity.position.y - bounds.minY) * scale,
            }}
          />
        ))}
        
        {/* Viewport rectangle */}
        <div
          className="absolute border-2 border-blue-500 bg-blue-500 bg-opacity-20"
          style={{
            left: (viewport.x - bounds.minX) * scale,
            top: (viewport.y - bounds.minY) * scale,
            width: viewport.width * scale,
            height: viewport.height * scale,
          }}
        />
      </div>
    </div>
  );
};

const SchemaTreeNode: React.FC<{
  node: SchemaNode;
  level: number;
  onToggle: (nodeId: string) => void;
  onSelect: (nodeId: string) => void;
  onVisibilityToggle: (nodeId: string, visible: boolean) => void;
  selectedSchema?: string;
  selectedEntity?: string;
}> = ({ node, level, onToggle, onSelect, onVisibilityToggle, selectedSchema, selectedEntity }) => {
  const isSelected = selectedSchema === node.id || selectedEntity === node.id;
  const Icon = node.type === 'schema' ? Database : ENTITY_TYPE_ICONS[node.entityType!];

  return (
    <div>
      <motion.div
        className={`flex items-center justify-between p-2 rounded cursor-pointer hover:bg-gray-50 ${
          isSelected ? 'bg-blue-50 border border-blue-200' : ''
        }`}
        style={{ paddingLeft: `${level * 16 + 8}px` }}
        onClick={() => onSelect(node.id)}
        whileHover={{ backgroundColor: '#f9fafb' }}
        whileTap={{ scale: 0.98 }}
      >
        <div className="flex items-center space-x-2">
          {node.type === 'schema' && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onToggle(node.id);
              }}
              className="p-1 hover:bg-gray-200 rounded"
            >
              {node.isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
            </button>
          )}
          
          <Icon 
            size={16} 
            className={node.type === 'schema' ? 'text-blue-600' : 'text-gray-600'}
            style={{ color: node.type === 'entity' ? ENTITY_TYPE_COLORS[node.entityType!] : undefined }}
          />
          
          <span className="text-sm font-medium text-gray-700 truncate">
            {node.name}
          </span>
          
          {node.type === 'schema' && node.entityCount && (
            <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
              {node.entityCount}
            </span>
          )}
        </div>
        
        <div className="flex items-center space-x-1">
          {node.type === 'schema' && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onVisibilityToggle(node.id, !(node.isVisible ?? true));
              }}
              className="p-1 hover:bg-gray-200 rounded"
            >
              {(node.isVisible ?? true) ? <Eye size={14} /> : <EyeOff size={14} />}
            </button>
          )}
          
          {node.type === 'schema' && (
            <div 
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: node.color || SCHEMA_COLORS[0] }}
            />
          )}
        </div>
      </motion.div>
      
      {node.type === 'schema' && node.isExpanded && node.children && (
        <AnimatePresence>
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
          >
            {node.children.map(child => (
              <SchemaTreeNode
                key={child.id}
                node={child}
                level={level + 1}
                onToggle={onToggle}
                onSelect={onSelect}
                onVisibilityToggle={onVisibilityToggle}
                selectedSchema={selectedSchema}
                selectedEntity={selectedEntity}
              />
            ))}
          </motion.div>
        </AnimatePresence>
      )}
    </div>
  );
};

const SchemaStatistics: React.FC<{ entities: DatabaseEntityData[] }> = ({ entities }) => {
  const stats = useMemo(() => {
    const entityTypes = entities.reduce((acc, entity) => {
      acc[entity.entityType] = (acc[entity.entityType] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const schemas = entities.reduce((acc, entity) => {
      const schema = entity.schema || 'default';
      acc[schema] = (acc[schema] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return {
      total: entities.length,
      tables: entityTypes.TABLE || 0,
      views: entityTypes.VIEW || 0,
      procedures: entityTypes.STORED_PROCEDURE || 0,
      schemas: Object.keys(schemas).length,
    };
  }, [entities]);

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-3">
      <h4 className="text-sm font-semibold text-gray-700 mb-3">Schema Statistics</h4>
      
      <div className="space-y-2">
        <div className="flex justify-between items-center">
          <span className="text-xs text-gray-600">Total Entities</span>
          <span className="text-sm font-semibold text-blue-600">{stats.total}</span>
        </div>
        
        <div className="flex justify-between items-center">
          <span className="text-xs text-gray-600">Tables</span>
          <span className="text-sm font-semibold text-green-600">{stats.tables}</span>
        </div>
        
        <div className="flex justify-between items-center">
          <span className="text-xs text-gray-600">Views</span>
          <span className="text-sm font-semibold text-purple-600">{stats.views}</span>
        </div>
        
        <div className="flex justify-between items-center">
          <span className="text-xs text-gray-600">Stored Procedures</span>
          <span className="text-sm font-semibold text-orange-600">{stats.procedures}</span>
        </div>
        
        <div className="flex justify-between items-center">
          <span className="text-xs text-gray-600">Schemas</span>
          <span className="text-sm font-semibold text-cyan-600">{stats.schemas}</span>
        </div>
      </div>
    </div>
  );
};

export const SchemaOverviewPanel: React.FC<SchemaOverviewPanelProps> = ({
  entities,
  selectedSchema,
  selectedEntity,
  onSchemaSelect,
  onEntitySelect,
  onSchemaToggle,
  onExportSchema,
  className = '',
}) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [showMiniMap, setShowMiniMap] = useState(true);
  const [showStatistics, setShowStatistics] = useState(true);
  const [comparisonMode, setComparisonMode] = useState(false);

  const schemaTree = useMemo(() => {
    const schemas = new Map<string, SchemaNode>();
    
    entities.forEach(entity => {
      const schemaName = entity.schema || 'default';
      
      if (!schemas.has(schemaName)) {
        schemas.set(schemaName, {
          id: schemaName,
          name: schemaName,
          type: 'schema',
          entityCount: 0,
          children: [],
          isExpanded: true,
          isVisible: true,
          color: SCHEMA_COLORS[schemas.size % SCHEMA_COLORS.length],
        });
      }
      
      const schema = schemas.get(schemaName)!;
      schema.entityCount = (schema.entityCount || 0) + 1;
      
      schema.children!.push({
        id: entity.id,
        name: entity.name,
        type: 'entity',
        entityType: entity.entityType,
      });
    });
    
    return Array.from(schemas.values());
  }, [entities]);

  const filteredTree = useMemo(() => {
    let filtered = schemaTree;
    
    if (searchTerm) {
      filtered = filtered.map(schema => ({
        ...schema,
        children: schema.children?.filter(entity =>
          entity.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          schema.name.toLowerCase().includes(searchTerm.toLowerCase())
        ),
      })).filter(schema => schema.children && schema.children.length > 0);
    }
    
    if (filterType !== 'all') {
      filtered = filtered.map(schema => ({
        ...schema,
        children: schema.children?.filter(entity => entity.entityType === filterType),
      })).filter(schema => schema.children && schema.children.length > 0);
    }
    
    return filtered;
  }, [schemaTree, searchTerm, filterType]);

  const handleNodeToggle = useCallback((nodeId: string) => {
    // Implementation for expanding/collapsing schema nodes
  }, []);

  const handleNodeSelect = useCallback((nodeId: string) => {
    const schema = schemaTree.find(s => s.id === nodeId);
    if (schema) {
      onSchemaSelect?.(nodeId);
    } else {
      onEntitySelect?.(nodeId);
    }
  }, [schemaTree, onSchemaSelect, onEntitySelect]);

  const handleVisibilityToggle = useCallback((nodeId: string, visible: boolean) => {
    onSchemaToggle?.(nodeId, visible);
  }, [onSchemaToggle]);

  const viewport = { x: 0, y: 0, width: 1000, height: 800 }; // Mock viewport

  return (
    <motion.div
      className={`bg-white border-r border-gray-200 shadow-lg ${className}`}
      initial={{ width: 320 }}
      animate={{ width: isCollapsed ? 60 : 320 }}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
    >
      <div className="flex flex-col h-full">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <motion.h3 
            className="text-lg font-semibold text-gray-800"
            animate={{ opacity: isCollapsed ? 0 : 1 }}
          >
            Schema Overview
          </motion.h3>
          
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setShowMiniMap(!showMiniMap)}
              className="p-2 hover:bg-gray-100 rounded"
              title="Toggle Mini Map"
            >
              <Map size={16} />
            </button>
            
            <button
              onClick={() => setShowStatistics(!showStatistics)}
              className="p-2 hover:bg-gray-100 rounded"
              title="Toggle Statistics"
            >
              <BarChart3 size={16} />
            </button>
            
            <button
              onClick={() => setComparisonMode(!comparisonMode)}
              className={`p-2 rounded ${comparisonMode ? 'bg-blue-100 text-blue-600' : 'hover:bg-gray-100'}`}
              title="Comparison Mode"
            >
              <Compare size={16} />
            </button>
            
            <button
              onClick={() => setIsCollapsed(!isCollapsed)}
              className="p-2 hover:bg-gray-100 rounded"
              title={isCollapsed ? 'Expand' : 'Collapse'}
            >
              <ChevronRight 
                size={16} 
                className={`transform transition-transform ${isCollapsed ? 'rotate-180' : ''}`}
              />
            </button>
          </div>
        </div>

        {!isCollapsed && (
          <div className="flex-1 overflow-hidden">
            {/* Search and Filter */}
            <div className="p-4 border-b border-gray-200">
              <div className="relative mb-3">
                <Search size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search schemas and entities..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              
              <div className="flex items-center space-x-2">
                <Filter size={14} className="text-gray-400" />
                <select
                  value={filterType}
                  onChange={(e) => setFilterType(e.target.value)}
                  className="flex-1 text-sm border border-gray-300 rounded px-2 py-1 focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">All Types</option>
                  <option value="TABLE">Tables</option>
                  <option value="VIEW">Views</option>
                  <option value="STORED_PROCEDURE">Stored Procedures</option>
                  <option value="FUNCTION">Functions</option>
                  <option value="TRIGGER">Triggers</option>
                </select>
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto">
              <div className="p-4 space-y-4">
                {/* Schema Tree */}
                <div className="space-y-1">
                  {filteredTree.map(schema => (
                    <SchemaTreeNode
                      key={schema.id}
                      node={schema}
                      level={0}
                      onToggle={handleNodeToggle}
                      onSelect={handleNodeSelect}
                      onVisibilityToggle={handleVisibilityToggle}
                      selectedSchema={selectedSchema}
                      selectedEntity={selectedEntity}
                    />
                  ))}
                </div>

                {/* Statistics */}
                {showStatistics && (
                  <SchemaStatistics entities={entities} />
                )}

                {/* Mini Map */}
                {showMiniMap && (
                  <MiniMap 
                    entities={entities}
                    viewport={viewport}
                  />
                )}
              </div>
            </div>

            {/* Footer Actions */}
            <div className="p-4 border-t border-gray-200">
              <div className="flex items-center justify-between">
                <button
                  onClick={() => onExportSchema?.(selectedSchema || '')}
                  className="flex items-center space-x-2 px-3 py-2 text-sm text-blue-600 hover:bg-blue-50 rounded"
                >
                  <Download size={14} />
                  <span>Export Schema</span>
                </button>
                
                <button
                  className="flex items-center space-x-2 px-3 py-2 text-sm text-gray-600 hover:bg-gray-50 rounded"
                >
                  <Layers size={14} />
                  <span>Layer Settings</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default SchemaOverviewPanel; 