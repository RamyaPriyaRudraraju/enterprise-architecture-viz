import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ChevronDown, 
  ChevronRight, 
  Database
} from 'lucide-react';
import { EntityNode, ENTITY_COLORS } from '@/types';
import { VirtualizedAttributeList } from './VirtualizedAttributeList';

export interface ERDEntityEnhancedProps {
  entity: EntityNode;
  isSelected: boolean;
  isFocused?: boolean;
  isRelated?: boolean;
  isUnrelated?: boolean;
  isExpanded?: boolean; // Add this prop to use parent's expansion state
  isHighlighted?: boolean; // Add highlighting prop
  isBlurred?: boolean; // Add blurring prop
  onSelect: (entityId: string) => void;
  onDoubleClick?: (entityId: string) => void;
  onHeaderClick?: (entityId: string) => void;
  onAttributeClick?: (entityId: string) => void;
  onExpand?: (entityId: string) => void;
  onCardBodyClick?: (entityId: string) => void; // Add card body click handler
  className?: string;
  // Visual feedback for drag and drop
  isDropTarget?: boolean;
  isDragging?: boolean;
  // Selection states for manual move
  isSourceSelected?: boolean;
  isTargetSelected?: boolean;
}

export const ERDEntityEnhanced: React.FC<ERDEntityEnhancedProps> = ({
  entity,
  isSelected,
  isFocused = false,
  isRelated = false,
  isUnrelated = false,
  isExpanded = false, // Use parent's expansion state
  isHighlighted = false, // Add highlighting prop
  isBlurred = false, // Add blurring prop
  onSelect,
  onDoubleClick,
  onHeaderClick,
  onAttributeClick,
  onExpand,
  onCardBodyClick,
  className = '',
  // Visual feedback for drag and drop
  isDropTarget = false,
  isDragging = false,
  // Selection states for manual move
  isSourceSelected = false,
  isTargetSelected = false
}) => {
  // Remove local isExpanded state - use prop from parent
  const [isHovered, setIsHovered] = useState(false);
  const [headerClickFeedback, setHeaderClickFeedback] = useState(false); // Visual feedback

  // Constants for layout
  const CARD_WIDTH = 280;
  const HEADER_HEIGHT = 50;
  const ATTRIBUTE_SECTION_HEIGHT = 256; // 8 attributes * 32px
  const CARD_HEIGHT = HEADER_HEIGHT + (isExpanded ? ATTRIBUTE_SECTION_HEIGHT : 0);

  // Get entity color based on level
  const getEntityColor = (level: string) => {
    console.log(`🔍 getEntityColor called with level: "${level}"`);
    
    switch (level.toLowerCase()) {
      case 'strategic':
        console.log(`  ✅ Strategic -> Blue`);
        return ENTITY_COLORS.strategic;
      case 'tactical':
        console.log(`  ✅ Tactical -> Purple`);
        return ENTITY_COLORS.tactical;
      case 'operational':
        console.log(`  ✅ Operational -> Green`);
        return ENTITY_COLORS.operational;
      case 'support':
        console.log(`  ✅ Support -> Orange (crossCutting)`);
        return ENTITY_COLORS.crossCutting;
      case 'cross-cutting':
        console.log(`  ✅ Cross-cutting -> Orange`);
        return ENTITY_COLORS.crossCutting;
      case 'cross_cutting':
        console.log(`  ✅ Cross_cutting -> Orange`);
        return ENTITY_COLORS.crossCutting;
      case 'crosscutting':
        console.log(`  ✅ Crosscutting -> Orange`);
        return ENTITY_COLORS.crossCutting;
      default:
        console.log(`  ⚠️ Default case -> Green (operational), level was: "${level}"`);
        return ENTITY_COLORS.operational;
    }
  };

  // Handle entity selection (single click - focus)
  const handleSelect = useCallback(() => {
    onSelect(entity.id);
  }, [entity.id, onSelect]);

  // Handle card body click for highlighting (only when expanded)
  const handleBodyClick = useCallback(() => {
    if (isExpanded) {
      onCardBodyClick?.(entity.id);
    }
  }, [entity.id, isExpanded, onCardBodyClick]);

  // Handle entity double click - removed functionality
  const handleDoubleClick = useCallback(() => {
    // Double-click functionality removed
    // No action needed
  }, []);

  // Handle header click (toggle expand/collapse) with visual feedback
  const handleHeaderClick = useCallback((e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent triggering card click
    
    // Add visual feedback
    setHeaderClickFeedback(true);
    setTimeout(() => setHeaderClickFeedback(false), 200);
    
    onHeaderClick?.(entity.id);
  }, [entity.id, entity.name, onHeaderClick]);

  // Handle attribute click (enable focus - same as body click)
  const handleAttributeClick = useCallback((e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent triggering card click
    onAttributeClick?.(entity.id); // This will enable focus
  }, [entity.id, onAttributeClick]);

  const entityColor = getEntityColor(entity.level);
  const attributeCount = entity.attributes?.length || 0;

  // Debug logging
  console.log(`🔍 Entity "${entity.name}":`, {
    id: entity.id,
    name: entity.name,
    level: entity.level,
    layer: entity.layer,
    domain: entity.domain,
    entityColor: entityColor
  });

  // Enhanced visual feedback for drag and drop and selection
  const getCardStyles = () => {
    // Focus state styling - enhanced like HTML
    const baseBorderColor = isFocused ? '#e74c3c' : isRelated ? '#60a5fa' : isSelected ? '#3b82f6' : entityColor;
    const baseBorderWidth = isFocused ? 4 : isRelated ? 3 : isSelected ? 3 : 2;

    // Highlighted state (glow effect)
    if (isHighlighted) {
      return {
        borderColor: '#3b82f6', // Blue border for highlighted
        borderWidth: '3px',
        boxShadow: '0 0 0 4px rgba(59, 130, 246, 0.3), 0 8px 25px rgba(59, 130, 246, 0.4)',
        transform: 'scale(1.02)',
        backgroundColor: '#eff6ff', // Light blue background
        opacity: 1.0
      };
    }

    // Blurred state (reduced opacity)
    if (isBlurred) {
      return {
        borderColor: baseBorderColor,
        borderWidth: `${baseBorderWidth}px`,
        backgroundColor: isHovered ? '#f8fafc' : 'white',
        opacity: 0.4
      };
    }

    // Source selection visual feedback (Blue border)
    if (isSourceSelected) {
      return {
        borderColor: '#3b82f6', // Blue border for source
        borderWidth: '4px',
        boxShadow: '0 0 0 3px rgba(59, 130, 246, 0.3), 0 8px 25px rgba(59, 130, 246, 0.4)',
        transform: 'scale(1.05)',
        backgroundColor: '#eff6ff' // Light blue background
      };
    }

    // Target selection visual feedback (Green border)
    if (isTargetSelected) {
      return {
        borderColor: '#10b981', // Green border for target
        borderWidth: '4px',
        boxShadow: '0 0 0 3px rgba(16, 185, 129, 0.3), 0 8px 25px rgba(16, 185, 129, 0.4)',
        transform: 'scale(1.05)',
        backgroundColor: '#f0fdf4' // Light green background
      };
    }

    // Drop target visual feedback
    if (isDropTarget) {
      return {
        borderColor: '#10b981', // Green border for drop target
        borderWidth: '4px',
        boxShadow: '0 0 0 3px rgba(16, 185, 129, 0.3), 0 8px 25px rgba(16, 185, 129, 0.4)',
        transform: 'scale(1.05)',
        backgroundColor: '#f0fdf4' // Light green background
      };
    }

    // Dragging visual feedback
    if (isDragging) {
      return {
        borderColor: baseBorderColor,
        borderWidth: `${baseBorderWidth}px`,
        opacity: 0.6,
        transform: 'scale(0.95)',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.2)'
      };
    }

    // Normal state
    return {
      borderColor: baseBorderColor,
      borderWidth: `${baseBorderWidth}px`,
      backgroundColor: isHovered ? '#f8fafc' : 'white',
      opacity: 1.0
    };
  };

  return (
    <motion.div
      className={`absolute bg-white rounded-lg shadow-lg border-2 transition-all duration-200 ${className}`}
      style={{
        width: CARD_WIDTH,
        height: CARD_HEIGHT,
        left: entity.position?.x || 0,
        top: entity.position?.y || 0,
        ...getCardStyles(),
        zIndex: entity.name === 'HR Strategy' ? 9999 : 'auto',
        pointerEvents: 'auto'
      }}
      data-entity-id={entity.id}
      data-entity-name={entity.name}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
    >
      {/* Header */}
      <div
        className="flex items-center justify-between px-4 py-3 rounded-t-lg cursor-pointer"
        style={{ 
          backgroundColor: isDropTarget ? '#10b981' : headerClickFeedback ? '#ff6b6b' : entityColor, // Visual feedback
          transition: 'background-color 0.2s ease',
          position: 'relative', // Ensure proper positioning
          zIndex: entity.name === 'HR Strategy' ? 10000 : 10,
          pointerEvents: 'auto'
        }}
        onClick={(e) => {
          handleHeaderClick(e);
        }}
        onMouseDown={(e) => {
          e.stopPropagation(); // Prevent card click
        }}
        onPointerDown={(e) => {
          e.stopPropagation(); // Prevent card click
        }}
      >
        <div className="flex items-center space-x-2">
          <Database className="w-4 h-4 text-white" />
          <div className="flex flex-col">
            <span className="text-white font-semibold text-sm">
              {entity.name}
            </span>
            <span className="text-white/80 text-xs">
              {attributeCount} attribute{attributeCount !== 1 ? 's' : ''}
            </span>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <span className="text-white/80 text-xs">
            {entity.level}
          </span>
          <motion.div
            animate={{ rotate: isExpanded ? 90 : 0 }}
            transition={{ duration: 0.2 }}
          >
            {isExpanded ? (
              <ChevronDown className="w-4 h-4 text-white" />
            ) : (
              <ChevronRight className="w-4 h-4 text-white" />
            )}
          </motion.div>
        </div>
        
        {/* Drop target indicator */}
        {isDropTarget && (
          <div className="absolute top-0 left-0 right-0 bottom-0 flex items-center justify-center bg-green-500 bg-opacity-20 rounded-t-lg">
            <div className="text-white text-xs font-medium flex items-center space-x-1">
              <span className="w-2 h-2 bg-white rounded-full animate-pulse"></span>
              <span>Drop here</span>
            </div>
          </div>
        )}
      </div>

      {/* Attributes Section */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: ATTRIBUTE_SECTION_HEIGHT, opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div 
              onClick={handleBodyClick}
              style={{ cursor: 'pointer' }}
            >
              <VirtualizedAttributeList
                attributes={entity.attributes || []}
                maxHeight={ATTRIBUTE_SECTION_HEIGHT}
                itemHeight={32}
                className="p-3"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Selection indicator */}
      {isSelected && (
        <div className="absolute -top-1 -right-1 w-3 h-3 bg-blue-500 rounded-full border-2 border-white" />
      )}
    </motion.div>
  );
}; 