import React from 'react';
import { motion } from 'framer-motion';

// Support both simple string ends and complex RelationshipEnd objects
export interface ERDRelationshipProps {
  id: string;
  sourceId: string;
  targetId: string;
  sourcePosition: { x: number; y: number };
  targetPosition: { x: number; y: number };
  relationshipType: 'ONE_TO_ONE' | 'ONE_TO_MANY' | 'MANY_TO_ONE' | 'MANY_TO_MANY';
  sourceEnd?: 'CROW' | 'BAR' | 'CIRCLE' | {
    cardinality: '1' | 'M';
    isOptional: boolean;
    isIdentifying: boolean;
    participation: 'TOTAL' | 'PARTIAL';
    role?: string;
  };
  targetEnd?: 'CROW' | 'BAR' | 'CIRCLE' | {
    cardinality: '1' | 'M';
    isOptional: boolean;
    isIdentifying: boolean;
    participation: 'TOTAL' | 'PARTIAL';
    role?: string;
  };
  label?: string;
  isHighlighted?: boolean;
  isDimmed?: boolean;
  isWeak?: boolean;
}

const RELATIONSHIP_TYPE_CONFIG = {
  ONE_TO_ONE: {
    sourceEnd: 'BAR' as const,
    targetEnd: 'BAR' as const,
    strokeDasharray: 'none'
  },
  ONE_TO_MANY: {
    sourceEnd: 'BAR' as const,
    targetEnd: 'CROW' as const,
    strokeDasharray: 'none'
  },
  MANY_TO_ONE: {
    sourceEnd: 'CROW' as const,
    targetEnd: 'BAR' as const,
    strokeDasharray: 'none'
  },
  MANY_TO_MANY: {
    sourceEnd: 'CROW' as const,
    targetEnd: 'CROW' as const,
    strokeDasharray: 'none'
  }
};

// Optimized line styles for better visibility
const LINE_STYLES = {
  strokeWidth: 2.5,
  opacity: 0.85,
  colors: {
    primary: '#2563eb',    // Bright blue
    secondary: '#dc2626',  // Bright red
    tertiary: '#059669',   // Bright green
    highlight: '#1d4ed8',  // Darker blue for highlights
    dimmed: '#9ca3af'      // Gray for dimmed state
  },
  effects: {
    shadow: 'drop-shadow(0 1px 2px rgba(0,0,0,0.1))',
    glow: 'none' // Disabled for performance
  }
};

