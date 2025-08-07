import React from 'react';
import { EntityNode } from '@/types';
import { convertRelationshipsToDatabaseFormat } from '@/utils/databaseRelationshipConverter';

interface CurvedRelationshipLinesProps {
  entities: EntityNode[];
  className?: string;
}

interface EntityPosition {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

export const CurvedRelationshipLines: React.FC<CurvedRelationshipLinesProps> = ({
  entities,
  className = ''
}) => {
  // Convert relationships to database format
  const databaseRelationships = convertRelationshipsToDatabaseFormat(entities);

  // If no relationships, don't render anything
  if (!databaseRelationships || databaseRelationships.length === 0) {
    return null;
  }

  // Calculate entity positions (simplified grid layout)
  const entityPositions: EntityPosition[] = entities.map((entity, index) => {
    const row = Math.floor(index / 3); // 3 entities per row
    const col = index % 3;
    const x = col * 300 + 150; // 300px spacing between entities
    const y = row * 200 + 100; // 200px spacing between rows
    return {
      id: entity.id,
      x,
      y,
      width: 250, // Approximate entity card width
      height: 150  // Approximate entity card height
    };
  });

  // Generate curved SVG paths for relationships
  const generateCurvedPath = (source: EntityPosition, target: EntityPosition): string => {
    const startX = source.x + source.width / 2;
    const startY = source.y + source.height / 2;
    const endX = target.x + target.width / 2;
    const endY = target.y + target.height / 2;

    // Calculate control points for smooth curve
    const midX = (startX + endX) / 2;
    const midY = (startY + endY) / 2;
    const offset = Math.abs(endX - startX) * 0.3; // Curve offset

    const control1X = startX + (midX - startX) * 0.5 + offset;
    const control1Y = startY;
    const control2X = endX - (endX - midX) * 0.5 - offset;
    const control2Y = endY;

    return `M ${startX} ${startY} C ${control1X} ${control1Y} ${control2X} ${control2Y} ${endX} ${endY}`;
  };

  return (
    <svg
      className={`absolute inset-0 pointer-events-none ${className}`}
      style={{ zIndex: 10 }}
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
            fill="#6b7280"
          />
        </marker>
      </defs>

      {databaseRelationships.map((relationship) => {
        const sourceEntity = entityPositions.find(pos => pos.id === relationship.sourceId);
        const targetEntity = entityPositions.find(pos => pos.id === relationship.targetId);

        if (!sourceEntity || !targetEntity) {
          return null;
        }

        const pathData = generateCurvedPath(sourceEntity, targetEntity);

        return (
          <g key={relationship.id}>
            <path
              d={pathData}
              stroke="#6b7280"
              strokeWidth="2"
              fill="none"
              markerEnd="url(#arrowhead)"
              opacity="0.7"
            />
          </g>
        );
      })}
    </svg>
  );
}; 