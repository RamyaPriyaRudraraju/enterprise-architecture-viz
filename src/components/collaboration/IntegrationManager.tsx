import React, { useState, useEffect } from 'react';
import { Settings, Zap, CheckCircle, XCircle, RefreshCw, Plus, Edit, Trash2, TestTube } from 'lucide-react';
import { Integration } from '@/services/collaborationService';
import CollaborationService from '@/services/collaborationService';

interface IntegrationManagerProps {
  className?: string;
}

const getIntegrationIcon = (type: Integration['type']) => {
  switch (type) {
    case 'jira': return <div className="w-6 h-6 bg-blue-500 rounded flex items-center justify-center text-white text-xs font-bold">J</div>;
    case 'confluence': return <div className="w-6 h-6 bg-blue-600 rounded flex items-center justify-center text-white text-xs font-bold">C</div>;
    case 'slack': return <div className="w-6 h-6 bg-purple-500 rounded flex items-center justify-center text-white text-xs font-bold">S</div>;
    case 'teams': return <div className="w-6 h-6 bg-blue-700 rounded flex items-center justify-center text-white text-xs font-bold">T</div>;
    case 'email': return <div className="w-6 h-6 bg-gray-500 rounded flex items-center justify-center text-white text-xs font-bold">E</div>;
    case 'api': return <div className="w-6 h-6 bg-green-500 rounded flex items-center justify-center text-white text-xs font-bold">A</div>;
    default: return <Settings className="w-6 h-6" />;
  }
};

const getStatusColor = (status: Integration['syncStatus']) => {
  switch (status) {
    case 'success': return 'text-green-600 bg-green-100';
    case 'error': return 'text-red-600 bg-red-100';
    case 'pending': return 'text-yellow-600 bg-yellow-100';
    default: return 'text-gray-600 bg-gray-100';
  }
};

