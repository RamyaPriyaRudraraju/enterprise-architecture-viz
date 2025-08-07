import React from 'react';
import { motion } from 'framer-motion';

interface RelationshipLineProps {
  id: string;
  sourceX: number;
  sourceY: number;
  targetX: number;
  targetY: number;
  sourceField: string;
  targetField: string;
  cardinality: 'one-to-one' | 'one-to-many' | 'many-to-one' | 'many-to-many';
  isHighlighted: boolean;
  onClick?: () => void;
}

export const ERDRelationshipLine: React.FC<RelationshipLineProps> = ({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourceField,
  targetField,
  cardinality,
  isHighlighted,
  onClick
}) => {
  // Calculate line path with right angles (straight lines)
  const getLinePath = () => {
    const midX = (sourceX + targetX) / 2;
    
    // Create a path with right angles
    return `M ${sourceX} ${sourceY} L ${midX} ${sourceY} L ${midX} ${targetY} L ${targetX} ${targetY}`;
  };

  // Determine cardinality indicators
  const getSourceIndicator = () => {
    switch (cardinality) {
      case 'one-to-one':
      case 'one-to-many':
        return '1';
      case 'many-to-one':
      case 'many-to-many':
        return '*';
      default:
        return '*';
    }
  };

  const getTargetIndicator = () => {
    switch (cardinality) {
      case 'one-to-one':
      case 'many-to-one':
        return '1';
      case 'one-to-many':
      case 'many-to-many':
        return '*';
      default:
        return '1';
    }
  };

  // Calculate positions for cardinality indicators
  const sourceIndicatorX = sourceX + (sourceX < targetX ? 15 : -15);
  const sourceIndicatorY = sourceY - 5;
  const targetIndicatorX = targetX + (targetX > sourceX ? -15 : 15);
  const targetIndicatorY = targetY - 5;

  return (
    <g>
      {/* Main relationship line */}
      <motion.path
        d={getLinePath()}
        stroke={isHighlighted ? '#3b82f6' : '#94a3b8'}
        strokeWidth={isHighlighted ? 3 : 2}
        fill="none"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        style={{ cursor: onClick ? 'pointer' : 'default' }}
        onClick={onClick}
      />

      {/* Source cardinality indicator */}
      <motion.text
        x={sourceIndicatorX}
        y={sourceIndicatorY}
        fontSize="12"
        fontWeight="bold"
        fill={isHighlighted ? '#3b82f6' : '#64748b'}
        textAnchor="middle"
        dominantBaseline="middle"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3, delay: 0.3 }}
      >
        {getSourceIndicator()}
      </motion.text>

      {/* Target cardinality indicator */}
      <motion.text
        x={targetIndicatorX}
        y={targetIndicatorY}
        fontSize="12"
        fontWeight="bold"
        fill={isHighlighted ? '#3b82f6' : '#64748b'}
        textAnchor="middle"
        dominantBaseline="middle"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3, delay: 0.3 }}
      >
        {getTargetIndicator()}
      </motion.text>

      {/* Hover effect overlay */}
      {onClick && (
        <motion.path
          d={getLinePath()}
          stroke="transparent"
          strokeWidth="8"
          fill="none"
          style={{ cursor: 'pointer' }}
          onClick={onClick}
          whileHover={{ stroke: '#3b82f6', strokeWidth: 8, opacity: 0.3 }}
        />
      )}
    </g>
  );
};

export default ERDRelationshipLine; 