import React, { useState } from 'react';
import { AlertTriangle, ArrowRight, Target, Zap, Shield, Activity } from 'lucide-react';
import { DependencyAnalysis } from '@/services/analyticsService';

interface DependencyAnalysisViewProps {
  dependencyAnalysis: DependencyAnalysis;
  className?: string;
}

export const DependencyAnalysisView: React.FC<DependencyAnalysisViewProps> = ({ 
  dependencyAnalysis, 
  className = '' 
}) => {
  const [selectedTab, setSelectedTab] = useState<'critical' | 'bottlenecks' | 'failures' | 'impact'>('critical');

  const tabs = [
    { id: 'critical', label: 'Critical Paths', icon: Target, count: dependencyAnalysis.criticalPaths.length },
    { id: 'bottlenecks', label: 'Bottlenecks', icon: Zap, count: dependencyAnalysis.bottlenecks.length },
    { id: 'failures', label: 'Single Points of Failure', icon: AlertTriangle, count: dependencyAnalysis.singlePointsOfFailure.length },
    { id: 'impact', label: 'Impact Matrix', icon: Activity, count: Object.keys(dependencyAnalysis.impactMatrix).length },
  ];

  const renderCriticalPaths = () => (
    <div className="space-y-4">
      <div className="text-sm text-gray-600 dark:text-gray-400 mb-4">
        Critical paths represent the most important dependencies in your architecture that require special attention.
      </div>
      {dependencyAnalysis.criticalPaths.length > 0 ? (
        <div className="space-y-3">
          {dependencyAnalysis.criticalPaths.map((path, index) => (
            <div key={index} className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
              <div className="flex items-center space-x-2 mb-2">
                <Target className="w-4 h-4 text-yellow-600" />
                <span className="font-medium text-yellow-800 dark:text-yellow-200">Critical Path {index + 1}</span>
              </div>
              <div className="text-sm text-yellow-700 dark:text-yellow-300">
                Entity ID: {path}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-8 text-gray-500 dark:text-gray-400">
          <Target className="w-12 h-12 mx-auto mb-4 text-gray-400" />
          <p>No critical paths identified</p>
        </div>
      )}
    </div>
  );

  const renderBottlenecks = () => (
    <div className="space-y-4">
      <div className="text-sm text-gray-600 dark:text-gray-400 mb-4">
        Bottlenecks are entities that have too many dependencies and may cause performance issues.
      </div>
      {dependencyAnalysis.bottlenecks.length > 0 ? (
        <div className="space-y-3">
          {dependencyAnalysis.bottlenecks.map((bottleneck, index) => (
            <div key={index} className="bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-lg p-4">
              <div className="flex items-center space-x-2 mb-2">
                <Zap className="w-4 h-4 text-orange-600" />
                <span className="font-medium text-orange-800 dark:text-orange-200">Bottleneck {index + 1}</span>
              </div>
              <div className="text-sm text-orange-700 dark:text-orange-300">
                Entity ID: {bottleneck}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-8 text-gray-500 dark:text-gray-400">
          <Zap className="w-12 h-12 mx-auto mb-4 text-gray-400" />
          <p>No bottlenecks identified</p>
        </div>
      )}
    </div>
  );

  const renderSinglePointsOfFailure = () => (
    <div className="space-y-4">
      <div className="text-sm text-gray-600 dark:text-gray-400 mb-4">
        Single points of failure are critical entities with no redundancy that could cause system-wide issues.
      </div>
      {dependencyAnalysis.singlePointsOfFailure.length > 0 ? (
        <div className="space-y-3">
          {dependencyAnalysis.singlePointsOfFailure.map((failure, index) => (
            <div key={index} className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
              <div className="flex items-center space-x-2 mb-2">
                <AlertTriangle className="w-4 h-4 text-red-600" />
                <span className="font-medium text-red-800 dark:text-red-200">Single Point of Failure {index + 1}</span>
              </div>
              <div className="text-sm text-red-700 dark:text-red-300">
                Entity ID: {failure}
              </div>
              <div className="mt-2 text-xs text-red-600 dark:text-red-400">
                Recommendation: Implement redundancy or backup systems
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-8 text-gray-500 dark:text-gray-400">
          <Shield className="w-12 h-12 mx-auto mb-4 text-gray-400" />
          <p>No single points of failure identified</p>
        </div>
      )}
    </div>
  );

  const renderImpactMatrix = () => (
    <div className="space-y-4">
      <div className="text-sm text-gray-600 dark:text-gray-400 mb-4">
        Impact matrix shows how changes to one entity affect others in the system.
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
          <thead className="bg-gray-50 dark:bg-gray-800">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Entity
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Dependency Depth
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Impact Score
              </th>
            </tr>
          </thead>
          <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-700">
            {Object.entries(dependencyAnalysis.dependencyDepth).slice(0, 10).map(([entityId, depth]) => (
              <tr key={entityId}>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                  {entityId}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                  {depth}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                  {Math.round((depth / Math.max(...Object.values(dependencyAnalysis.dependencyDepth))) * 100)}%
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  return (
    <div className={`bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 ${className}`}>
      {/* Header */}
      <div className="p-6 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Dependency Analysis</h2>
            <p className="text-gray-600 dark:text-gray-400">Analyze dependencies, bottlenecks, and impact relationships</p>
          </div>
          <div className="flex items-center space-x-2 text-sm text-gray-500 dark:text-gray-400">
            <Activity className="w-4 h-4" />
            <span>{Object.keys(dependencyAnalysis.impactMatrix).length} entities analyzed</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 dark:border-gray-700">
        <nav className="flex space-x-8 px-6">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setSelectedTab(tab.id as any)}
                className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm ${
                  selectedTab === tab.id
                    ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                    : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
                <span className="bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white py-0.5 px-2 rounded-full text-xs">
                  {tab.count}
                </span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Content */}
      <div className="p-6">
        {selectedTab === 'critical' && renderCriticalPaths()}
        {selectedTab === 'bottlenecks' && renderBottlenecks()}
        {selectedTab === 'failures' && renderSinglePointsOfFailure()}
        {selectedTab === 'impact' && renderImpactMatrix()}
      </div>

      {/* Summary */}
      <div className="p-6 bg-gray-50 dark:bg-gray-700 rounded-b-lg">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">Analysis Summary</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">{dependencyAnalysis.criticalPaths.length}</div>
            <div className="text-gray-600 dark:text-gray-400">Critical Paths</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-orange-600">{dependencyAnalysis.bottlenecks.length}</div>
            <div className="text-gray-600 dark:text-gray-400">Bottlenecks</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-red-600">{dependencyAnalysis.singlePointsOfFailure.length}</div>
            <div className="text-gray-600 dark:text-gray-400">Single Points of Failure</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">{dependencyAnalysis.circularDependencies.length}</div>
            <div className="text-gray-600 dark:text-gray-400">Circular Dependencies</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DependencyAnalysisView; 