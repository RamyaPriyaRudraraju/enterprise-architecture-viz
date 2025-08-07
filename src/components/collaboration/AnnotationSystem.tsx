import React, { useState, useEffect } from 'react';
import { MessageSquare, AlertTriangle, Lightbulb, HelpCircle, Tag, Paperclip, Reply, CheckCircle, XCircle } from 'lucide-react';
import { Annotation } from '@/services/collaborationService';
import CollaborationService from '@/services/collaborationService';

interface AnnotationSystemProps {
  entityId: string;
  entityName: string;
  className?: string;
}

const getAnnotationIcon = (type: Annotation['type']) => {
  switch (type) {
    case 'note': return <MessageSquare className="w-4 h-4" />;
    case 'issue': return <AlertTriangle className="w-4 h-4" />;
    case 'suggestion': return <Lightbulb className="w-4 h-4" />;
    case 'question': return <HelpCircle className="w-4 h-4" />;
    default: return <MessageSquare className="w-4 h-4" />;
  }
};

const getPriorityColor = (priority: Annotation['priority']) => {
  switch (priority) {
    case 'low': return 'text-green-600 bg-green-100';
    case 'medium': return 'text-yellow-600 bg-yellow-100';
    case 'high': return 'text-orange-600 bg-orange-100';
    case 'critical': return 'text-red-600 bg-red-100';
    default: return 'text-gray-600 bg-gray-100';
  }
};

const getStatusColor = (status: Annotation['status']) => {
  switch (status) {
    case 'open': return 'text-blue-600 bg-blue-100';
    case 'resolved': return 'text-green-600 bg-green-100';
    case 'closed': return 'text-gray-600 bg-gray-100';
    default: return 'text-gray-600 bg-gray-100';
  }
};

