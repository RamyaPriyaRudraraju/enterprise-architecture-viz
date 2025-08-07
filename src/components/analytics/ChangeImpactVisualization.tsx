import React, { useState } from 'react';
import { AlertTriangle, Calendar, Users, TrendingUp, Clock, ArrowRight } from 'lucide-react';
import { ChangeImpact } from '@/services/analyticsService';

interface ChangeImpactVisualizationProps {
  changeImpact: ChangeImpact;
  className?: string;
}

const getRiskColor = (riskLevel: string): string => {
  switch (riskLevel) {
    case 'LOW': return 'text-green-600 bg-green-100';
    case 'MEDIUM': return 'text-yellow-600 bg-yellow-100';
    case 'HIGH': return 'text-orange-600 bg-orange-100';
    case 'CRITICAL': return 'text-red-600 bg-red-100';
    default: return 'text-gray-600 bg-gray-100';
  }
};

const getRiskIcon = (riskLevel: string) => {
  switch (riskLevel) {
    case 'LOW': return <div className="w-3 h-3 bg-green-500 rounded-full" />;
    case 'MEDIUM': return <div className="w-3 h-3 bg-yellow-500 rounded-full" />;
    case 'HIGH': return <div className="w-3 h-3 bg-orange-500 rounded-full" />;
    case 'CRITICAL': return <AlertTriangle className="w-4 h-4 text-red-500" />;
    default: return <div className="w-3 h-3 bg-gray-500 rounded-full" />;
  }
};

