import React from 'react';
import { motion } from 'framer-motion';
import { LayerType, DomainType } from '@/types';
import { ERDEntityCard } from './ERDEntityCard';

interface EntityAttribute {
  id: string;
  name: string;
  type: string;
  isPrimaryKey: boolean;
  isForeignKey: boolean;
  references?: string;
  isNullable: boolean;
  defaultValue?: string;
  sampleValue?: string;
  fkIntegration?: string;
}

interface EREntity {
  id: string;
  name: string;
  domain: DomainType;
  layer: LayerType;
  attributes: EntityAttribute[];
  isSelected: boolean;
  isEditing: boolean;
}

interface Relationship {
  id: string;
  fromEntity: string;
  toEntity: string;
  fromAttribute: string;
  toAttribute: string;
  type: 'one-to-one' | 'one-to-many' | 'many-to-one' | 'many-to-many';
  isSelected: boolean;
  strength: number;
  flowDirection: 'forward' | 'backward' | 'bidirectional';
}

interface LayerStats {
  entityCount: number;
  totalAttributes: number;
  pkCount: number;
  fkCount: number;
}

interface LayerColors {
  gradient: string;
  border: string;
  text: string;
  bg: string;
}

interface ERDSectionProps {
  layer: LayerType;
  entities: EREntity[];
  relationships: Relationship[];
  layerStats: LayerStats;
  layerColors: LayerColors;
  selectedEntity: string | null;
  editingEntity: string | null;
  highlightedEntities?: Set<string>;
  onEntityClick: (entityId: string) => void;
  onEntityDoubleClick: (entityId: string) => void;
  onRelationshipClick: (relationshipId: string) => void;
  onRelationshipDoubleClick: (relationshipId: string) => void;
}

// Layer display names
const LAYER_NAMES = {
  [LayerType.STRATEGIC]: 'Strategic Layer',
  [LayerType.TACTICAL]: 'Tactical Layer', 
  [LayerType.OPERATIONAL]: 'Operational Layer',
  [LayerType.CROSS_CUTTING]: 'Cross-cutting Layer'
};

// Layer descriptions
const LAYER_DESCRIPTIONS = {
  [LayerType.STRATEGIC]: 'High-level business strategy and governance entities',
  [LayerType.TACTICAL]: 'Business processes and application architecture entities',
  [LayerType.OPERATIONAL]: 'Implementation and technical infrastructure entities',
  [LayerType.CROSS_CUTTING]: 'Cross-cutting and maintenance entities'
};

// Layer icons
const LAYER_ICONS = {
  [LayerType.STRATEGIC]: '🎖️',
  [LayerType.TACTICAL]: '📊',
  [LayerType.OPERATIONAL]: '🔧',
  [LayerType.CROSS_CUTTING]: '🛠️'
};

