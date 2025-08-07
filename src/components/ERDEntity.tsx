import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Database, 
  Key, 
  Link, 
  Zap, 
  Eye, 
  FileText, 
  Info,
  AlertCircle,
  CheckCircle,
  Star
} from 'lucide-react';

// Database-specific interfaces
export interface DatabaseAttribute {
  id: string;
  name: string;
  dataType: string;
  isPrimaryKey: boolean;
  isForeignKey: boolean;
  isNullable: boolean;
  isUnique: boolean;
  hasDefault: boolean;
  defaultValue?: string;
  checkConstraint?: string;
  references?: string;
  description?: string;
  indexType?: 'PRIMARY' | 'UNIQUE' | 'INDEX' | 'FULLTEXT';
  columnSize?: number;
  precision?: number;
  scale?: number;
}

export interface DatabaseIndex {
  id: string;
  name: string;
  type: 'PRIMARY' | 'UNIQUE' | 'INDEX' | 'FULLTEXT';
  columns: string[];
  description?: string;
}

export interface DatabaseConstraint {
  id: string;
  name: string;
  type: 'CHECK' | 'DEFAULT' | 'FOREIGN_KEY' | 'UNIQUE' | 'NOT_NULL';
  expression?: string;
  description?: string;
}

export interface ERDEntityProps {
  id: string;
  name: string;
  entityType: 'TABLE' | 'VIEW' | 'STORED_PROCEDURE' | 'FUNCTION' | 'TRIGGER';
  attributes: DatabaseAttribute[];
  indexes: DatabaseIndex[];
  constraints: DatabaseConstraint[];
  description?: string;
  rowCount?: number;
  sizeEstimate?: string;
  position: { x: number; y: number };
  isSelected: boolean;
  isExpanded?: boolean;
  isFocused?: boolean;
  isRelated?: boolean;
  isUnrelated?: boolean;
  onSelect?: (id: string) => void;
  onEdit?: (id: string) => void;
  className?: string;
}

// Entity type configurations
const ENTITY_TYPE_CONFIG = {
  TABLE: {
    color: '#3b82f6',
    bgColor: '#eff6ff',
    borderColor: '#3b82f6',
    icon: Database,
    label: 'Table'
  },
  VIEW: {
    color: '#8b5cf6',
    bgColor: '#f3f4f6',
    borderColor: '#8b5cf6',
    icon: Eye,
    label: 'View'
  },
  STORED_PROCEDURE: {
    color: '#059669',
    bgColor: '#f0fdf4',
    borderColor: '#059669',
    icon: FileText,
    label: 'Procedure'
  },
  FUNCTION: {
    color: '#dc2626',
    bgColor: '#fef2f2',
    borderColor: '#dc2626',
    icon: Zap,
    label: 'Function'
  },
  TRIGGER: {
    color: '#ea580c',
    bgColor: '#fff7ed',
    borderColor: '#ea580c',
    icon: Zap,
    label: 'Trigger'
  }
};

// Data type color coding
const DATA_TYPE_COLORS = {
  'VARCHAR': '#3b82f6',
  'CHAR': '#3b82f6',
  'TEXT': '#3b82f6',
  'INT': '#059669',
  'BIGINT': '#059669',
  'SMALLINT': '#059669',
  'DECIMAL': '#059669',
  'FLOAT': '#059669',
  'DOUBLE': '#059669',
  'DATE': '#8b5cf6',
  'DATETIME': '#8b5cf6',
  'TIMESTAMP': '#8b5cf6',
  'BOOLEAN': '#dc2626',
  'BLOB': '#ea580c',
  'JSON': '#7c3aed'
};

