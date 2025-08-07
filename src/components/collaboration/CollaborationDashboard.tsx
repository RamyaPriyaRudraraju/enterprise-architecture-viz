import React, { useState } from 'react';
import { Users, Share2, MessageSquare, GitBranch, Eye, Settings, FileText, BarChart3 } from 'lucide-react';
import ShareableLinkManager from './ShareableLinkManager';
import AnnotationSystem from './AnnotationSystem';
import VersionControl from './VersionControl';
import ReviewSystem from './ReviewSystem';
import IntegrationManager from './IntegrationManager';
import ReportGenerator from './ReportGenerator';

interface CollaborationDashboardProps {
  className?: string;
}

export const CollaborationDashboard: React.FC<CollaborationDashboardProps> = ({ className = '' }) => {
  const [selectedTab, setSelectedTab] = useState<'overview' | 'sharing' | 'annotations' | 'versions' | 'reviews' | 'integrations' | 'reports'>('overview');
  const [selectedEntity, setSelectedEntity] = useState<{ id: string; name: string } | null>(null);

  const tabs = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'sharing', label: 'Sharing', icon: Share2 },
    { id: 'annotations', label: 'Annotations', icon: MessageSquare },
    { id: 'versions', label: 'Version Control', icon: GitBranch },
    { id: 'reviews', label: 'Reviews', icon: Eye },
    { id: 'integrations', label: 'Integrations', icon: Settings },
    { id: 'reports', label: 'Reports', icon: FileText },
  ];

  const renderOverview = () => (
    <div className="space-y-6">
      {/* Collaboration Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Shareable Links</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">12</p>
            </div>
            <Share2 className="w-8 h-8 text-blue-500" />
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Active Annotations</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">8</p>
            </div>
            <MessageSquare className="w-8 h-8 text-green-500" />
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Versions</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">5</p>
            </div>
            <GitBranch className="w-8 h-8 text-purple-500" />
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Pending Reviews</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">3</p>
            </div>
            <Eye className="w-8 h-8 text-orange-500" />
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <button
            onClick={() => setSelectedTab('sharing')}
            className="flex items-center space-x-3 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors"
          >
            <Share2 className="w-6 h-6 text-blue-500" />
            <span className="font-medium text-blue-900 dark:text-blue-100">Create Shareable Link</span>
          </button>
          
          <button
            onClick={() => setSelectedTab('annotations')}
            className="flex items-center space-x-3 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg hover:bg-green-100 dark:hover:bg-green-900/30 transition-colors"
          >
            <MessageSquare className="w-6 h-6 text-green-500" />
            <span className="font-medium text-green-900 dark:text-green-100">Add Annotation</span>
          </button>
          
          <button
            onClick={() => setSelectedTab('versions')}
            className="flex items-center space-x-3 p-4 bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 rounded-lg hover:bg-purple-100 dark:hover:bg-purple-900/30 transition-colors"
          >
            <GitBranch className="w-6 h-6 text-purple-500" />
            <span className="font-medium text-purple-900 dark:text-purple-100">Create Version</span>
          </button>
          
          <button
            onClick={() => setSelectedTab('reviews')}
            className="flex items-center space-x-3 p-4 bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-lg hover:bg-orange-100 dark:hover:bg-orange-900/30 transition-colors"
          >
            <Eye className="w-6 h-6 text-orange-500" />
            <span className="font-medium text-orange-900 dark:text-orange-100">Start Review</span>
          </button>
          
          <button
            onClick={() => setSelectedTab('integrations')}
            className="flex items-center space-x-3 p-4 bg-gray-50 dark:bg-gray-900/20 border border-gray-200 dark:border-gray-800 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-900/30 transition-colors"
          >
            <Settings className="w-6 h-6 text-gray-500" />
            <span className="font-medium text-gray-900 dark:text-gray-100">Manage Integrations</span>
          </button>
          
          <button
            onClick={() => setSelectedTab('reports')}
            className="flex items-center space-x-3 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors"
          >
            <FileText className="w-6 h-6 text-red-500" />
            <span className="font-medium text-red-900 dark:text-red-100">Generate Report</span>
          </button>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Recent Activity</h3>
        <div className="space-y-3">
          <div className="flex items-center space-x-3 text-sm">
            <div className="w-2 h-2 bg-blue-500 rounded-full" />
            <span className="text-gray-600 dark:text-gray-400">New shareable link created for Analytics view</span>
            <span className="text-gray-500 dark:text-gray-500">2 minutes ago</span>
          </div>
          <div className="flex items-center space-x-3 text-sm">
            <div className="w-2 h-2 bg-green-500 rounded-full" />
            <span className="text-gray-600 dark:text-gray-400">Annotation added to "Customer Service System"</span>
            <span className="text-gray-500 dark:text-gray-500">5 minutes ago</span>
          </div>
          <div className="flex items-center space-x-3 text-sm">
            <div className="w-2 h-2 bg-purple-500 rounded-full" />
            <span className="text-gray-600 dark:text-gray-400">Version 2.1.0 published</span>
            <span className="text-gray-500 dark:text-gray-500">10 minutes ago</span>
          </div>
          <div className="flex items-center space-x-3 text-sm">
            <div className="w-2 h-2 bg-orange-500 rounded-full" />
            <span className="text-gray-600 dark:text-gray-400">Review submitted for "Database Migration"</span>
            <span className="text-gray-500 dark:text-gray-500">15 minutes ago</span>
          </div>
        </div>
      </div>
    </div>
  );

  const renderSelectedTab = () => {
    switch (selectedTab) {
      case 'sharing':
        return (
          <ShareableLinkManager
            currentView="visualization"
            currentFilters={{
              layers: [],
              domains: [],
              entities: [],
            }}
          />
        );
      
      case 'annotations':
        return selectedEntity ? (
          <AnnotationSystem
            entityId={selectedEntity.id}
            entityName={selectedEntity.name}
          />
        ) : (
          <div className="text-center py-8 text-gray-500 dark:text-gray-400">
            <MessageSquare className="w-12 h-12 mx-auto mb-4 text-gray-400" />
            <p>Select an entity to view annotations</p>
          </div>
        );
      
      case 'versions':
        return <VersionControl />;
      
      case 'reviews':
        return <ReviewSystem />;
      
      case 'integrations':
        return <IntegrationManager />;
      
      case 'reports':
        return <ReportGenerator />;
      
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
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Collaboration Dashboard</h1>
              <p className="text-gray-600 dark:text-gray-400">Share, annotate, review, and manage your enterprise architecture</p>
            </div>
            <div className="flex items-center space-x-2 text-sm text-gray-500 dark:text-gray-400">
              <Users className="w-4 h-4" />
              <span>Team collaboration tools</span>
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

export default CollaborationDashboard; 