export const ERDSection: React.FC<ERDSectionProps> = ({
  layer,
  entities,
  relationships,
  layerStats,
  layerColors,
  selectedEntity,
  editingEntity,
  highlightedEntities = new Set(),
  onEntityClick,
  onEntityDoubleClick,
  onRelationshipClick,
  onRelationshipDoubleClick
}) => {
  // Group entities by domain for better organization
  const entitiesByDomain = entities.reduce((acc, entity) => {
    if (!acc[entity.domain]) {
      acc[entity.domain] = [];
    }
    acc[entity.domain].push(entity);
    return acc;
  }, {} as Record<DomainType, EREntity[]>);

  return (
    <motion.div
      className="layer-section"
      style={{
        background: layerColors.bg,
        borderLeft: `5px solid ${layerColors.border}`
      }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      {/* Layer Header */}
      <div className="layer-header mb-6">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-3">
            <div 
              className="w-12 h-12 rounded-lg flex items-center justify-center text-2xl"
              style={{ background: layerColors.gradient }}
            >
              {LAYER_ICONS[layer]}
            </div>
            <div>
              <h2 
                className="text-xl font-bold"
                style={{ color: layerColors.border }}
              >
                {LAYER_NAMES[layer]}
              </h2>
              <p className="text-sm text-gray-600">
                {LAYER_DESCRIPTIONS[layer]}
              </p>
            </div>
          </div>
          
          {/* Layer Statistics */}
          <div className="flex items-center space-x-6">
            <div className="text-center">
              <div className="text-lg font-bold" style={{ color: layerColors.border }}>
                {layerStats.entityCount}
              </div>
              <div className="text-xs text-gray-600">Entities</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-bold" style={{ color: layerColors.border }}>
                {layerStats.totalAttributes}
              </div>
              <div className="text-xs text-gray-600">Attributes</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-bold text-green-600">
                {layerStats.pkCount}
              </div>
              <div className="text-xs text-gray-600">PK</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-bold text-purple-600">
                {layerStats.fkCount}
              </div>
              <div className="text-xs text-gray-600">FK</div>
            </div>
          </div>
        </div>
      </div>

      {/* Domain Sub-sections */}
      <div className="space-y-8">
        {Object.entries(entitiesByDomain).map(([domain, domainEntities]) => (
          <motion.div
            key={domain}
            className="domain-subsection"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3 }}
          >
            {/* Domain Header */}
            <div className="mb-4">
              <h3 className="text-lg font-semibold text-gray-800 mb-2">
                {domain.replace(/_/g, ' ')} Domain
              </h3>
              <div className="h-px bg-gray-200"></div>
            </div>

                         {/* Entity Cards Grid */}
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {domainEntities.map((entity, index) => (
                <motion.div
                  key={entity.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                  whileHover={{ scale: 1.02 }}
                  className="entity-card-container"
                >
                                     <ERDEntityCard
                     entity={entity}
                     isSelected={selectedEntity === entity.id}
                     isEditing={editingEntity === entity.id}
                     isHighlighted={highlightedEntities.has(entity.id)}
                     isDimmed={highlightedEntities.size > 0 && !highlightedEntities.has(entity.id)}
                     layerColors={layerColors}
                     onClick={() => onEntityClick(entity.id)}
                     onDoubleClick={() => onEntityDoubleClick(entity.id)}
                   />
                </motion.div>
              ))}
            </div>

            {/* Domain Relationships */}
            {relationships.length > 0 && (
              <div className="mt-6">
                <h4 className="text-sm font-semibold text-gray-700 mb-3">
                  Relationships in {domain.replace(/_/g, ' ')} Domain
                </h4>
                <div className="bg-white rounded-lg border border-gray-200 p-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                                         {relationships
                       .filter(relationship => {
                         const fromEntity = entities.find(e => e.id === relationship.fromEntity);
                         const toEntity = entities.find(e => e.id === relationship.toEntity);
                         return fromEntity?.domain === domain || toEntity?.domain === domain;
                       })
                       .map((relationship, relIndex) => {
                         const fromEntity = entities.find(e => e.id === relationship.fromEntity);
                         const toEntity = entities.find(e => e.id === relationship.toEntity);
                        
                        if (!fromEntity || !toEntity) return null;
                        
                        return (
                          <motion.div
                            key={relationship.id}
                            className="relationship-item bg-gray-50 rounded-lg p-3 border border-gray-200"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.2, delay: relIndex * 0.05 }}
                            whileHover={{ scale: 1.02 }}
                            onClick={() => onRelationshipClick(relationship.id)}
                            onDoubleClick={() => onRelationshipDoubleClick(relationship.id)}
                          >
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-xs font-medium text-gray-600">
                                {relationship.type.toUpperCase()}
                              </span>
                              <span className="text-xs text-gray-500">
                                {Math.round(relationship.strength * 100)}%
                              </span>
                            </div>
                            <div className="text-sm font-medium text-gray-800 mb-1">
                              {fromEntity.name}
                            </div>
                            <div className="text-xs text-gray-500 mb-2">
                              ↓ {relationship.flowDirection}
                            </div>
                            <div className="text-sm font-medium text-gray-800">
                              {toEntity.name}
                            </div>
                          </motion.div>
                        );
                      })}
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        ))}
      </div>

      {/* Empty State */}
      {entities.length === 0 && (
        <motion.div
          className="text-center py-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          <div className="text-gray-400 text-4xl mb-3">
            {LAYER_ICONS[layer]}
          </div>
          <h3 className="text-lg font-semibold text-gray-700 mb-2">
            No entities in {LAYER_NAMES[layer]}
          </h3>
          <p className="text-gray-500">
            This layer is currently empty. Add entities to see them here.
          </p>
        </motion.div>
      )}
    </motion.div>
  );
};

export default ERDSection; 