import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { DomainType, LayerType } from '@/types';
import { AnimatePresence } from 'framer-motion';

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

interface LayerColors {
  gradient: string;
  border: string;
  text: string;
  bg: string;
}

interface ERDEntityCardProps {
  entity: EREntity;
  isSelected: boolean;
  isEditing: boolean;
  isHighlighted: boolean;
  isDimmed: boolean;
  layerColors: LayerColors;
  onClick: () => void;
  onDoubleClick: () => void;

  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
}

// Domain-specific styling
const DOMAIN_STYLES = {
  [DomainType.BUSINESS]: { bg: '#dbeafe', border: '#3b82f6', text: '#1e40af' },
  [DomainType.TECHNOLOGY]: { bg: '#f3e8ff', border: '#8b5cf6', text: '#6d28d9' },
  [DomainType.DATA]: { bg: '#dcfce7', border: '#22c55e', text: '#15803d' },
  [DomainType.SECURITY]: { bg: '#fee2e2', border: '#ef4444', text: '#b91c1c' },
  [DomainType.APPLICATION]: { bg: '#fef3c7', border: '#f59e0b', text: '#d97706' },
  [DomainType.INFRASTRUCTURE]: { bg: '#f1f5f9', border: '#64748b', text: '#475569' },
  [DomainType.SERVICE]: { bg: '#fce7f3', border: '#ec4899', text: '#be185d' },
  [DomainType.INTEGRATION]: { bg: '#e0f2fe', border: '#06b6d4', text: '#0891b2' },
  [DomainType.CLOUD]: { bg: '#e0e7ff', border: '#6366f1', text: '#4f46e5' },
  [DomainType.NETWORK]: { bg: '#fef7cd', border: '#eab308', text: '#ca8a04' },
  [DomainType.GOVERNANCE]: { bg: '#f3f4f6', border: '#6b7280', text: '#4b5563' },
  [DomainType.RISK]: { bg: '#fef2f2', border: '#dc2626', text: '#b91c1c' },
  [DomainType.COMPLIANCE]: { bg: '#f0fdf4', border: '#16a34a', text: '#15803d' },
  [DomainType.FINANCE]: { bg: '#f0f9ff', border: '#0ea5e9', text: '#0369a1' },
  [DomainType.HUMAN_RESOURCES]: { bg: '#fdf2f8', border: '#ec4899', text: '#be185d' },
  [DomainType.OPERATIONS]: { bg: '#f0fdfa', border: '#14b8a6', text: '#0f766e' },
  [DomainType.STRATEGY]: { bg: '#fef3c7', border: '#f59e0b', text: '#d97706' },
  [DomainType.ANALYTICS]: { bg: '#f3e8ff', border: '#8b5cf6', text: '#6d28d9' },
  [DomainType.INFORMATION]: { bg: '#e0f2fe', border: '#06b6d4', text: '#0891b2' },
  [DomainType.PROCESS]: { bg: '#dcfce7', border: '#22c55e', text: '#15803d' },
  [DomainType.PROJECT_MANAGEMENT]: { bg: '#fef3c7', border: '#f59e0b', text: '#d97706' },
  [DomainType.VENDOR_MANAGEMENT]: { bg: '#f0fdf4', border: '#16a34a', text: '#15803d' },
  [DomainType.LEGAL]: { bg: '#fef2f2', border: '#dc2626', text: '#b91c1c' },
  [DomainType.MARKETING]: { bg: '#fdf2f8', border: '#ec4899', text: '#be185d' },
  [DomainType.SALES]: { bg: '#f0f9ff', border: '#0ea5e9', text: '#0369a1' },
  [DomainType.CUSTOMER_SERVICE]: { bg: '#f0fdfa', border: '#14b8a6', text: '#0f766e' },
  [DomainType.SUPPLY_CHAIN]: { bg: '#fef3c7', border: '#f59e0b', text: '#d97706' },
  [DomainType.QUALITY_ASSURANCE]: { bg: '#dcfce7', border: '#22c55e', text: '#15803d' },
  [DomainType.RESEARCH_DEVELOPMENT]: { bg: '#f3e8ff', border: '#8b5cf6', text: '#6d28d9' },
};

