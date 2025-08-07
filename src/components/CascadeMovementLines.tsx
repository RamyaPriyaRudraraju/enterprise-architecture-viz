import React from 'react';
import { CascadeMovement } from '../utils/erdLayoutUtils';

interface CascadeMovementLinesProps {
  movements: CascadeMovement[];
  isVisible: boolean;
}

export const CascadeMovementLines: React.FC<CascadeMovementLinesProps> = ({
  movements,
  isVisible
}) => {
  if (!isVisible || movements.length === 0) {
    return null;
  }

  return (
    <svg
      className="absolute inset-0 pointer-events-none z-10"
      style={{ width: '100%', height: '100%' }}
    >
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
            fill="#3b82f6"
            opacity="0.8"
          />
        </marker>
      </defs>
      
      {movements.map((movement, index) => {
        const startX = movement.fromPosition.x + 140; // Center of card
        const startY = movement.fromPosition.y + 60;
        const endX = movement.toPosition.x + 140;
        const endY = movement.toPosition.y + 60;
        
        // Calculate control points for curved line
        const midX = (startX + endX) / 2;
        const midY = (startY + endY) / 2;
        const offset = 20;
        
        return (
          <g key={`movement-${movement.entityId}-${index}`}>
            {/* Curved path */}
            <path
              d={`M ${startX} ${startY} Q ${midX} ${midY - offset} ${endX} ${endY}`}
              stroke="#3b82f6"
              strokeWidth="2"
              fill="none"
              opacity="0.7"
              markerEnd="url(#arrowhead)"
              className="animate-pulse"
            />
            
            {/* Movement label */}
            <text
              x={midX}
              y={midY - offset - 10}
              textAnchor="middle"
              className="text-xs font-medium fill-blue-600"
              style={{ fontSize: '10px' }}
            >
              {movement.entityId}
            </text>
          </g>
        );
      })}
    </svg>
  );
}; 