export const ERDRelationshipConnector: React.FC<ERDRelationshipProps> = ({
  id,
  sourcePosition,
  targetPosition,
  relationshipType = 'ONE_TO_MANY',
  sourceEnd,
  targetEnd,
  label,
  isHighlighted = false,
  isDimmed = false,
  isWeak = false
}) => {
  const config = RELATIONSHIP_TYPE_CONFIG[relationshipType];
  
  // Handle both simple string ends and complex RelationshipEnd objects
  const getEndSymbol = (end: any): 'CROW' | 'BAR' | 'CIRCLE' => {
    if (typeof end === 'string') {
      return end as 'CROW' | 'BAR' | 'CIRCLE';
    }
    if (end && typeof end === 'object' && 'cardinality' in end) {
      return end.cardinality === '1' ? 'BAR' : 'CROW';
    }
    return 'BAR'; // Default fallback
  };
  
  const finalSourceEnd = getEndSymbol(sourceEnd || config?.sourceEnd);
  const finalTargetEnd = getEndSymbol(targetEnd || config?.targetEnd);

  // Calculate line properties with optimized styling
  const strokeColor = isHighlighted ? LINE_STYLES.colors.highlight : 
                     isDimmed ? LINE_STYLES.colors.dimmed : 
                     LINE_STYLES.colors.primary;
  const strokeWidth = isHighlighted ? LINE_STYLES.strokeWidth + 1 : LINE_STYLES.strokeWidth;
  const opacity = isDimmed ? 0.3 : isWeak ? 0.6 : LINE_STYLES.opacity;

  // Calculate cardinality indicators
  const sourceCardinality = finalSourceEnd === 'BAR' ? '1' : 'M';
  const targetCardinality = finalTargetEnd === 'BAR' ? '1' : 'M';

  // Enhanced position validation with fallbacks
  const validatePosition = (pos: { x: number; y: number }, name: string) => {
    if (!pos || typeof pos.x !== 'number' || typeof pos.y !== 'number' || 
        isNaN(pos.x) || isNaN(pos.y)) {
      console.warn(`⚠️ Invalid ${name} position for relationship ${id}:`, pos);
      return false;
    }
    return true;
  };

  // Validate both positions
  const sourceValid = validatePosition(sourcePosition, 'source');
  const targetValid = validatePosition(targetPosition, 'target');

  if (!sourceValid || !targetValid) {
    console.warn(`⚠️ Skipping relationship ${id} due to invalid positions`);
    return null;
  }

  // Calculate positions for cardinality indicators
  const lineLength = Math.sqrt(
    Math.pow(targetPosition.x - sourcePosition.x, 2) + 
    Math.pow(targetPosition.y - sourcePosition.y, 2)
  );
  
  // Prevent division by zero and NaN values
  if (lineLength === 0 || isNaN(lineLength)) {
    console.warn(`⚠️ Invalid line length for relationship ${id}: ${lineLength}`);
    return null; // Don't render the relationship if positions are invalid
  }
  
  const sourceIndicatorDistance = 30;
  const targetIndicatorDistance = 30;
  
  const sourceIndicatorPos = {
    x: sourcePosition.x + (targetPosition.x - sourcePosition.x) * (sourceIndicatorDistance / lineLength),
    y: sourcePosition.y + (targetPosition.y - sourcePosition.y) * (sourceIndicatorDistance / lineLength)
  };
  
  const targetIndicatorPos = {
    x: targetPosition.x - (targetPosition.x - sourcePosition.x) * (targetIndicatorDistance / lineLength),
    y: targetPosition.y - (targetPosition.y - sourcePosition.y) * (targetIndicatorDistance / lineLength)
  };
  
  // Validate calculated positions
  if (isNaN(sourceIndicatorPos.x) || isNaN(sourceIndicatorPos.y) || 
      isNaN(targetIndicatorPos.x) || isNaN(targetIndicatorPos.y)) {
    console.warn(`⚠️ Invalid indicator positions for relationship ${id}:`, {
      sourceIndicatorPos,
      targetIndicatorPos,
      sourcePosition,
      targetPosition,
      lineLength
    });
    return null;
  }

  // Enhanced rendering with optimized styling
  return (
    <g>
      {/* Main relationship line with optimized styling */}
      <line
        x1={sourcePosition.x}
        y1={sourcePosition.y}
        x2={targetPosition.x}
        y2={targetPosition.y}
        stroke={strokeColor}
        strokeWidth={strokeWidth}
        opacity={opacity}
        fill="none"
        markerEnd="url(#arrowhead)"
        style={{
          filter: isHighlighted ? LINE_STYLES.effects.shadow : 'none',
          zIndex: 1000 // Ensure lines are on top
        }}
      />
      
      {/* Source cardinality indicator */}
      <circle
        cx={sourceIndicatorPos.x}
        cy={sourceIndicatorPos.y}
        r={8}
        fill="white"
        stroke={strokeColor}
        strokeWidth={2}
        opacity={opacity}
      />
      <text
        x={sourceIndicatorPos.x}
        y={sourceIndicatorPos.y}
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize="10"
        fontWeight="bold"
        fill={strokeColor}
        opacity={opacity}
      >
        {sourceCardinality}
      </text>
      
      {/* Target cardinality indicator */}
      <circle
        cx={targetIndicatorPos.x}
        cy={targetIndicatorPos.y}
        r={8}
        fill="white"
        stroke={strokeColor}
        strokeWidth={2}
        opacity={opacity}
      />
      <text
        x={targetIndicatorPos.x}
        y={targetIndicatorPos.y}
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize="10"
        fontWeight="bold"
        fill={strokeColor}
        opacity={opacity}
      >
        {targetCardinality}
      </text>
      
      {/* Relationship label */}
      {label && (
        <text
          x={(sourcePosition.x + targetPosition.x) / 2}
          y={(sourcePosition.y + targetPosition.y) / 2 - 10}
          textAnchor="middle"
          dominantBaseline="middle"
          fontSize="10"
          fill="#374151"
          opacity={opacity}
        >
          {label}
        </text>
      )}
      
      {/* Arrowhead marker definition */}
      <defs>
        <marker
          id="arrowhead"
          markerWidth="10"
          markerHeight="7"
          refX="9"
          refY="3.5"
          orient="auto"
        >
          <polygon
            points="0 0, 10 3.5, 0 7"
            fill={strokeColor}
            opacity={opacity}
          />
        </marker>
      </defs>
    </g>
  );
}; 