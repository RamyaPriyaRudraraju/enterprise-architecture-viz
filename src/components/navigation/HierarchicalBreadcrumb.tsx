import React from 'react';
import { ChevronRight } from 'lucide-react';

interface HierarchicalBreadcrumbProps {
  path: string[];
  onNavigate: (index: number) => void;
  className?: string;
}

export const HierarchicalBreadcrumb: React.FC<HierarchicalBreadcrumbProps> = ({ path, onNavigate, className = '' }) => {
  if (!path || path.length === 0) return null;

  return (
    <nav className={`flex items-center space-x-1 text-sm ${className}`} aria-label="Breadcrumb">
      {path.map((crumb, idx) => (
        <span key={idx} className="flex items-center">
          <button
            onClick={() => onNavigate(idx)}
            className={`text-blue-600 hover:underline focus:outline-none ${idx === path.length - 1 ? 'font-semibold text-gray-900' : ''}`}
            aria-current={idx === path.length - 1 ? 'page' : undefined}
          >
            {crumb}
          </button>
          {idx < path.length - 1 && <ChevronRight className="w-4 h-4 mx-1 text-gray-400" />}
        </span>
      ))}
    </nav>
  );
};

export default HierarchicalBreadcrumb; 