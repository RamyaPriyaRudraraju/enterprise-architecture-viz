import React, { useState } from 'react';
import { Link, Copy, Edit, Trash2, Eye, MessageSquare, Settings, Calendar, Globe, Lock } from 'lucide-react';
import { ShareableLink } from '@/services/collaborationService';
import CollaborationService from '@/services/collaborationService';

interface ShareableLinkManagerProps {
  currentView: ShareableLink['viewType'];
  currentFilters: ShareableLink['filters'];
  onLinkCreated?: (link: ShareableLink) => void;
  className?: string;
}

export const ShareableLinkManager: React.FC<ShareableLinkManagerProps> = ({
  currentView,
  currentFilters,
  onLinkCreated,
  className = '',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [permissions, setPermissions] = useState<ShareableLink['permissions']>('view');
  const [isPublic, setIsPublic] = useState(false);
  const [expiresAt, setExpiresAt] = useState<string>('');
  const [links, setLinks] = useState<ShareableLink[]>([]);
  const [copiedLink, setCopiedLink] = useState<string | null>(null);

  const collaborationService = new CollaborationService();

  const handleCreateLink = async () => {
    if (!title.trim()) return;

    setIsCreating(true);
    try {
      const link = await collaborationService.createShareableLink(
        currentView,
        currentFilters,
        permissions,
        title,
        description,
        isPublic,
        expiresAt ? new Date(expiresAt) : undefined
      );

      setLinks(prev => [link, ...prev]);
      onLinkCreated?.(link);
      
      // Reset form
      setTitle('');
      setDescription('');
      setPermissions('view');
      setIsPublic(false);
      setExpiresAt('');
      setIsOpen(false);
    } catch (error) {
      console.error('Failed to create shareable link:', error);
    } finally {
      setIsCreating(false);
    }
  };

  const handleCopyLink = async (link: ShareableLink) => {
    try {
      await navigator.clipboard.writeText(link.url);
      setCopiedLink(link.id);
      setTimeout(() => setCopiedLink(null), 2000);
    } catch (error) {
      console.error('Failed to copy link:', error);
    }
  };

  const handleDeleteLink = async (linkId: string) => {
    try {
      await collaborationService.deleteShareableLink(linkId);
      setLinks(prev => prev.filter(link => link.id !== linkId));
    } catch (error) {
      console.error('Failed to delete link:', error);
    }
  };

  const getPermissionIcon = (permission: ShareableLink['permissions']) => {
    switch (permission) {
      case 'view': return <Eye className="w-4 h-4" />;
      case 'comment': return <MessageSquare className="w-4 h-4" />;
      case 'edit': return <Edit className="w-4 h-4" />;
      default: return <Eye className="w-4 h-4" />;
    }
  };

  const getPermissionLabel = (permission: ShareableLink['permissions']) => {
    switch (permission) {
      case 'view': return 'View Only';
      case 'comment': return 'Can Comment';
      case 'edit': return 'Can Edit';
      default: return 'View Only';
    }
  };

  return (
    <div className={className}>
      {/* Create Link Button */}
      <button
        onClick={() => setIsOpen(true)}
        className="btn btn-primary flex items-center space-x-2"
      >
        <Link className="w-4 h-4" />
        <span>Share View</span>
      </button>

      {/* Create Link Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black bg-opacity-50">
          <div className="flex items-center justify-center min-h-screen p-4">
            <div className="bg-white dark:bg-gray-800 rounded-lg max-w-md w-full">
              <div className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                  Create Shareable Link
                </h3>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Title
                    </label>
                    <input
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                      placeholder="Enter link title"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Description
                    </label>
                    <textarea
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                      rows={3}
                      placeholder="Enter link description"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Permissions
                    </label>
                    <select
                      value={permissions}
                      onChange={(e) => setPermissions(e.target.value as ShareableLink['permissions'])}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                    >
                      <option value="view">View Only</option>
                      <option value="comment">Can Comment</option>
                      <option value="edit">Can Edit</option>
                    </select>
                  </div>

                  <div className="flex items-center space-x-4">
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={isPublic}
                        onChange={(e) => setIsPublic(e.target.checked)}
                        className="mr-2"
                      />
                      <span className="text-sm text-gray-700 dark:text-gray-300">Public Link</span>
                    </label>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Expires At (Optional)
                    </label>
                    <input
                      type="datetime-local"
                      value={expiresAt}
                      onChange={(e) => setExpiresAt(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end space-x-3 mt-6">
                  <button
                    onClick={() => setIsOpen(false)}
                    className="btn btn-outline"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleCreateLink}
                    disabled={!title.trim() || isCreating}
                    className="btn btn-primary"
                  >
                    {isCreating ? 'Creating...' : 'Create Link'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Links List */}
      {links.length > 0 && (
        <div className="mt-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Your Shareable Links
          </h3>
          <div className="space-y-3">
            {links.map((link) => (
              <div key={link.id} className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <h4 className="font-medium text-gray-900 dark:text-white">{link.title}</h4>
                      <div className="flex items-center space-x-1">
                        {link.isPublic ? (
                          <Globe className="w-4 h-4 text-green-500" />
                        ) : (
                          <Lock className="w-4 h-4 text-gray-500" />
                        )}
                        {getPermissionIcon(link.permissions)}
                      </div>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                      {link.description}
                    </p>
                    <div className="flex items-center space-x-4 text-xs text-gray-500 dark:text-gray-400">
                      <span>Created: {link.createdAt.toLocaleDateString()}</span>
                      <span>Access: {link.accessCount} times</span>
                      {link.expiresAt && (
                        <span>Expires: {link.expiresAt.toLocaleDateString()}</span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => handleCopyLink(link)}
                      className="p-2 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
                      title="Copy link"
                    >
                      {copiedLink === link.id ? (
                        <div className="w-4 h-4 text-green-500">✓</div>
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                    <button
                      onClick={() => handleDeleteLink(link.id)}
                      className="p-2 text-red-500 hover:text-red-700"
                      title="Delete link"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <div className="mt-3 p-2 bg-gray-50 dark:bg-gray-700 rounded text-xs font-mono text-gray-600 dark:text-gray-400 break-all">
                  {link.url}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ShareableLinkManager; 