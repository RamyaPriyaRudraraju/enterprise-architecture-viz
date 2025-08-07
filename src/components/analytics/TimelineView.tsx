import React, { useState } from 'react';
import { Calendar, Clock, CheckCircle, AlertCircle, Play, Pause } from 'lucide-react';
import { TimelineView as TimelineViewType } from '@/services/analyticsService';

interface TimelineViewProps {
  timelineData: TimelineViewType;
  className?: string;
}

const getMilestoneStatusIcon = (status: string) => {
  switch (status) {
    case 'COMPLETED': return <CheckCircle className="w-4 h-4 text-green-500" />;
    case 'IN_PROGRESS': return <Play className="w-4 h-4 text-blue-500" />;
    case 'PLANNED': return <Clock className="w-4 h-4 text-gray-500" />;
    case 'DELAYED': return <AlertCircle className="w-4 h-4 text-red-500" />;
    default: return <Clock className="w-4 h-4 text-gray-500" />;
  }
};

const getMilestoneStatusColor = (status: string): string => {
  switch (status) {
    case 'COMPLETED': return 'text-green-600 bg-green-100';
    case 'IN_PROGRESS': return 'text-blue-600 bg-blue-100';
    case 'PLANNED': return 'text-gray-600 bg-gray-100';
    case 'DELAYED': return 'text-red-600 bg-red-100';
    default: return 'text-gray-600 bg-gray-100';
  }
};

export const TimelineView: React.FC<TimelineViewProps> = ({ 
  timelineData, 
  className = '' 
}) => {
  const [selectedPhase, setSelectedPhase] = useState<number | null>(null);
  const [selectedTab, setSelectedTab] = useState<'phases' | 'evolution'>('phases');

  const tabs = [
    { id: 'phases', label: 'Phases', icon: Calendar },
    { id: 'evolution', label: 'Evolution', icon: Clock },
  ];

  const renderPhases = () => (
    <div className="space-y-6">
      <div className="text-sm text-gray-600 dark:text-gray-400 mb-4">
        Timeline phases show the planned evolution of your enterprise architecture over time.
      </div>
      
      {timelineData.phases.length > 0 ? (
        <div className="space-y-6">
          {timelineData.phases.map((phase, index) => (
            <div key={index} className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{phase.name}</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {phase.startDate.toLocaleDateString()} - {phase.endDate.toLocaleDateString()}
                  </p>
                </div>
                <button
                  onClick={() => setSelectedPhase(selectedPhase === index ? null : index)}
                  className="text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
                >
                  {selectedPhase === index ? 'Hide Details' : 'Show Details'}
                </button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">{phase.entities.length}</div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">Entities</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">
                    {phase.milestones.filter(m => m.status === 'COMPLETED').length}
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">Completed</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-orange-600">
                    {phase.milestones.filter(m => m.status === 'IN_PROGRESS').length}
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">In Progress</div>
                </div>
              </div>
              
              {selectedPhase === index && (
                <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                  <h4 className="font-medium text-gray-900 dark:text-white mb-3">Milestones</h4>
                  <div className="space-y-2">
                    {phase.milestones.map((milestone, milestoneIndex) => (
                      <div key={milestoneIndex} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                        <div className="flex items-center space-x-3">
                          {getMilestoneStatusIcon(milestone.status)}
                          <div>
                            <p className="font-medium text-gray-900 dark:text-white">{milestone.name}</p>
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                              {milestone.date.toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getMilestoneStatusColor(milestone.status)}`}>
                          {milestone.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-8 text-gray-500 dark:text-gray-400">
          <Calendar className="w-12 h-12 mx-auto mb-4 text-gray-400" />
          <p>No timeline phases defined</p>
        </div>
      )}
    </div>
  );

  const renderEvolution = () => (
    <div className="space-y-6">
      <div className="text-sm text-gray-600 dark:text-gray-400 mb-4">
        Evolution tracking shows how your architecture has changed over time.
      </div>
      
      {timelineData.evolution.length > 0 ? (
        <div className="relative">
          <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gray-300 dark:bg-gray-600" />
          <div className="space-y-6">
            {timelineData.evolution.map((evolution, index) => (
              <div key={index} className="relative pl-12">
                <div className="absolute left-2 top-2 w-4 h-4 bg-blue-500 rounded-full border-2 border-white dark:border-gray-800" />
                <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-medium text-gray-900 dark:text-white">
                      {evolution.date.toLocaleDateString()}
                    </h4>
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      {evolution.changes.length} changes
                    </span>
                  </div>
                  
                  <div className="space-y-2">
                    {evolution.changes.map((change, changeIndex) => (
                      <div key={changeIndex} className="flex items-center space-x-2 text-sm">
                        <div className={`w-2 h-2 rounded-full ${
                          change.type === 'ADD' ? 'bg-green-500' :
                          change.type === 'MODIFY' ? 'bg-yellow-500' :
                          'bg-red-500'
                        }`} />
                        <span className="text-gray-600 dark:text-gray-400 capitalize">
                          {change.type.toLowerCase()}
                        </span>
                        <span className="font-medium text-gray-900 dark:text-white">
                          {change.entityId}
                        </span>
                        <span className="text-gray-500 dark:text-gray-400">
                          - {change.description}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="text-center py-8 text-gray-500 dark:text-gray-400">
          <Clock className="w-12 h-12 mx-auto mb-4 text-gray-400" />
          <p>No evolution data available</p>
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
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Timeline View</h2>
            <p className="text-gray-600 dark:text-gray-400">Track enterprise architecture evolution over time</p>
          </div>
          <div className="flex items-center space-x-2 text-sm text-gray-500 dark:text-gray-400">
            <Calendar className="w-4 h-4" />
            <span>{timelineData.phases.length} phases, {timelineData.evolution.length} evolution points</span>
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
        {selectedTab === 'phases' && renderPhases()}
        {selectedTab === 'evolution' && renderEvolution()}
      </div>

      {/* Summary */}
      <div className="p-6 bg-gray-50 dark:bg-gray-700 rounded-b-lg">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">Timeline Summary</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">{timelineData.phases.length}</div>
            <div className="text-gray-600 dark:text-gray-400">Phases</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">
              {timelineData.phases.reduce((sum, phase) => 
                sum + phase.milestones.filter(m => m.status === 'COMPLETED').length, 0
              )}
            </div>
            <div className="text-gray-600 dark:text-gray-400">Completed Milestones</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-orange-600">
              {timelineData.phases.reduce((sum, phase) => 
                sum + phase.milestones.filter(m => m.status === 'IN_PROGRESS').length, 0
              )}
            </div>
            <div className="text-gray-600 dark:text-gray-400">In Progress</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600">{timelineData.evolution.length}</div>
            <div className="text-gray-600 dark:text-gray-400">Evolution Points</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TimelineView; 