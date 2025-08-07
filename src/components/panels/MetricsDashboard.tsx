import React from 'react';
import { BarChart3, Users, Link, Zap, CheckCircle } from 'lucide-react';

interface MetricsDashboardProps {
  metrics: {
    totalNodes: number;
    totalRelationships: number;
    visibleNodes: number;
    virtualizedNodes: number;
    collisions: number;
    edgeCrossings: number;
    layoutQuality: number;
    processingTime: number;
    performanceScore: number;
  };
  className?: string;
}

export const MetricsDashboard: React.FC<MetricsDashboardProps> = ({ metrics, className = '' }) => {
  return (
    <div className={`grid grid-cols-2 md:grid-cols-4 gap-4 ${className}`}>
      <div className="bg-white rounded-lg border border-gray-200 p-6 flex flex-col items-center">
        <Users className="w-6 h-6 text-blue-500 mb-2" />
        <div className="text-2xl font-bold text-blue-900">{metrics.totalNodes}</div>
        <div className="text-xs text-blue-600">Total Nodes</div>
      </div>
      <div className="bg-white rounded-lg border border-gray-200 p-6 flex flex-col items-center">
        <Link className="w-6 h-6 text-green-500 mb-2" />
        <div className="text-2xl font-bold text-green-900">{metrics.totalRelationships}</div>
        <div className="text-xs text-green-600">Relationships</div>
      </div>
      <div className="bg-white rounded-lg border border-gray-200 p-6 flex flex-col items-center">
        <Zap className="w-6 h-6 text-yellow-500 mb-2" />
        <div className="text-2xl font-bold text-yellow-900">{metrics.performanceScore}%</div>
        <div className="text-xs text-yellow-600">Performance</div>
      </div>
      <div className="bg-white rounded-lg border border-gray-200 p-6 flex flex-col items-center">
        <CheckCircle className="w-6 h-6 text-purple-500 mb-2" />
        <div className="text-2xl font-bold text-purple-900">{metrics.layoutQuality}%</div>
        <div className="text-xs text-purple-600">Layout Quality</div>
      </div>
      {/* Additional metrics */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 flex flex-col items-center">
        <BarChart3 className="w-6 h-6 text-gray-500 mb-2" />
        <div className="text-lg font-bold text-gray-900">{metrics.visibleNodes}</div>
        <div className="text-xs text-gray-500">Visible Nodes</div>
      </div>
      <div className="bg-white rounded-lg border border-gray-200 p-6 flex flex-col items-center">
        <BarChart3 className="w-6 h-6 text-gray-400 mb-2" />
        <div className="text-lg font-bold text-gray-700">{metrics.virtualizedNodes}</div>
        <div className="text-xs text-gray-400">Virtualized</div>
      </div>
      <div className="bg-white rounded-lg border border-gray-200 p-6 flex flex-col items-center">
        <BarChart3 className="w-6 h-6 text-red-500 mb-2" />
        <div className="text-lg font-bold text-red-700">{metrics.collisions}</div>
        <div className="text-xs text-red-500">Collisions</div>
      </div>
      <div className="bg-white rounded-lg border border-gray-200 p-6 flex flex-col items-center">
        <BarChart3 className="w-6 h-6 text-orange-500 mb-2" />
        <div className="text-lg font-bold text-orange-700">{metrics.edgeCrossings}</div>
        <div className="text-xs text-orange-500">Edge Crossings</div>
      </div>
      <div className="bg-white rounded-lg border border-gray-200 p-6 flex flex-col items-center">
        <BarChart3 className="w-6 h-6 text-gray-700 mb-2" />
        <div className="text-lg font-bold text-gray-900">{metrics.processingTime}ms</div>
        <div className="text-xs text-gray-700">Processing Time</div>
      </div>
    </div>
  );
};

export default MetricsDashboard; 