export const ChangeImpactVisualization: React.FC<ChangeImpactVisualizationProps> = ({ 
  changeImpact, 
  className = '' 
}) => {
  const [selectedTab, setSelectedTab] = useState<'overview' | 'timeline' | 'rollback'>('overview');

  const tabs = [
    { id: 'overview', label: 'Impact Overview', icon: TrendingUp },
    { id: 'timeline', label: 'Timeline', icon: Calendar },
    { id: 'rollback', label: 'Rollback Plan', icon: AlertTriangle },
  ];

  const renderOverview = () => (
    <div className="space-y-6">
      {/* Impact Score */}
      <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-blue-900 dark:text-blue-100">Impact Score</h3>
          <div className="text-3xl font-bold text-blue-600">{Math.round(changeImpact.impactScore)}%</div>
        </div>
        <div className="w-full bg-blue-200 rounded-full h-3">
          <div
            className="bg-blue-500 h-3 rounded-full transition-all duration-300"
            style={{ width: `${changeImpact.impactScore}%` }}
          />
        </div>
        <p className="text-sm text-blue-700 dark:text-blue-300 mt-2">
          {changeImpact.affectedEntities.length} entities will be affected by this change
        </p>
      </div>

      {/* Risk Assessment */}
      <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Risk Assessment</h3>
          <div className={`flex items-center space-x-2 px-3 py-1 rounded-full ${getRiskColor(changeImpact.riskLevel)}`}>
            {getRiskIcon(changeImpact.riskLevel)}
            <span className="font-medium capitalize">{changeImpact.riskLevel.toLowerCase()}</span>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-4">
            <div className="flex items-center space-x-2 mb-2">
              <Users className="w-4 h-4 text-gray-500" />
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Estimated Effort</span>
            </div>
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              {changeImpact.estimatedEffort} person-days
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg p-4">
            <div className="flex items-center space-x-2 mb-2">
              <Clock className="w-4 h-4 text-gray-500" />
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Timeline</span>
            </div>
            <div className="text-sm text-gray-900 dark:text-white">
              {Math.ceil((changeImpact.timeline.end.getTime() - changeImpact.timeline.start.getTime()) / (1000 * 60 * 60 * 24))} days
            </div>
          </div>
        </div>
      </div>

      {/* Affected Entities */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Affected Entities</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {changeImpact.affectedEntities.slice(0, 9).map((entityId, index) => (
            <div key={index} className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-3">
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-blue-500 rounded-full" />
                <span className="text-sm font-medium text-gray-900 dark:text-white truncate">
                  {entityId}
                </span>
              </div>
            </div>
          ))}
          {changeImpact.affectedEntities.length > 9 && (
            <div className="bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg p-3">
              <div className="text-sm text-gray-600 dark:text-gray-400 text-center">
                +{changeImpact.affectedEntities.length - 9} more entities
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const renderTimeline = () => (
    <div className="space-y-6">
      <div className="text-sm text-gray-600 dark:text-gray-400 mb-4">
        Timeline shows the planned phases and milestones for implementing this change.
      </div>
      
      {/* Timeline Overview */}
      <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Timeline Overview</h3>
          <div className="text-sm text-gray-600 dark:text-gray-400">
            {changeImpact.timeline.start.toLocaleDateString()} - {changeImpact.timeline.end.toLocaleDateString()}
          </div>
        </div>
        
        <div className="relative">
          <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gray-300 dark:bg-gray-600" />
          {changeImpact.timeline.phases.map((phase, index) => (
            <div key={index} className="relative pl-12 pb-6">
              <div className="absolute left-2 top-2 w-4 h-4 bg-blue-500 rounded-full border-2 border-white dark:border-gray-800" />
              <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-medium text-gray-900 dark:text-white">{phase.name}</h4>
                  <span className="text-sm text-gray-600 dark:text-gray-400">{phase.duration} days</span>
                </div>
                {phase.dependencies.length > 0 && (
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    Dependencies: {phase.dependencies.join(', ')}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Phases Detail */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Phase Details</h3>
        <div className="space-y-4">
          {changeImpact.timeline.phases.map((phase, index) => (
            <div key={index} className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-medium text-gray-900 dark:text-white">{phase.name}</h4>
                <div className="flex items-center space-x-2">
                  <Clock className="w-4 h-4 text-gray-500" />
                  <span className="text-sm text-gray-600 dark:text-gray-400">{phase.duration} days</span>
                </div>
              </div>
              {phase.dependencies.length > 0 && (
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  <span className="font-medium">Dependencies:</span> {phase.dependencies.join(', ')}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderRollback = () => (
    <div className="space-y-6">
      <div className="text-sm text-gray-600 dark:text-gray-400 mb-4">
        Rollback plan outlines the steps to revert changes if issues arise during implementation.
      </div>
      
      {changeImpact.rollbackPlan.length > 0 ? (
        <div className="space-y-4">
          {changeImpact.rollbackPlan.map((step, index) => (
            <div key={index} className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
              <div className="flex items-start space-x-3">
                <div className="flex-shrink-0 w-6 h-6 bg-red-100 dark:bg-red-800 rounded-full flex items-center justify-center">
                  <span className="text-xs font-medium text-red-600 dark:text-red-400">{index + 1}</span>
                </div>
                <div className="flex-1">
                  <p className="text-sm text-red-800 dark:text-red-200">{step}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-8 text-gray-500 dark:text-gray-400">
          <AlertTriangle className="w-12 h-12 mx-auto mb-4 text-gray-400" />
          <p>No rollback plan defined</p>
          <p className="text-sm mt-2">Consider creating a rollback strategy for this change</p>
        </div>
      )}
    </div>
  );

  return (
    <div className={`bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 ${className}`}>
      {/* Header */}
      <div className="p-6 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Change Impact Analysis</h2>
            <p className="text-gray-600 dark:text-gray-400">Assess the impact of proposed changes on your architecture</p>
          </div>
          <div className="flex items-center space-x-2 text-sm text-gray-500 dark:text-gray-400">
            <AlertTriangle className="w-4 h-4" />
            <span>{changeImpact.affectedEntities.length} entities affected</span>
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
              </button>
            );
          })}
        </nav>
      </div>

      {/* Content */}
      <div className="p-6">
        {selectedTab === 'overview' && renderOverview()}
        {selectedTab === 'timeline' && renderTimeline()}
        {selectedTab === 'rollback' && renderRollback()}
      </div>

      {/* Summary */}
      <div className="p-6 bg-gray-50 dark:bg-gray-700 rounded-b-lg">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">Change Summary</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">{Math.round(changeImpact.impactScore)}%</div>
            <div className="text-gray-600 dark:text-gray-400">Impact Score</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-orange-600">{changeImpact.affectedEntities.length}</div>
            <div className="text-gray-600 dark:text-gray-400">Affected Entities</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">{changeImpact.estimatedEffort}</div>
            <div className="text-gray-600 dark:text-gray-400">Person-Days</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600">{changeImpact.timeline.phases.length}</div>
            <div className="text-gray-600 dark:text-gray-400">Timeline Phases</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChangeImpactVisualization; 