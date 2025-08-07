import React from 'react';
import { 
  LucideLoader2, 
  LucideDatabase, 
  LucideLayers,
  LucideLink,
  LucideKey,
  LucideBuilding,
  LucideActivity,
  LucideZap
} from 'lucide-react';

interface SkeletonLoaderProps {
  type: 'entity' | 'list' | 'grid' | 'table' | 'chart' | 'form';
  count?: number;
  className?: string;
}

interface SkeletonEntityProps {
  className?: string;
}

const SkeletonEntity: React.FC<SkeletonEntityProps> = ({ className = '' }) => (
  <div className={`skeleton-entity bg-white rounded-lg border p-4 shadow-sm ${className}`}>
    {/* Entity Header */}
    <div className="flex items-center justify-between mb-3">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 bg-gray-200 rounded-full animate-pulse" />
        <div className="space-y-2">
          <div className="h-4 bg-gray-200 rounded w-32 animate-pulse" />
          <div className="h-3 bg-gray-100 rounded w-24 animate-pulse" />
        </div>
      </div>
      <div className="flex items-center gap-2">
        <div className="w-6 h-6 bg-gray-200 rounded animate-pulse" />
        <div className="w-6 h-6 bg-gray-200 rounded animate-pulse" />
      </div>
    </div>

    {/* Entity Content */}
    <div className="space-y-3">
      {/* Attributes */}
      <div className="space-y-2">
        <div className="h-3 bg-gray-200 rounded w-20 animate-pulse" />
        <div className="space-y-1">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex items-center gap-2">
              <div className="w-3 h-3 bg-gray-200 rounded animate-pulse" />
              <div className="h-3 bg-gray-100 rounded w-24 animate-pulse" />
              <div className="h-3 bg-gray-100 rounded w-16 animate-pulse" />
            </div>
          ))}
        </div>
      </div>

      {/* Relationships */}
      <div className="space-y-2">
        <div className="h-3 bg-gray-200 rounded w-24 animate-pulse" />
        <div className="flex gap-2">
          <div className="h-6 bg-gray-100 rounded w-20 animate-pulse" />
          <div className="h-6 bg-gray-100 rounded w-16 animate-pulse" />
          <div className="h-6 bg-gray-100 rounded w-18 animate-pulse" />
        </div>
      </div>
    </div>
  </div>
);

const SkeletonLoader: React.FC<SkeletonLoaderProps> = ({
  type,
  count = 6,
  className = ''
}) => {
  const renderSkeleton = () => {
    switch (type) {
      case 'entity':
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: count }).map((_, index) => (
              <SkeletonEntity key={index} />
            ))}
          </div>
        );

      case 'list':
        return (
          <div className="space-y-3">
            {Array.from({ length: count }).map((_, index) => (
              <div key={index} className="flex items-center gap-4 p-3 bg-white rounded-lg border">
                <div className="w-10 h-10 bg-gray-200 rounded-full animate-pulse" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-3/4 animate-pulse" />
                  <div className="h-3 bg-gray-100 rounded w-1/2 animate-pulse" />
                </div>
                <div className="w-6 h-6 bg-gray-200 rounded animate-pulse" />
              </div>
            ))}
          </div>
        );

      case 'grid':
        return (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {Array.from({ length: count }).map((_, index) => (
              <div key={index} className="bg-white rounded-lg border p-3 text-center">
                <div className="w-12 h-12 bg-gray-200 rounded-full mx-auto mb-2 animate-pulse" />
                <div className="h-3 bg-gray-200 rounded w-full mb-1 animate-pulse" />
                <div className="h-2 bg-gray-100 rounded w-2/3 mx-auto animate-pulse" />
              </div>
            ))}
          </div>
        );

      case 'table':
        return (
          <div className="bg-white rounded-lg border overflow-hidden">
            {/* Table Header */}
            <div className="bg-gray-50 px-4 py-3 border-b">
              <div className="grid grid-cols-4 gap-4">
                {['Name', 'Type', 'Status', 'Actions'].map((header, index) => (
                  <div key={index} className="h-4 bg-gray-200 rounded animate-pulse" />
                ))}
              </div>
            </div>
            
            {/* Table Rows */}
            <div className="divide-y">
              {Array.from({ length: count }).map((_, index) => (
                <div key={index} className="px-4 py-3">
                  <div className="grid grid-cols-4 gap-4">
                    <div className="space-y-2">
                      <div className="h-4 bg-gray-200 rounded w-3/4 animate-pulse" />
                      <div className="h-3 bg-gray-100 rounded w-1/2 animate-pulse" />
                    </div>
                    <div className="h-4 bg-gray-200 rounded w-1/2 animate-pulse" />
                    <div className="h-4 bg-gray-200 rounded w-1/3 animate-pulse" />
                    <div className="flex gap-2">
                      <div className="w-6 h-6 bg-gray-200 rounded animate-pulse" />
                      <div className="w-6 h-6 bg-gray-200 rounded animate-pulse" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      case 'chart':
        return (
          <div className="bg-white rounded-lg border p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="space-y-2">
                <div className="h-6 bg-gray-200 rounded w-32 animate-pulse" />
                <div className="h-4 bg-gray-100 rounded w-48 animate-pulse" />
              </div>
              <div className="flex gap-2">
                <div className="w-8 h-8 bg-gray-200 rounded animate-pulse" />
                <div className="w-8 h-8 bg-gray-200 rounded animate-pulse" />
              </div>
            </div>
            
            {/* Chart Area */}
            <div className="h-64 bg-gray-50 rounded-lg flex items-end justify-center gap-2 p-4">
              {Array.from({ length: 8 }).map((_, index) => (
                <div
                  key={index}
                  className="bg-gray-200 rounded-t animate-pulse"
                  style={{
                    width: '40px',
                    height: `${Math.random() * 60 + 20}%`
                  }}
                />
              ))}
            </div>
            
            {/* Legend */}
            <div className="flex justify-center gap-6 mt-4">
              {Array.from({ length: 4 }).map((_, index) => (
                <div key={index} className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-gray-200 rounded animate-pulse" />
                  <div className="h-3 bg-gray-200 rounded w-16 animate-pulse" />
                </div>
              ))}
            </div>
          </div>
        );

      case 'form':
        return (
          <div className="bg-white rounded-lg border p-6 max-w-md">
            <div className="space-y-6">
              {/* Form Header */}
              <div className="space-y-2">
                <div className="h-6 bg-gray-200 rounded w-32 animate-pulse" />
                <div className="h-4 bg-gray-100 rounded w-48 animate-pulse" />
              </div>
              
              {/* Form Fields */}
              {Array.from({ length: 4 }).map((_, index) => (
                <div key={index} className="space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-24 animate-pulse" />
                  <div className="h-10 bg-gray-100 rounded border animate-pulse" />
                </div>
              ))}
              
              {/* Form Actions */}
              <div className="flex gap-3 pt-4">
                <div className="h-10 bg-gray-200 rounded w-20 animate-pulse" />
                <div className="h-10 bg-gray-100 rounded w-20 animate-pulse" />
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className={`skeleton-loader ${className}`}>
      {renderSkeleton()}
    </div>
  );
};

export default SkeletonLoader; 