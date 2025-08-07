import React, { useCallback, useMemo } from 'react';
import { motion } from 'framer-motion';

export interface EnhancedRelationshipProps {
  id: string;
  sourceId: string;
  targetId: string;
  sourcePosition: { x: number; y: number };
  targetPosition: { x: number; y: number };
  sourceEntityName: string;
  targetEntityName: string;
  relationshipType?: 'flow-to' | 'depends-on' | 'contains' | 'collaborates-with';
  isHighlighted?: boolean;
  isSelected?: boolean;
  isVisible?: boolean;
  onClick?: (relationshipId: string, sourceEntity: string, targetEntity: string) => void;
  onHover?: (relationshipId: string) => void;
  onHoverEnd?: () => void;
}

// Relationship styling configuration
const RELATIONSHIP_STYLES = {
  default: { 
    color: '#3b82f6', 
    width: 2, 
    opacity: 0.7,
    arrowSize: 8
  },
  highlighted: { 
    color: '#1d4ed8', 
    width: 3, 
    opacity: 0.9,
    arrowSize: 10
  },
  selected: { 
    color: '#1e40af', 
    width: 3, 
    opacity: 1.0,
    arrowSize: 10
  },
  hover: { 
    color: '#2563eb', 
    width: 3, 
    opacity: 0.8,
    arrowSize: 9
  }
};

export const EnhancedRelationshipConnector: React.FC<EnhancedRelationshipProps> = ({
  id,
  sourcePosition,
  targetPosition,
  sourceEntityName,
  targetEntityName,
  relationshipType = 'flow-to',
  isHighlighted = false,
  isSelected = false,
  isVisible = true,
  onClick,
  onHover,
  onHoverEnd
}) => {
  // Calculate curved path with subtle curvature
  const curvedPath = useMemo(() => {
    const startX = sourcePosition.x;
    const startY = sourcePosition.y;
    const endX = targetPosition.x;
    const endY = targetPosition.y;
    
    // Calculate midpoint
    const midX = (startX + endX) / 2;
    const midY = (startY + endY) / 2;
    
    // Calculate subtle curve offset (15% of the distance)
    const distance = Math.sqrt(Math.pow(endX - startX, 2) + Math.pow(endY - startY, 2));
    const curveOffset = distance * 0.15;
    
    // Create quadratic Bézier curve
    return `M ${startX} ${startY} Q ${midX} ${midY - curveOffset} ${endX} ${endY}`;
  }, [sourcePosition, targetPosition]);

  // Determine styling based on state
  const getStyle = useCallback(() => {
    if (isSelected) return RELATIONSHIP_STYLES.selected;
    if (isHighlighted) return RELATIONSHIP_STYLES.highlighted;
    return RELATIONSHIP_STYLES.default;
  }, [isSelected, isHighlighted]);

  const style = getStyle();

  // Handle click events
  const handleClick = useCallback((event: React.MouseEvent) => {
    event.stopPropagation();
    if (onClick) {
      onClick(id, sourceEntityName, targetEntityName);
    }
  }, [id, sourceEntityName, targetEntityName, onClick]);

  // Handle hover events
  const handleMouseEnter = useCallback(() => {
    if (onHover) {
      onHover(id);
    }
  }, [id, onHover]);

  const handleMouseLeave = useCallback(() => {
    if (onHoverEnd) {
      onHoverEnd();
    }
  }, [onHoverEnd]);

  console.log('🎨 EnhancedRelationshipConnector - Rendering:', {
    id,
    sourceEntityName,
    targetEntityName,
    sourcePosition,
    targetPosition,
    isVisible
  });

  // Don't render if not visible
  if (!isVisible) {
    console.log('🎨 EnhancedRelationshipConnector - Not rendering (not visible)');
    return null;
  }

  return (
    <g>
      {/* Curved relationship line */}
      <motion.path
        d={curvedPath}
        stroke={style.color}
        strokeWidth={style.width}
        fill="none"
        opacity={style.opacity}
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: style.opacity }}
        transition={{ duration: 0.5, ease: "easeInOut" }}
        style={{ cursor: onClick ? 'pointer' : 'default' }}
        onClick={handleClick}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        whileHover={onClick ? { 
          strokeWidth: style.width + 1,
          opacity: Math.min(style.opacity + 0.2, 1)
        } : {}}
      />
      
      {/* Simple arrowhead at the end */}
      <motion.g
        initial={{ opacity: 0, scale: 0 }}
        animate={{ opacity: style.opacity, scale: 1 }}
        transition={{ duration: 0.3, delay: 0.2 }}
      >
        <Arrowhead 
          x={targetPosition.x} 
          y={targetPosition.y} 
          color={style.color}
          size={style.arrowSize}
          direction={{
            x: targetPosition.x - sourcePosition.x,
            y: targetPosition.y - sourcePosition.y
          }}
        />
      </motion.g>
    </g>
  );
};

// Simple arrowhead component
interface ArrowheadProps {
  x: number;
  y: number;
  color: string;
  size: number;
  direction: { x: number; y: number };
}

const Arrowhead: React.FC<ArrowheadProps> = ({ x, y, color, size, direction }) => {
  // Calculate arrow direction based on the line direction
  const angle = Math.atan2(direction.y - 0, direction.x - 0);
  
  // Arrowhead points
  const arrowLength = size;
  const arrowWidth = size * 0.6;
  
  const tipX = x;
  const tipY = y;
  
  const leftX = tipX - arrowLength * Math.cos(angle) + arrowWidth * Math.cos(angle + Math.PI / 2);
  const leftY = tipY - arrowLength * Math.sin(angle) + arrowWidth * Math.sin(angle + Math.PI / 2);
  
  const rightX = tipX - arrowLength * Math.cos(angle) - arrowWidth * Math.cos(angle + Math.PI / 2);
  const rightY = tipY - arrowLength * Math.sin(angle) - arrowWidth * Math.sin(angle + Math.PI / 2);
  
  return (
    <polygon
      points={`${tipX},${tipY} ${leftX},${leftY} ${rightX},${rightY}`}
      fill={color}
      opacity={0.8}
    />
  );
};

// Relationship details modal component
interface RelationshipDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  relationshipId: string;
  sourceEntity: string;
  targetEntity: string;
  relationshipType: string;
}

export const RelationshipDetailsModal: React.FC<RelationshipDetailsModalProps> = ({
  isOpen,
  onClose,
  relationshipId,
  sourceEntity,
  targetEntity,
  relationshipType
}) => {
  if (!isOpen) return null;

  return (
    <motion.div
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="bg-white rounded-lg p-6 max-w-md w-full mx-4"
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Relationship Details</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            ✕
          </button>
        </div>
        
        <div className="space-y-3">
          <div>
            <label className="text-sm font-medium text-gray-700">Source Entity</label>
            <p className="text-gray-900">{sourceEntity}</p>
          </div>
          
          <div>
            <label className="text-sm font-medium text-gray-700">Target Entity</label>
            <p className="text-gray-900">{targetEntity}</p>
          </div>
          
          <div>
            <label className="text-sm font-medium text-gray-700">Relationship Type</label>
            <p className="text-gray-900 capitalize">{relationshipType.replace('-', ' ')}</p>
          </div>
          
          <div>
            <label className="text-sm font-medium text-gray-700">Relationship ID</label>
            <p className="text-sm text-gray-500 font-mono">{relationshipId}</p>
          </div>
        </div>
        
        <div className="mt-6 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-100 text-gray-700 rounded hover:bg-gray-200"
          >
            Close
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}; 