export const ERDEntityCard: React.FC<ERDEntityCardProps> = ({
  entity,
  isSelected,
  isEditing,
  isHighlighted,
  isDimmed,
  layerColors,
  onClick,
  onDoubleClick,

  onMouseEnter,
  onMouseLeave
}) => {
  const [isHovered, setIsHovered] = useState(false);
  
  const domainStyle = DOMAIN_STYLES[entity.domain] || {
    bg: '#f3f4f6',
    border: '#6b7280',
    text: '#374151'
  };

  // Enhanced visual feedback for drag and drop and selection
  const getCardStyles = () => {
    const baseStyles = {
      borderColor: isSelected ? '#3b82f6' : isEditing ? '#10b981' : domainStyle.border,
      backgroundColor: domainStyle.bg,
      opacity: isDimmed ? 0.4 : 1,
      transform: isHighlighted ? 'scale(1.02)' : 'scale(1)',
      boxShadow: isHighlighted ? '0 8px 25px rgba(59, 130, 246, 0.3)' : '0 2px 8px rgba(0, 0, 0, 0.1)'
    };



    return baseStyles;
  };

  const getAttributeDisplayName = (attr: EntityAttribute) => {
    let name = attr.name;
    
    // Add PK/FK indicators if they exist
    if (attr.isPrimaryKey) {
      name += ' (PK)';
    }
    if (attr.isForeignKey) {
      name += ' (FK)';
      if (attr.references) {
        name += ` → ${attr.references}`;
      }
    }
    
    return name;
  };

  const getAttributeTextColor = (attr: EntityAttribute) => {
    if (attr.isPrimaryKey) return '#059669'; // Green for PK
    if (attr.isForeignKey) return '#8b5cf6'; // Purple for FK
    return '#374151'; // Default gray
  };

  // Calculate dynamic max height based on screen size
  const getMaxHeight = () => {
    if (typeof window !== 'undefined') {
      const screenHeight = window.innerHeight;
      if (screenHeight < 768) return '200px'; // Mobile
      if (screenHeight < 1024) return '300px'; // Tablet
      return '400px'; // Desktop
    }
    return '300px'; // Default
  };

  const pkCount = entity.attributes.filter(attr => attr.isPrimaryKey).length;
  const fkCount = entity.attributes.filter(attr => attr.isForeignKey).length;

  return (
    <motion.div
      data-entity-id={entity.id}
      className={`entity-card bg-white rounded-lg shadow-sm border-2 cursor-pointer transition-all duration-200 ${
        isSelected ? 'ring-2 ring-blue-500 ring-offset-2' : ''
      } ${isEditing ? 'ring-2 ring-green-500 ring-offset-2' : ''}`}
      style={getCardStyles()}
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ scale: 1.02, y: -2 }}
      whileTap={{ scale: 0.98 }}
      onMouseEnter={() => {
        setIsHovered(true);
        onMouseEnter?.();
      }}
      onMouseLeave={() => {
        setIsHovered(false);
        onMouseLeave?.();
      }}
      onClick={onClick}
      onDoubleClick={onDoubleClick}
    >
      {/* Entity Header */}
      <div 
        className="entity-header px-4 py-3 rounded-t-lg text-white font-semibold text-sm"
        style={{ 
          background: layerColors.gradient 
        }}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-6 h-6 rounded-full bg-white bg-opacity-20 flex items-center justify-center text-xs">
              {entity.domain.charAt(0)}
            </div>
            <span className="truncate">{entity.name}</span>
          </div>
          <div className="text-xs opacity-80">
            {pkCount > 0 && <span className="text-green-200 mr-1">{pkCount} PK</span>}
            {fkCount > 0 && <span className="text-purple-200">{fkCount} FK</span>}
          </div>
        </div>
        

      </div>

      {/* Entity Body */}
      <div className="entity-body p-4">
        {/* Domain Badge */}
        <div className="mb-3">
          <span 
            className="inline-block px-2 py-1 rounded-full text-xs font-medium"
            style={{ 
              backgroundColor: domainStyle.border + '20',
              color: domainStyle.text 
            }}
          >
            {entity.domain.replace(/_/g, ' ')}
          </span>
        </div>

        {/* Attributes - Scrollable Container */}
        <div 
          className="attributes-container space-y-2 overflow-y-auto"
          style={{ 
            maxHeight: getMaxHeight(),
            scrollbarWidth: 'thin',
            scrollbarColor: '#cbd5e1 #f1f5f9'
          }}
        >
          {entity.attributes.map((attr, index) => (
            <motion.div
              key={attr.id}
              className="attribute-item bg-white rounded border border-gray-200 p-2"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <div className="flex items-center justify-between">
                <span 
                  className="text-xs font-medium truncate flex-1"
                  style={{ color: getAttributeTextColor(attr) }}
                >
                  {getAttributeDisplayName(attr)}
                </span>
                <span className="text-xs text-gray-500 ml-2 flex-shrink-0">
                  {attr.type}
                </span>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Entity Statistics */}
        <div className="mt-3 pt-3 border-t border-gray-200">
          <div className="flex items-center justify-between text-xs text-gray-600">
            <div className="flex items-center space-x-3">
              <span className="flex items-center space-x-1">
                <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                <span>{pkCount} PK</span>
              </span>
              <span className="flex items-center space-x-1">
                <span className="w-2 h-2 bg-purple-500 rounded-full"></span>
                <span>{fkCount} FK</span>
              </span>
            </div>
            <span className="text-xs opacity-60">
              {entity.attributes.length} attrs
            </span>
          </div>
        </div>
      </div>

      {/* Hover Tooltip */}
      <AnimatePresence>
        {isHovered && (
          <motion.div
            className="absolute z-50 bg-white border border-gray-200 rounded-lg shadow-lg p-3 max-w-xs"
            style={{ 
              top: '100%', 
              left: '50%', 
              transform: 'translateX(-50%)',
              marginTop: '8px'
            }}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.2 }}
          >
            <div className="text-sm font-semibold text-gray-800 mb-2">
              {entity.name}
            </div>
            <div className="text-xs text-gray-600 space-y-1">
              <div><strong>Domain:</strong> {entity.domain}</div>
              <div><strong>Layer:</strong> {entity.layer}</div>
              <div><strong>Attributes:</strong> {entity.attributes.length}</div>
              <div><strong>Primary Keys:</strong> {pkCount}</div>
              <div><strong>Foreign Keys:</strong> {fkCount}</div>
            </div>
            <div className="text-xs text-gray-500 mt-2">
              Double-click to edit
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default ERDEntityCard; 