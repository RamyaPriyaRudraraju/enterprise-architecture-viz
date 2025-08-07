import React, { useState, useCallback, useMemo } from 'react';
import { Key, Link } from 'lucide-react';
import { Attribute } from '@/types';

export interface VirtualizedAttributeListProps {
  attributes: Attribute[];
  maxHeight?: number;
  itemHeight?: number;
  className?: string;
}

export const VirtualizedAttributeList: React.FC<VirtualizedAttributeListProps> = ({
  attributes = [],
  maxHeight = 256, // 8 attributes * 32px
  itemHeight = 32,
  className = ''
}) => {
  const [scrollTop, setScrollTop] = useState(0);

  // Ensure attributes is an array
  const safeAttributes = attributes || [];

  // Calculate visible range
  const visibleCount = Math.ceil(maxHeight / itemHeight);
  const startIndex = Math.floor(scrollTop / itemHeight);
  const endIndex = Math.min(startIndex + visibleCount, safeAttributes.length);
  const visibleAttributes = safeAttributes.slice(startIndex, endIndex);

  // Calculate total height and offset
  const totalHeight = safeAttributes.length * itemHeight;
  const offsetY = startIndex * itemHeight;

  // Get attribute type indicator
  const getAttributeTypeIndicator = useCallback((attribute: Attribute) => {
    if (attribute.isPrimaryKey) {
      return { icon: Key, color: '#f59e0b', label: 'PK' };
    }
    if (attribute.isForeignKey) {
      return { icon: Link, color: '#8b5cf6', label: 'FK' };
    }
    return { icon: null, color: '#6b7280', label: '' };
  }, []);

  // Get data type color
  const getDataTypeColor = useCallback((dataType: string) => {
    if (dataType.includes('INT')) return '#3b82f6';
    if (dataType.includes('VARCHAR')) return '#059669';
    if (dataType.includes('DATETIME')) return '#dc2626';
    if (dataType.includes('DECIMAL')) return '#8b5cf6';
    if (dataType.includes('BOOLEAN')) return '#ea580c';
    return '#6b7280';
  }, []);

  // Handle scroll
  const handleScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
    setScrollTop(e.currentTarget.scrollTop);
  }, []);

  return (
    <div 
      className={`overflow-y-auto ${className}`}
      style={{ height: maxHeight }}
      onScroll={handleScroll}
    >
      <div style={{ height: totalHeight, position: 'relative' }}>
        <div style={{ transform: `translateY(${offsetY}px)` }}>
          {visibleAttributes.map((attribute, index) => {
            const typeIndicator = getAttributeTypeIndicator(attribute);
            const dataTypeColor = getDataTypeColor(attribute.dataType || 'VARCHAR');
            const actualIndex = startIndex + index;
            
            return (
              <div
                key={`${attribute.name}-${actualIndex}`}
                className="flex items-center justify-between py-1 px-2 rounded hover:bg-gray-50 transition-colors"
                style={{ height: itemHeight }}
              >
                <div className="flex items-center space-x-2 flex-1 min-w-0">
                  {/* Type indicator */}
                  {typeIndicator.icon && (
                    <typeIndicator.icon 
                      className="w-3 h-3 flex-shrink-0" 
                      style={{ color: typeIndicator.color }}
                    />
                  )}
                  
                  {/* Attribute name */}
                  <span 
                    className={`text-sm truncate ${
                      attribute.isPrimaryKey ? 'font-bold' : 
                      attribute.isForeignKey ? 'italic' : 'font-normal'
                    }`}
                    style={{ color: typeIndicator.color }}
                  >
                    {attribute.displayName || attribute.name}
                  </span>
                </div>
                
                {/* Data type */}
                <span 
                  className="text-xs ml-2 flex-shrink-0"
                  style={{ color: dataTypeColor }}
                >
                  [{attribute.dataType || 'VARCHAR'}]
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}; 