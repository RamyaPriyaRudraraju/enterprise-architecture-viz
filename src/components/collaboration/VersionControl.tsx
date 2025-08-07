import React, { useState, useEffect } from 'react';
import { GitBranch, GitCommit, GitMerge, GitPullRequest, History, Plus, Compare, Download, Upload } from 'lucide-react';
import { Version } from '@/services/collaborationService';
import CollaborationService from '@/services/collaborationService';

interface VersionControlProps {
  className?: string;
}

export const VersionControl: React.FC<VersionControlProps> = ({ className = '' }) => {
  const [versions, setVersions] = useState<Version[]>([]);
  const [selectedVersion, setSelectedVersion] = useState<Version | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showCompare, setShowCompare] = useState(false);
  const [compareVersion1, setCompareVersion1] = useState<string>('');
  const [compareVersion2, setCompareVersion2] = useState<string>('');
  const [newVersion, setNewVersion] = useState({
    name: '',
    description: '',
    branch: '',
  });

  const collaborationService = new CollaborationService();

  useEffect(() => {
    loadVersions();
  }, []);

  const loadVersions = async () => {
    try {
      const versions = await collaborationService.getVersions();
      setVersions(versions);
    } catch (error) {
      console.error('Failed to load versions:', error);
    }
  };

  const handleCreateVersion = async () => {
    if (!newVersion.name.trim() || !newVersion.description.trim()) return;

    setIsCreating(true);
    try {
      // Mock changes - in real implementation, this would track actual changes
      const changes = [
        {
          type: 'MODIFY' as const,
          entityId: 'example-entity',
          field: 'name',
          oldValue: 'Old Name',
          newValue: 'New Name',
        },
      ];

      const version = await collaborationService.createVersion(
        newVersion.name,
        newVersion.description,
        changes,
        selectedVersion?.id,
        newVersion.branch || undefined
      );

      setVersions(prev => [version, ...prev]);
      setShowCreateForm(false);
      setNewVersion({
        name: '',
        description: '',
        branch: '',
      });
    } catch (error) {
      console.error('Failed to create version:', error);
    } finally {
      setIsCreating(false);
    }
  };

  const handlePublishVersion = async (versionId: string) => {
    try {
      const publishedVersion = await collaborationService.publishVersion(versionId);
      setVersions(prev => 
        prev.map(v => v.id === versionId ? publishedVersion : v)
      );
    } catch (error) {
      console.error('Failed to publish version:', error);
    }
  };

  const handleCompareVersions = async () => {
    if (!compareVersion1 || !compareVersion2) return;

    try {
      const comparison = await collaborationService.compareVersions(compareVersion1, compareVersion2);
      console.log('Version comparison:', comparison);
      setShowCompare(false);
    } catch (error) {
      console.error('Failed to compare versions:', error);
    }
  };

  const getVersionStatus = (version: Version) => {
    if (version.isArchived) return 'archived';
    if (version.isPublished) return 'published';
    return 'draft';
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'published': return 'text-green-600 bg-green-100';
      case 'draft': return 'text-yellow-600 bg-yellow-100';
      case 'archived': return 'text-gray-600 bg-gray-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  return (
    <div className={`bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 ${className}`}>
      {/* Header */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Version Control</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {versions.length} version{versions.length !== 1 ? 's' : ''}
            </p>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setShowCompare(true)}
              className="btn btn-outline btn-sm flex items-center space-x-2"
            >
              <Compare className="w-4 h-4" />
              <span>Compare</span>
            </button>
            <button
              onClick={() => setShowCreateForm(true)}
              className="btn btn-primary btn-sm flex items-center space-x-2"
            >
              <Plus className="w-4 h-4" />
              <span>New Version</span>
            </button>
          </div>
        </div>
      </div>

      {/* Create Version Form */}
      {showCreateForm && (
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
          <h4 className="font-medium text-gray-900 dark:text-white mb-3">Create New Version</h4>
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Version Name
              </label>
              <input
                type="text"
                value={newVersion.name}
                onChange={(e) => setNewVersion(prev => ({ ...prev, name: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                placeholder="Enter version name"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Description
              </label>
              <textarea
                value={newVersion.description}
                onChange={(e) => setNewVersion(prev => ({ ...prev, description: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                rows={3}
                placeholder="Describe the changes in this version"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Branch (Optional)
              </label>
              <input
                type="text"
                value={newVersion.branch}
                onChange={(e) => setNewVersion(prev => ({ ...prev, branch: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                placeholder="Enter branch name"
              />
            </div>

            {selectedVersion && (
              <div className="p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                <p className="text-sm text-blue-800 dark:text-blue-200">
                  Creating version from: <strong>{selectedVersion.name}</strong>
                </p>
              </div>
            )}

            <div className="flex items-center justify-end space-x-3">
              <button
                onClick={() => setShowCreateForm(false)}
                className="btn btn-outline btn-sm"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateVersion}
                disabled={!newVersion.name.trim() || !newVersion.description.trim() || isCreating}
                className="btn btn-primary btn-sm"
              >
                {isCreating ? 'Creating...' : 'Create Version'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Compare Versions Modal */}
      {showCompare && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black bg-opacity-50">
          <div className="flex items-center justify-center min-h-screen p-4">
            <div className="bg-white dark:bg-gray-800 rounded-lg max-w-md w-full">
              <div className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                  Compare Versions
                </h3>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Version 1
                    </label>
                    <select
                      value={compareVersion1}
                      onChange={(e) => setCompareVersion1(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                    >
                      <option value="">Select version</option>
                      {versions.map((version) => (
                        <option key={version.id} value={version.id}>
                          {version.name} ({version.version})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Version 2
                    </label>
                    <select
                      value={compareVersion2}
                      onChange={(e) => setCompareVersion2(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                    >
                      <option value="">Select version</option>
                      {versions.map((version) => (
                        <option key={version.id} value={version.id}>
                          {version.name} ({version.version})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex items-center justify-end space-x-3 mt-6">
                  <button
                    onClick={() => setShowCompare(false)}
                    className="btn btn-outline btn-sm"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleCompareVersions}
                    disabled={!compareVersion1 || !compareVersion2}
                    className="btn btn-primary btn-sm"
                  >
                    Compare Versions
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Versions List */}
      <div className="p-4">
        {versions.length === 0 ? (
          <div className="text-center py-8 text-gray-500 dark:text-gray-400">
            <GitCommit className="w-12 h-12 mx-auto mb-4 text-gray-400" />
            <p>No versions yet</p>
            <p className="text-sm mt-2">Create the first version to get started</p>
          </div>
        ) : (
          <div className="space-y-4">
            {versions.map((version) => {
              const status = getVersionStatus(version);
              return (
                <div key={version.id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <GitCommit className="w-5 h-5 text-blue-500" />
                      <div>
                        <h4 className="font-medium text-gray-900 dark:text-white">{version.name}</h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {version.version} • by {version.author} • {version.createdAt.toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(status)}`}>
                        {status}
                      </span>
                      {version.branch && (
                        <span className="flex items-center space-x-1 px-2 py-1 rounded-full text-xs bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200">
                          <GitBranch className="w-3 h-3" />
                          <span>{version.branch}</span>
                        </span>
                      )}
                    </div>
                  </div>

                  <p className="text-gray-700 dark:text-gray-300 mb-3">{version.description}</p>

                  {version.changes.length > 0 && (
                    <div className="mb-3">
                      <h5 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Changes</h5>
                      <div className="space-y-1">
                        {version.changes.slice(0, 3).map((change, index) => (
                          <div key={index} className="text-sm text-gray-600 dark:text-gray-400">
                            <span className="font-medium">{change.type}</span>: {change.entityId} - {change.field}
                          </div>
                        ))}
                        {version.changes.length > 3 && (
                          <div className="text-sm text-gray-500">
                            +{version.changes.length - 3} more changes
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  <div className="flex items-center space-x-2">
                    {!version.isPublished && (
                      <button
                        onClick={() => handlePublishVersion(version.id)}
                        className="flex items-center space-x-1 text-sm text-green-600 hover:text-green-700"
                      >
                        <GitMerge className="w-4 h-4" />
                        <span>Publish</span>
                      </button>
                    )}
                    <button
                      onClick={() => setSelectedVersion(version)}
                      className="flex items-center space-x-1 text-sm text-blue-600 hover:text-blue-700"
                    >
                      <History className="w-4 h-4" />
                      <span>Select as Base</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default VersionControl; 