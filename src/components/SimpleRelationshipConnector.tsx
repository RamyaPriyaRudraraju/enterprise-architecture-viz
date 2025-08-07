import React from 'react';
import { Relationship } from '@/types';

export interface SimpleRelationshipConnectorProps {
  source: { x: number; y: number };
  target: { x: number; y: number };
  relationship: Relationship;
  isHighlighted?: boolean;
  isDimmed?: boolean;
  className?: string;
}

export const SimpleRelationshipConnector: React.FC<SimpleRelationshipConnectorProps> = ({
  source,
  target,
  relationship,
  isHighlighted = false,
  isDimmed = false,
  className = ''
}) => {
  // Calculate line properties based on relationship type and focus state
  const getLineProperties = () => {
    // Focus state styling - enhanced like HTML
    let strokeColor: string;
    let strokeWidth: number;
    let opacity: number;
    
    if (isHighlighted) {
      strokeColor = '#e74c3c'; // Red for highlighted
      strokeWidth = 3;
      opacity = 1;
    } else if (isDimmed) {
      strokeColor = '#9ca3af'; // Gray for dimmed
      strokeWidth = 1;
      opacity = 0.1;
    } else {
      // Normal state based on relationship type
      switch (relationship.type) {
        case 'one-to-one':
          strokeColor = '#3b82f6';
          break;
        case 'one-to-many':
        case 'many-to-one':
          strokeColor = '#8b5cf6';
          break;
        default:
          strokeColor = relationship.color || '#6b7280';
      }
      strokeWidth = relationship.lineThickness || 2;
      opacity = 1;
    }
    
    return {
      stroke: strokeColor,
      strokeWidth: strokeWidth,
      strokeDasharray: 'none',
      opacity: opacity
    };
  };

  const lineProps = getLineProperties();

  // Calculate arrow properties
  const getArrowProperties = () => {
    const dx = target.x - source.x;
    const dy = target.y - source.y;
    const angle = Math.atan2(dy, dx);
    
    // Arrow head size
    const arrowLength = 10;
    const arrowAngle = Math.PI / 6; // 30 degrees
    
    const arrowX = target.x - arrowLength * Math.cos(angle);
    const arrowY = target.y - arrowLength * Math.sin(angle);
    
    const arrow1X = arrowX - arrowLength * Math.cos(angle - arrowAngle);
    const arrow1Y = arrowY - arrowLength * Math.sin(angle - arrowAngle);
    
    const arrow2X = arrowX - arrowLength * Math.cos(angle + arrowAngle);
    const arrow2Y = arrowY - arrowLength * Math.sin(angle + arrowAngle);
    
    return {
      arrowX,
      arrowY,
      arrow1X,
      arrow1Y,
      arrow2X,
      arrow2Y
    };
  };

  const arrowProps = getArrowProperties();

  return (
    <g className={className}>
      {/* Main line */}
      <line
        x1={source.x}
        y1={source.y}
        x2={target.x}
        y2={target.y}
        {...lineProps}
        fill="none"
        opacity={lineProps.opacity}
      />
      
      {/* Arrow head */}
      <polygon
        points={`${arrowProps.arrowX},${arrowProps.arrowY} ${arrowProps.arrow1X},${arrowProps.arrow1Y} ${arrowProps.arrow2X},${arrowProps.arrow2Y}`}
        fill={lineProps.stroke}
      />
      
      {/* Relationship label */}
      <text
        x={(source.x + target.x) / 2}
        y={(source.y + target.y) / 2 - 10}
        fontSize="10"
        fill={lineProps.stroke}
        textAnchor="middle"
        dominantBaseline="middle"
        className="pointer-events-none"
      >
        {relationship.description || relationship.type}
      </text>
    </g>
  );
}; 