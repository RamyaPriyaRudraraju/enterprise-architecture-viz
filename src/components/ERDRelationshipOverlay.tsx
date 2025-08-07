import React, { useRef, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ERDRelationshipLine } from './ERDRelationshipLine';

interface Relationship {
  id: string;
  sourceEntityId: string;
  targetEntityId: string;
  sourceField: string;
  targetField: string;
  cardinality: 'one-to-one' | 'one-to-many' | 'many-to-one' | 'many-to-many';
}

interface EntityPosition {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

interface ERDRelationshipOverlayProps {
  relationships: Relationship[];
  entityPositions: Map<string, EntityPosition>;
  selectedEntityId?: string;
  onRelationshipClick?: (relationshipId: string) => void;
  onRelationshipDoubleClick?: (relationshipId: string) => void;
}

export const ERDRelationshipOverlay: React.FC<ERDRelationshipOverlayProps> = ({
  relationships,
  entityPositions,
  selectedEntityId,
  onRelationshipClick,
  onRelationshipDoubleClick
}) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const [svgDimensions, setSvgDimensions] = useState({ width: 0, height: 0 });

  // Update SVG dimensions when container changes
  useEffect(() => {
    const updateDimensions = () => {
      if (svgRef.current) {
        const rect = svgRef.current.getBoundingClientRect();
        setSvgDimensions({ width: rect.width, height: rect.height });
      }
    };

    updateDimensions();
    window.addEventListener('resize', updateDimensions);
    return () => window.removeEventListener('resize', updateDimensions);
  }, []);

  // Calculate connection points for relationships
  const getConnectionPoints = (relationship: Relationship) => {
    const sourceEntity = entityPositions.get(relationship.sourceEntityId);
    const targetEntity = entityPositions.get(relationship.targetEntityId);

    if (!sourceEntity || !targetEntity) {
      return null;
    }

    // Calculate source connection point (right side of source entity)
    const sourceX = sourceEntity.x + sourceEntity.width;
    const sourceY = sourceEntity.y + sourceEntity.height / 2;

    // Calculate target connection point (left side of target entity)
    const targetX = targetEntity.x;
    const targetY = targetEntity.y + targetEntity.height / 2;

    return { sourceX, sourceY, targetX, targetY };
  };

  // Determine if a relationship should be highlighted
  const isRelationshipHighlighted = (relationship: Relationship) => {
    if (!selectedEntityId) return false;
    return relationship.sourceEntityId === selectedEntityId || 
           relationship.targetEntityId === selectedEntityId;
  };

  // Smart routing to avoid line overlaps
  const getSmartRouting = (sourceX: number, sourceY: number, targetX: number, targetY: number) => {
    const midX = (sourceX + targetX) / 2;
    const offset = 20; // Offset for smart routing

    // If entities are close horizontally, add vertical offset
    if (Math.abs(sourceX - targetX) < 100) {
      const midY = (sourceY + targetY) / 2;
      return {
        sourceX,
        sourceY,
        midX1: midX,
        midY1: sourceY,
        midX2: midX,
        midY2: midY + offset,
        targetX,
        targetY
      };
    }

    // Standard routing
    return {
      sourceX,
      sourceY,
      midX1: midX,
      midY1: sourceY,
      midX2: midX,
      midY2: targetY,
      targetX,
      targetY
    };
  };

  // Generate smart line path
  const getSmartLinePath = (routing: ReturnType<typeof getSmartRouting>) => {
    return `M ${routing.sourceX} ${routing.sourceY} 
            L ${routing.midX1} ${routing.midY1} 
            L ${routing.midX2} ${routing.midY2} 
            L ${routing.targetX} ${routing.targetY}`;
  };

  return (
    <svg
      ref={svgRef}
      className="absolute inset-0 pointer-events-none"
      style={{ zIndex: 10 }}
    >
      <defs>
        {/* Arrow marker for relationship direction */}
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
            fill="#94a3b8"
          />
        </marker>
      </defs>

      <AnimatePresence>
        {relationships.map((relationship) => {
          const connectionPoints = getConnectionPoints(relationship);
          if (!connectionPoints) return null;

          const { sourceX, sourceY, targetX, targetY } = connectionPoints;
          const routing = getSmartRouting(sourceX, sourceY, targetX, targetY);
          const isHighlighted = isRelationshipHighlighted(relationship);

          return (
            <motion.g
              key={relationship.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              style={{ pointerEvents: 'auto' }}
            >
              {/* Main relationship line */}
              <motion.path
                d={getSmartLinePath(routing)}
                stroke={isHighlighted ? '#3b82f6' : '#94a3b8'}
                strokeWidth={isHighlighted ? 3 : 2}
                fill="none"
                strokeLinecap="round"
                markerEnd="url(#arrowhead)"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.5, delay: 0.1 }}
                style={{ cursor: onRelationshipClick ? 'pointer' : 'default' }}
                onClick={() => onRelationshipClick?.(relationship.id)}
                onDoubleClick={() => onRelationshipDoubleClick?.(relationship.id)}
              />

              {/* Cardinality indicators */}
              <motion.text
                x={sourceX + 15}
                y={sourceY - 5}
                fontSize="12"
                fontWeight="bold"
                fill={isHighlighted ? '#3b82f6' : '#64748b'}
                textAnchor="middle"
                dominantBaseline="middle"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3, delay: 0.3 }}
              >
                {relationship.cardinality.includes('many') ? '*' : '1'}
              </motion.text>

              <motion.text
                x={targetX - 15}
                y={targetY - 5}
                fontSize="12"
                fontWeight="bold"
                fill={isHighlighted ? '#3b82f6' : '#64748b'}
                textAnchor="middle"
                dominantBaseline="middle"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3, delay: 0.3 }}
              >
                {relationship.cardinality.includes('one') ? '1' : '*'}
              </motion.text>

              {/* Hover effect overlay */}
              {onRelationshipClick && (
                <motion.path
                  d={getSmartLinePath(routing)}
                  stroke="transparent"
                  strokeWidth="8"
                  fill="none"
                  style={{ cursor: 'pointer' }}
                  onClick={() => onRelationshipClick(relationship.id)}
                  whileHover={{ stroke: '#3b82f6', strokeWidth: 8, opacity: 0.3 }}
                />
              )}
            </motion.g>
          );
        })}
      </AnimatePresence>
    </svg>
  );
};

export default ERDRelationshipOverlay; 