export const AnnotationSystem: React.FC<AnnotationSystemProps> = ({
  entityId,
  entityName,
  className = '',
}) => {
  const [annotations, setAnnotations] = useState<Annotation[]>([]);
  const [isCreating, setIsCreating] = useState(false);
  const [selectedAnnotation, setSelectedAnnotation] = useState<Annotation | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newAnnotation, setNewAnnotation] = useState({
    type: 'note' as Annotation['type'],
    title: '',
    content: '',
    priority: 'medium' as Annotation['priority'],
    tags: [] as string[],
  });

  const collaborationService = new CollaborationService();

  useEffect(() => {
    loadAnnotations();
  }, [entityId]);

  const loadAnnotations = async () => {
    try {
      const annotations = await collaborationService.getAnnotations(entityId);
      setAnnotations(annotations);
    } catch (error) {
      console.error('Failed to load annotations:', error);
    }
  };

  const handleCreateAnnotation = async () => {
    if (!newAnnotation.title.trim() || !newAnnotation.content.trim()) return;

    setIsCreating(true);
    try {
      const annotation = await collaborationService.createAnnotation(
        entityId,
        newAnnotation.type,
        newAnnotation.title,
        newAnnotation.content,
        newAnnotation.priority,
        newAnnotation.tags
      );

      setAnnotations(prev => [annotation, ...prev]);
      setShowCreateForm(false);
      setNewAnnotation({
        type: 'note',
        title: '',
        content: '',
        priority: 'medium',
        tags: [],
      });
    } catch (error) {
      console.error('Failed to create annotation:', error);
    } finally {
      setIsCreating(false);
    }
  };

  const handleAddReply = async (annotationId: string, content: string) => {
    try {
      const updatedAnnotation = await collaborationService.addAnnotationReply(annotationId, content);
      setAnnotations(prev => 
        prev.map(ann => ann.id === annotationId ? updatedAnnotation : ann)
      );
    } catch (error) {
      console.error('Failed to add reply:', error);
    }
  };

  const handleUpdateStatus = async (annotationId: string, status: Annotation['status']) => {
    try {
      const updatedAnnotation = await collaborationService.updateAnnotation(annotationId, { status });
      setAnnotations(prev => 
        prev.map(ann => ann.id === annotationId ? updatedAnnotation : ann)
      );
    } catch (error) {
      console.error('Failed to update annotation:', error);
    }
  };

  const addTag = (tag: string) => {
    if (tag.trim() && !newAnnotation.tags.includes(tag.trim())) {
      setNewAnnotation(prev => ({
        ...prev,
        tags: [...prev.tags, tag.trim()],
      }));
    }
  };

  const removeTag = (tagToRemove: string) => {
    setNewAnnotation(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove),
    }));
  };

  return (
    <div className={`bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 ${className}`}>
      {/* Header */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Annotations for {entityName}
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {annotations.length} annotation{annotations.length !== 1 ? 's' : ''}
            </p>
          </div>
          <button
            onClick={() => setShowCreateForm(true)}
            className="btn btn-primary btn-sm flex items-center space-x-2"
          >
            <MessageSquare className="w-4 h-4" />
            <span>Add Annotation</span>
          </button>
        </div>
      </div>

      {/* Create Annotation Form */}
      {showCreateForm && (
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
          <h4 className="font-medium text-gray-900 dark:text-white mb-3">Create New Annotation</h4>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Type
                </label>
                <select
                  value={newAnnotation.type}
                  onChange={(e) => setNewAnnotation(prev => ({ ...prev, type: e.target.value as Annotation['type'] }))}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                >
                  <option value="note">Note</option>
                  <option value="issue">Issue</option>
                  <option value="suggestion">Suggestion</option>
                  <option value="question">Question</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Priority
                </label>
                <select
                  value={newAnnotation.priority}
                  onChange={(e) => setNewAnnotation(prev => ({ ...prev, priority: e.target.value as Annotation['priority'] }))}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="critical">Critical</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Title
              </label>
              <input
                type="text"
                value={newAnnotation.title}
                onChange={(e) => setNewAnnotation(prev => ({ ...prev, title: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                placeholder="Enter annotation title"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Content
              </label>
              <textarea
                value={newAnnotation.content}
                onChange={(e) => setNewAnnotation(prev => ({ ...prev, content: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                rows={3}
                placeholder="Enter annotation content"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Tags
              </label>
              <div className="flex flex-wrap gap-2 mb-2">
                {newAnnotation.tags.map((tag, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200"
                  >
                    {tag}
                    <button
                      onClick={() => removeTag(tag)}
                      className="ml-1 text-blue-600 hover:text-blue-800"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
              <input
                type="text"
                placeholder="Add tag and press Enter"
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addTag(e.currentTarget.value);
                    e.currentTarget.value = '';
                  }
                }}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
              />
            </div>

            <div className="flex items-center justify-end space-x-3">
              <button
                onClick={() => setShowCreateForm(false)}
                className="btn btn-outline btn-sm"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateAnnotation}
                disabled={!newAnnotation.title.trim() || !newAnnotation.content.trim() || isCreating}
                className="btn btn-primary btn-sm"
              >
                {isCreating ? 'Creating...' : 'Create Annotation'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Annotations List */}
      <div className="p-4">
        {annotations.length === 0 ? (
          <div className="text-center py-8 text-gray-500 dark:text-gray-400">
            <MessageSquare className="w-12 h-12 mx-auto mb-4 text-gray-400" />
            <p>No annotations yet</p>
            <p className="text-sm mt-2">Create the first annotation to get started</p>
          </div>
        ) : (
          <div className="space-y-4">
            {annotations.map((annotation) => (
              <div key={annotation.id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center space-x-3">
                    {getAnnotationIcon(annotation.type)}
                    <div>
                      <h4 className="font-medium text-gray-900 dark:text-white">{annotation.title}</h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        by {annotation.author} • {annotation.createdAt.toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(annotation.priority)}`}>
                      {annotation.priority}
                    </span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(annotation.status)}`}>
                      {annotation.status}
                    </span>
                  </div>
                </div>

                <p className="text-gray-700 dark:text-gray-300 mb-3">{annotation.content}</p>

                {annotation.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-3">
                    {annotation.tags.map((tag, index) => (
                      <span
                        key={index}
                        className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300"
                      >
                        <Tag className="w-3 h-3 mr-1" />
                        {tag}
                      </span>
                    ))}
                  </div>
                )}

                {/* Status Actions */}
                <div className="flex items-center space-x-2 mb-3">
                  {annotation.status === 'open' && (
                    <>
                      <button
                        onClick={() => handleUpdateStatus(annotation.id, 'resolved')}
                        className="flex items-center space-x-1 text-sm text-green-600 hover:text-green-700"
                      >
                        <CheckCircle className="w-4 h-4" />
                        <span>Resolve</span>
                      </button>
                      <button
                        onClick={() => handleUpdateStatus(annotation.id, 'closed')}
                        className="flex items-center space-x-1 text-sm text-gray-600 hover:text-gray-700"
                      >
                        <XCircle className="w-4 h-4" />
                        <span>Close</span>
                      </button>
                    </>
                  )}
                  {annotation.status === 'resolved' && (
                    <button
                      onClick={() => handleUpdateStatus(annotation.id, 'closed')}
                      className="flex items-center space-x-1 text-sm text-gray-600 hover:text-gray-700"
                    >
                      <XCircle className="w-4 h-4" />
                      <span>Close</span>
                    </button>
                  )}
                </div>

                {/* Replies */}
                {annotation.replies.length > 0 && (
                  <div className="mt-3 pl-4 border-l-2 border-gray-200 dark:border-gray-700">
                    <h5 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Replies</h5>
                    <div className="space-y-2">
                      {annotation.replies.map((reply, index) => (
                        <div key={index} className="text-sm">
                          <p className="text-gray-600 dark:text-gray-400">
                            <span className="font-medium">{reply.author}</span> • {reply.createdAt.toLocaleDateString()}
                          </p>
                          <p className="text-gray-700 dark:text-gray-300">{reply.content}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Add Reply */}
                <div className="mt-3">
                  <button
                    onClick={() => setSelectedAnnotation(selectedAnnotation?.id === annotation.id ? null : annotation)}
                    className="flex items-center space-x-1 text-sm text-blue-600 hover:text-blue-700"
                  >
                    <Reply className="w-4 h-4" />
                    <span>Add Reply</span>
                  </button>
                  {selectedAnnotation?.id === annotation.id && (
                    <div className="mt-2">
                      <textarea
                        placeholder="Write a reply..."
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                        rows={2}
                        onKeyPress={(e) => {
                          if (e.key === 'Enter' && e.ctrlKey) {
                            e.preventDefault();
                            const content = e.currentTarget.value.trim();
                            if (content) {
                              handleAddReply(annotation.id, content);
                              e.currentTarget.value = '';
                              setSelectedAnnotation(null);
                            }
                          }
                        }}
                      />
                      <p className="text-xs text-gray-500 mt-1">Press Ctrl+Enter to send</p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AnnotationSystem; 