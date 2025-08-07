import React, { useState } from 'react';
import { BarChart3, TrendingUp, AlertTriangle, Shield, Calendar, Target } from 'lucide-react';
import { useAnalytics } from '@/hooks/useAnalytics';
import HealthScoreDashboard from './HealthScoreDashboard';
import DependencyAnalysisView from './DependencyAnalysisView';
import ChangeImpactVisualization from './ChangeImpactVisualization';
import RiskAssessmentDashboard from './RiskAssessmentDashboard';
import ComplianceTrackingView from './ComplianceTrackingView';
import TimelineView from './TimelineView';

interface AnalyticsDashboardProps {
  entities: any[];
  relationships?: any[];
  className?: string;
}

export const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({ 
  entities, 
  relationships = [], 
  className = '' 
}) => {
  const [selectedTab, setSelectedTab] = useState<'overview' | 'health' | 'dependencies' | 'risks' | 'compliance' | 'timeline'>('overview');
  const analytics = useAnalytics(entities, relationships);

  const tabs = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'health', label: 'Health Score', icon: TrendingUp },
    { id: 'dependencies', label: 'Dependencies', icon: Target },
    { id: 'risks', label: 'Risk Assessment', icon: AlertTriangle },
    { id: 'compliance', label: 'Compliance', icon: Shield },
    { id: 'timeline', label: 'Timeline', icon: Calendar },
  ];

  const renderOverview = () => (
    <div className="space-y-6">
      {/* Loading State */}
      {analytics.isLoading && (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="ml-2 text-gray-600 dark:text-gray-400">Calculating analytics...</span>
        </div>
      )}

      {/* Error State */}
      {analytics.error && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
          <div className="flex items-center space-x-2">
            <AlertTriangle className="w-5 h-5 text-red-500" />
            <span className="text-red-800 dark:text-red-200">{analytics.error}</span>
          </div>
        </div>
      )}

      {/* Analytics Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Health Score</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {analytics.healthScore ? Math.round(analytics.healthScore.overall) : '--'}%
              </p>
            </div>
            <TrendingUp className="w-8 h-8 text-green-500" />
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Critical Risks</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {analytics.riskAssessment?.risks.filter(r => r.severity === 'CRITICAL').length || 0}
              </p>
            </div>
            <AlertTriangle className="w-8 h-8 text-red-500" />
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Dependencies</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {analytics.dependencyAnalysis?.criticalPaths.length || 0}
              </p>
            </div>
            <Target className="w-8 h-8 text-blue-500" />
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Compliance</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {analytics.complianceData ? 
                  Object.values(analytics.complianceData).filter(c => c.status === 'COMPLIANT').length : 0
                }
              </p>
            </div>
            <Shield className="w-8 h-8 text-green-500" />
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button
            onClick={() => setSelectedTab('health')}
            className="flex items-center space-x-3 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors"
          >
            <TrendingUp className="w-6 h-6 text-blue-500" />
            <span className="font-medium text-blue-900 dark:text-blue-100">View Health Score</span>
          </button>
          
          <button
            onClick={() => setSelectedTab('risks')}
            className="flex items-center space-x-3 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors"
          >
            <AlertTriangle className="w-6 h-6 text-red-500" />
            <span className="font-medium text-red-900 dark:text-red-100">Assess Risks</span>
          </button>
          
          <button
            onClick={() => setSelectedTab('dependencies')}
            className="flex items-center space-x-3 p-4 bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-lg hover:bg-orange-100 dark:hover:bg-orange-900/30 transition-colors"
          >
            <Target className="w-6 h-6 text-orange-500" />
            <span className="font-medium text-orange-900 dark:text-orange-100">Analyze Dependencies</span>
          </button>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Recent Activity</h3>
        <div className="space-y-3">
          <div className="flex items-center space-x-3 text-sm">
            <div className="w-2 h-2 bg-green-500 rounded-full" />
            <span className="text-gray-600 dark:text-gray-400">Health score calculated</span>
            <span className="text-gray-500 dark:text-gray-500">2 minutes ago</span>
          </div>
          <div className="flex items-center space-x-3 text-sm">
            <div className="w-2 h-2 bg-blue-500 rounded-full" />
            <span className="text-gray-600 dark:text-gray-400">Dependency analysis completed</span>
            <span className="text-gray-500 dark:text-gray-500">5 minutes ago</span>
          </div>
          <div className="flex items-center space-x-3 text-sm">
            <div className="w-2 h-2 bg-orange-500 rounded-full" />
            <span className="text-gray-600 dark:text-gray-400">Risk assessment updated</span>
            <span className="text-gray-500 dark:text-gray-500">10 minutes ago</span>
          </div>
        </div>
      </div>
    </div>
  );

  const renderSelectedTab = () => {
    switch (selectedTab) {
      case 'health':
        return analytics.healthScore ? (
          <HealthScoreDashboard healthScore={analytics.healthScore} />
        ) : (
          <div className="text-center py-8 text-gray-500 dark:text-gray-400">
            <TrendingUp className="w-12 h-12 mx-auto mb-4 text-gray-400" />
            <p>Health score data not available</p>
          </div>
        );
      
      case 'dependencies':
        return analytics.dependencyAnalysis ? (
          <DependencyAnalysisView dependencyAnalysis={analytics.dependencyAnalysis} />
        ) : (
          <div className="text-center py-8 text-gray-500 dark:text-gray-400">
            <Target className="w-12 h-12 mx-auto mb-4 text-gray-400" />
            <p>Dependency analysis data not available</p>
          </div>
        );
      
      case 'risks':
        return analytics.riskAssessment ? (
          <RiskAssessmentDashboard riskAssessment={analytics.riskAssessment} />
        ) : (
          <div className="text-center py-8 text-gray-500 dark:text-gray-400">
            <AlertTriangle className="w-12 h-12 mx-auto mb-4 text-gray-400" />
            <p>Risk assessment data not available</p>
          </div>
        );
      
      case 'compliance':
        return analytics.complianceData ? (
          <ComplianceTrackingView complianceData={analytics.complianceData} />
        ) : (
          <div className="text-center py-8 text-gray-500 dark:text-gray-400">
            <Shield className="w-12 h-12 mx-auto mb-4 text-gray-400" />
            <p>Compliance data not available</p>
          </div>
        );
      
      case 'timeline':
        return analytics.timelineView ? (
          <TimelineView timelineData={analytics.timelineView} />
        ) : (
          <div className="text-center py-8 text-gray-500 dark:text-gray-400">
            <Calendar className="w-12 h-12 mx-auto mb-4 text-gray-400" />
            <p>Timeline data not available</p>
          </div>
        );
      
      default:
        return renderOverview();
    }
  };

  return (
    <div className={`bg-gray-50 dark:bg-gray-900 min-h-screen ${className}`}>
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Analytics Dashboard</h1>
              <p className="text-gray-600 dark:text-gray-400">Enterprise architecture analytics and insights</p>
            </div>
            <div className="flex items-center space-x-2 text-sm text-gray-500 dark:text-gray-400">
              <BarChart3 className="w-4 h-4" />
              <span>{entities.length} entities analyzed</span>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="border-t border-gray-200 dark:border-gray-700">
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
      </div>

      {/* Content */}
      <div className="p-6">
        {renderSelectedTab()}
      </div>
    </div>
  );
};

export default AnalyticsDashboard; 