export const IntegrationManager: React.FC<IntegrationManagerProps> = ({ className = '' }) => {
  const [integrations, setIntegrations] = useState<Integration[]>([]);
  const [isCreating, setIsCreating] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [selectedIntegration, setSelectedIntegration] = useState<Integration | null>(null);
  const [newIntegration, setNewIntegration] = useState({
    name: '',
    type: 'jira' as Integration['type'],
    config: {} as Record<string, any>,
  });

  const collaborationService = new CollaborationService();

  useEffect(() => {
    loadIntegrations();
  }, []);

  const loadIntegrations = async () => {
    try {
      const integrations = await collaborationService.getIntegrations();
      setIntegrations(integrations);
    } catch (error) {
      console.error('Failed to load integrations:', error);
    }
  };

  const handleCreateIntegration = async () => {
    if (!newIntegration.name.trim()) return;

    setIsCreating(true);
    try {
      const integration = await collaborationService.createIntegration(
        newIntegration.name,
        newIntegration.type,
        newIntegration.config
      );

      setIntegrations(prev => [integration, ...prev]);
      setShowCreateForm(false);
      setNewIntegration({
        name: '',
        type: 'jira',
        config: {},
      });
    } catch (error) {
      console.error('Failed to create integration:', error);
    } finally {
      setIsCreating(false);
    }
  };

  const handleSyncIntegration = async (integrationId: string) => {
    try {
      const syncedIntegration = await collaborationService.syncIntegration(integrationId);
      setIntegrations(prev => 
        prev.map(i => i.id === integrationId ? syncedIntegration : i)
      );
    } catch (error) {
      console.error('Failed to sync integration:', error);
    }
  };

  const handleTestIntegration = async (integrationId: string) => {
    try {
      const isWorking = await collaborationService.testIntegration(integrationId);
      console.log(`Integration test result: ${isWorking ? 'SUCCESS' : 'FAILED'}`);
    } catch (error) {
      console.error('Failed to test integration:', error);
    }
  };

  const getConfigFields = (type: Integration['type']) => {
    switch (type) {
      case 'jira':
        return [
          { key: 'url', label: 'Jira URL', type: 'url', placeholder: 'https://your-domain.atlassian.net' },
          { key: 'username', label: 'Username', type: 'text', placeholder: 'your-email@company.com' },
          { key: 'apiToken', label: 'API Token', type: 'password', placeholder: 'Enter your API token' },
          { key: 'projectKey', label: 'Project Key', type: 'text', placeholder: 'PROJ' },
        ];
      case 'confluence':
        return [
          { key: 'url', label: 'Confluence URL', type: 'url', placeholder: 'https://your-domain.atlassian.net' },
          { key: 'username', label: 'Username', type: 'text', placeholder: 'your-email@company.com' },
          { key: 'apiToken', label: 'API Token', type: 'password', placeholder: 'Enter your API token' },
          { key: 'spaceKey', label: 'Space Key', type: 'text', placeholder: 'SPACE' },
        ];
      case 'slack':
        return [
          { key: 'webhookUrl', label: 'Webhook URL', type: 'url', placeholder: 'https://hooks.slack.com/services/...' },
          { key: 'channel', label: 'Channel', type: 'text', placeholder: '#architecture-updates' },
        ];
      case 'teams':
        return [
          { key: 'webhookUrl', label: 'Webhook URL', type: 'url', placeholder: 'https://your-domain.webhook.office.com/...' },
          { key: 'channel', label: 'Channel', type: 'text', placeholder: 'Architecture Updates' },
        ];
      case 'email':
        return [
          { key: 'smtpHost', label: 'SMTP Host', type: 'text', placeholder: 'smtp.gmail.com' },
          { key: 'smtpPort', label: 'SMTP Port', type: 'number', placeholder: '587' },
          { key: 'username', label: 'Email', type: 'email', placeholder: 'your-email@company.com' },
          { key: 'password', label: 'Password', type: 'password', placeholder: 'Enter your password' },
          { key: 'recipients', label: 'Recipients', type: 'text', placeholder: 'email1@company.com,email2@company.com' },
        ];
      case 'api':
        return [
          { key: 'baseUrl', label: 'Base URL', type: 'url', placeholder: 'https://api.example.com' },
          { key: 'apiKey', label: 'API Key', type: 'password', placeholder: 'Enter your API key' },
          { key: 'endpoint', label: 'Endpoint', type: 'text', placeholder: '/webhook/architecture' },
        ];
      default:
        return [];
    }
  };

  return (
    <div className={`bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 ${className}`}>
      {/* Header */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Integrations</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {integrations.length} integration{integrations.length !== 1 ? 's' : ''}
            </p>
          </div>
          <button
            onClick={() => setShowCreateForm(true)}
            className="btn btn-primary btn-sm flex items-center space-x-2"
          >
            <Plus className="w-4 h-4" />
            <span>Add Integration</span>
          </button>
        </div>
      </div>

      {/* Create Integration Form */}
      {showCreateForm && (
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
          <h4 className="font-medium text-gray-900 dark:text-white mb-3">Add New Integration</h4>
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Integration Name
              </label>
              <input
                type="text"
                value={newIntegration.name}
                onChange={(e) => setNewIntegration(prev => ({ ...prev, name: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                placeholder="Enter integration name"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Integration Type
              </label>
              <select
                value={newIntegration.type}
                onChange={(e) => setNewIntegration(prev => ({ ...prev, type: e.target.value as Integration['type'] }))}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
              >
                <option value="jira">Jira</option>
                <option value="confluence">Confluence</option>
                <option value="slack">Slack</option>
                <option value="teams">Microsoft Teams</option>
                <option value="email">Email</option>
                <option value="api">Custom API</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Configuration
              </label>
              <div className="space-y-2">
                {getConfigFields(newIntegration.type).map((field) => (
                  <div key={field.key}>
                    <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                      {field.label}
                    </label>
                    <input
                      type={field.type}
                      value={newIntegration.config[field.key] || ''}
                      onChange={(e) => setNewIntegration(prev => ({
                        ...prev,
                        config: { ...prev.config, [field.key]: e.target.value }
                      }))}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                      placeholder={field.placeholder}
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-end space-x-3">
              <button
                onClick={() => setShowCreateForm(false)}
                className="btn btn-outline btn-sm"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateIntegration}
                disabled={!newIntegration.name.trim() || isCreating}
                className="btn btn-primary btn-sm"
              >
                {isCreating ? 'Creating...' : 'Create Integration'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Integrations List */}
      <div className="p-4">
        {integrations.length === 0 ? (
          <div className="text-center py-8 text-gray-500 dark:text-gray-400">
            <Settings className="w-12 h-12 mx-auto mb-4 text-gray-400" />
            <p>No integrations yet</p>
            <p className="text-sm mt-2">Add your first integration to get started</p>
          </div>
        ) : (
          <div className="space-y-4">
            {integrations.map((integration) => (
              <div key={integration.id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center space-x-3">
                    {getIntegrationIcon(integration.type)}
                    <div>
                      <h4 className="font-medium text-gray-900 dark:text-white">{integration.name}</h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400 capitalize">
                        {integration.type} integration
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(integration.syncStatus)}`}>
                      {integration.syncStatus}
                    </span>
                    <div className="flex items-center space-x-1">
                      {integration.isActive ? (
                        <CheckCircle className="w-4 h-4 text-green-500" />
                      ) : (
                        <XCircle className="w-4 h-4 text-red-500" />
                      )}
                    </div>
                  </div>
                </div>

                {integration.lastSync && (
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                    Last synced: {integration.lastSync.toLocaleDateString()}
                  </p>
                )}

                {integration.errorMessage && (
                  <div className="mb-3 p-2 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded text-sm text-red-700 dark:text-red-300">
                    Error: {integration.errorMessage}
                  </div>
                )}

                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => handleSyncIntegration(integration.id)}
                    className="flex items-center space-x-1 text-sm text-blue-600 hover:text-blue-700"
                  >
                    <RefreshCw className="w-4 h-4" />
                    <span>Sync Now</span>
                  </button>
                  <button
                    onClick={() => handleTestIntegration(integration.id)}
                    className="flex items-center space-x-1 text-sm text-green-600 hover:text-green-700"
                  >
                    <TestTube className="w-4 h-4" />
                    <span>Test</span>
                  </button>
                  <button
                    onClick={() => setSelectedIntegration(integration)}
                    className="flex items-center space-x-1 text-sm text-gray-600 hover:text-gray-700"
                  >
                    <Edit className="w-4 h-4" />
                    <span>Edit</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default IntegrationManager; 