export const ERDEntity: React.FC<ERDEntityProps> = ({
  id,
  name,
  entityType,
  attributes,
  indexes,
  constraints,
  description,
  rowCount,
  sizeEstimate,
  position,
  isSelected,
  isExpanded = false,
  isFocused = false,
  isRelated = false,
  isUnrelated = false,
  onSelect,
  onEdit,
  className = ''
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const [hoveredAttribute, setHoveredAttribute] = useState<string | null>(null);

  const config = ENTITY_TYPE_CONFIG[entityType];
  const IconComponent = config.icon || Database;

  // Calculate entity dimensions based on content and expanded state
  const headerHeight = 40;
  const attributeHeight = 28;
  const maxAttributes = 8;
  const visibleAttributes = isExpanded ? attributes.slice(0, maxAttributes) : [];
  const contentHeight = isExpanded ? headerHeight + (visibleAttributes.length * attributeHeight) : headerHeight;
  const width = 320;

  const getDataTypeColor = (dataType: string) => {
    const baseType = dataType.split('(')[0].toUpperCase();
    return DATA_TYPE_COLORS[baseType as keyof typeof DATA_TYPE_COLORS] || '#6b7280';
  };

  const getAttributeBackground = (attribute: DatabaseAttribute) => {
    if (attribute.isPrimaryKey) return '#fef3c7';
    if (attribute.isForeignKey) return '#f3e8ff';
    if (attribute.isUnique) return '#ecfdf5';
    return 'transparent';
  };

  const getAttributeBorder = (attribute: DatabaseAttribute) => {
    if (attribute.isPrimaryKey) return '#f59e0b';
    if (attribute.isForeignKey) return '#8b5cf6';
    if (attribute.isUnique) return '#10b981';
    return 'transparent';
  };

  // Calculate focus state styling - enhanced to match HTML effects
  const opacity = isUnrelated ? 0.15 : 1; // More aggressive blurring like HTML
  const scale = isFocused ? 1.08 : isRelated ? 1.02 : 1; // Enhanced scaling like HTML
  const strokeWidth = isFocused ? 4 : isRelated ? 3 : isSelected ? 3 : 2;
  const strokeColor = isFocused ? '#e74c3c' : isRelated ? '#60a5fa' : isSelected ? '#3b82f6' : config.borderColor; // Enhanced colors like HTML
  const filter = isUnrelated ? 'grayscale(90%)' : 'none'; // More aggressive grayscale like HTML
  const zIndex = isFocused ? 15 : isRelated ? 10 : isSelected ? 5 : 1; // Z-index for layering

  return (
    <motion.g
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ 
        opacity: opacity, 
        scale: scale,
        filter: filter
      }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="cursor-pointer"
      onClick={() => onSelect?.(id)}
      onDoubleClick={() => onEdit?.(id)}
      style={{ zIndex }} // Add z-index for proper layering
    >
      {/* Entity container */}
      <rect
        x={position.x}
        y={position.y}
        width={width}
        height={contentHeight}
        fill={config.bgColor}
        stroke={strokeColor}
        strokeWidth={strokeWidth}
        rx={8}
        className="transition-all duration-200"
      />

      {/* Header with entity type and name */}
      <rect
        x={position.x}
        y={position.y}
        width={width}
        height={headerHeight}
        fill={config.color}
        rx={8}
      />

      {/* Entity type icon and name */}
      <g>
        <IconComponent
          x={position.x + 12}
          y={position.y + 12}
          width={16}
          height={16}
          fill="white"
        />
        <text
          x={position.x + 35}
          y={position.y + 25}
          fontSize="14"
          fontWeight="bold"
          fill="white"
          className="select-none"
        >
          {name}
        </text>
        
        {/* Entity type badge */}
        <rect
          x={position.x + width - 70}
          y={position.y + 8}
          width={60}
          height={24}
          fill="rgba(255,255,255,0.2)"
          rx={12}
        />
        <text
          x={position.x + width - 40}
          y={position.y + 23}
          fontSize="10"
          fontWeight="bold"
          fill="white"
          textAnchor="middle"
          className="select-none"
        >
          {config.label}
        </text>
      </g>

      {/* Attributes */}
      {visibleAttributes.map((attribute, index) => (
        <g key={attribute.id}>
          {/* Attribute background */}
          <rect
            x={position.x + 2}
            y={position.y + headerHeight + (index * attributeHeight)}
            width={width - 4}
            height={attributeHeight - 2}
            fill={getAttributeBackground(attribute)}
            stroke={getAttributeBorder(attribute)}
            strokeWidth={getAttributeBorder(attribute) !== 'transparent' ? 1 : 0}
            rx={4}
            onMouseEnter={() => setHoveredAttribute(attribute.id)}
            onMouseLeave={() => setHoveredAttribute(null)}
          />

          {/* Primary Key indicator */}
          {attribute.isPrimaryKey && (
            <Key
              x={position.x + 8}
              y={position.y + headerHeight + (index * attributeHeight) + 6}
              width={12}
              height={12}
              fill="#f59e0b"
            />
          )}

          {/* Foreign Key indicator */}
          {attribute.isForeignKey && !attribute.isPrimaryKey && (
            <Link
              x={position.x + 8}
              y={position.y + headerHeight + (index * attributeHeight) + 6}
              width={12}
              height={12}
              fill="#8b5cf6"
            />
          )}

          {/* Unique constraint indicator */}
          {attribute.isUnique && !attribute.isPrimaryKey && !attribute.isForeignKey && (
            <Star
              x={position.x + 8}
              y={position.y + headerHeight + (index * attributeHeight) + 6}
              width={12}
              height={12}
              fill="#10b981"
            />
          )}

          {/* Attribute name */}
          <text
            x={position.x + 25}
            y={position.y + headerHeight + (index * attributeHeight) + 18}
            fontSize="12"
            fontWeight={attribute.isPrimaryKey ? "bold" : "normal"}
            fill="#374151"
            className="select-none"
          >
            {attribute.name}
          </text>

          {/* Data type */}
          <text
            x={position.x + 180}
            y={position.y + headerHeight + (index * attributeHeight) + 18}
            fontSize="11"
            fill={getDataTypeColor(attribute.dataType)}
            fontWeight="500"
            className="select-none"
          >
            {attribute.dataType}
          </text>

          {/* Constraints */}
          <g>
            {!attribute.isNullable && (
              <text
                x={position.x + width - 8}
                y={position.y + headerHeight + (index * attributeHeight) + 18}
                fontSize="10"
                fill="#dc2626"
                textAnchor="end"
                className="select-none"
              >
                NOT NULL
              </text>
            )}
            
            {attribute.hasDefault && (
              <text
                x={position.x + width - 8}
                y={position.y + headerHeight + (index * attributeHeight) + 18}
                fontSize="10"
                fill="#059669"
                textAnchor="end"
                className="select-none"
              >
                DEFAULT
              </text>
            )}
          </g>
        </g>
      ))}

      {/* Indexes indicator */}
      {indexes.length > 0 && (
        <g>
          <Zap
            x={position.x + width - 25}
            y={position.y + contentHeight - 20}
            width={14}
            height={14}
            fill="#f59e0b"
          />
          <text
            x={position.x + width - 8}
            y={position.y + contentHeight - 8}
            fontSize="10"
            fill="#f59e0b"
            textAnchor="end"
            fontWeight="bold"
            className="select-none"
          >
            {indexes.length}
          </text>
        </g>
      )}

      {/* Row count and size info */}
      {(rowCount || sizeEstimate) && (
        <g>
          <text
            x={position.x + 8}
            y={position.y + contentHeight - 8}
            fontSize="10"
            fill="#6b7280"
            className="select-none"
          >
            {rowCount && `${rowCount.toLocaleString()} rows`}
            {rowCount && sizeEstimate && ' • '}
            {sizeEstimate && sizeEstimate}
          </text>
        </g>
      )}

      {/* Hover tooltip for detailed information */}
      <AnimatePresence>
        {isHovered && hoveredAttribute && (
          <motion.g
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            <rect
              x={position.x + width + 10}
              y={position.y + 10}
              width={280}
              height={200}
              fill="white"
              stroke="#d1d5db"
              strokeWidth={1}
              rx={8}
              filter="drop-shadow(0 4px 6px rgba(0, 0, 0, 0.1))"
            />
            
            {/* Tooltip content */}
            <text
              x={position.x + width + 20}
              y={position.y + 30}
              fontSize="12"
              fontWeight="bold"
              fill="#374151"
              className="select-none"
            >
              Attribute Details
            </text>
            
            {(() => {
              const attr = attributes.find(a => a.id === hoveredAttribute);
              if (!attr) return null;
              
              return (
                <g>
                  <text
                    x={position.x + width + 20}
                    y={position.y + 50}
                    fontSize="11"
                    fill="#6b7280"
                    className="select-none"
                  >
                    Name: {attr.name}
                  </text>
                  <text
                    x={position.x + width + 20}
                    y={position.y + 70}
                    fontSize="11"
                    fill="#6b7280"
                    className="select-none"
                  >
                    Type: {attr.dataType}
                  </text>
                  {attr.description && (
                    <text
                      x={position.x + width + 20}
                      y={position.y + 90}
                      fontSize="11"
                      fill="#6b7280"
                      className="select-none"
                    >
                      Description: {attr.description}
                    </text>
                  )}
                  {attr.references && (
                    <text
                      x={position.x + width + 20}
                      y={position.y + 110}
                      fontSize="11"
                      fill="#8b5cf6"
                      className="select-none"
                    >
                      References: {attr.references}
                    </text>
                  )}
                  {attr.checkConstraint && (
                    <text
                      x={position.x + width + 20}
                      y={position.y + 130}
                      fontSize="11"
                      fill="#dc2626"
                      className="select-none"
                    >
                      Check: {attr.checkConstraint}
                    </text>
                  )}
                </g>
              );
            })()}
          </motion.g>
        )}
      </AnimatePresence>

      {/* Entity description tooltip */}
      {description && isHovered && !hoveredAttribute && (
        <motion.g
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
        >
          <rect
            x={position.x + width + 10}
            y={position.y + 10}
            width={250}
            height={80}
            fill="white"
            stroke="#d1d5db"
            strokeWidth={1}
            rx={8}
            filter="drop-shadow(0 4px 6px rgba(0, 0, 0, 0.1))"
          />
          
          <text
            x={position.x + width + 20}
            y={position.y + 30}
            fontSize="12"
            fontWeight="bold"
            fill="#374151"
            className="select-none"
          >
            Entity Description
          </text>
          
          <text
            x={position.x + width + 20}
            y={position.y + 50}
            fontSize="11"
            fill="#6b7280"
            className="select-none"
          >
            {description}
          </text>
        </motion.g>
      )}
    </motion.g>
  );
};

export default ERDEntity; 