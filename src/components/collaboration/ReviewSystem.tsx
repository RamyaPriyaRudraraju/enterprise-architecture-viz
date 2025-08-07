import React, { useState, useEffect } from 'react';
import { Eye, CheckCircle, XCircle, Clock, Users, AlertTriangle, MessageSquare, Send } from 'lucide-react';
import { Review, Version } from '@/services/collaborationService';
import CollaborationService from '@/services/collaborationService';

interface ReviewSystemProps {
  className?: string;
}

export const ReviewSystem: React.FC<ReviewSystemProps> = ({ className = '' }) => {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [selectedReview, setSelectedReview] = useState<Review | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newReview, setNewReview] = useState({
    title: '',
    description: '',
    dueDate: '',
    priority: 'medium' as Review['priority'],
    reviewers: [] as Array<{ userId: string; role: 'reviewer' | 'approver' | 'stakeholder' }>,
  });

  const collaborationService = new CollaborationService();

  useEffect(() => {
    loadReviews();
  }, []);

  const loadReviews = async () => {
    try {
      const reviews = await collaborationService.getReviews();
      setReviews(reviews);
    } catch (error) {
      console.error('Failed to load reviews:', error);
    }
  };

  const handleCreateReview = async () => {
    if (!newReview.title.trim() || !newReview.description.trim() || newReview.reviewers.length === 0) return;

    setIsCreating(true);
    try {
      // Mock version - in real implementation, this would be selected from available versions
      const mockVersion: Version = {
        id: 'mock-version',
        version: 'v1.0.0',
        name: 'Mock Version',
        description: 'Mock version for review',
        changes: [],
        author: 'current-user',
        createdAt: new Date(),
        isPublished: false,
        isArchived: false,
      };

      const review = await collaborationService.createReview(
        newReview.title,
        newReview.description,
        mockVersion,
        newReview.reviewers,
        new Date(newReview.dueDate),
        newReview.priority
      );

      setReviews(prev => [review, ...prev]);
      setShowCreateForm(false);
      setNewReview({
        title: '',
        description: '',
        dueDate: '',
        priority: 'medium',
        reviewers: [],
      });
    } catch (error) {
      console.error('Failed to create review:', error);
    } finally {
      setIsCreating(false);
    }
  };

  const handleSubmitReview = async (reviewId: string) => {
    try {
      const submittedReview = await collaborationService.submitReview(reviewId);
      setReviews(prev => 
        prev.map(r => r.id === reviewId ? submittedReview : r)
      );
    } catch (error) {
      console.error('Failed to submit review:', error);
    }
  };

  const handleApproveReview = async (reviewId: string, reviewerId: string, comments: string[] = []) => {
    try {
      const approvedReview = await collaborationService.approveReview(reviewId, reviewerId, comments);
      setReviews(prev => 
        prev.map(r => r.id === reviewId ? approvedReview : r)
      );
    } catch (error) {
      console.error('Failed to approve review:', error);
    }
  };

  const addReviewer = () => {
    setNewReview(prev => ({
      ...prev,
      reviewers: [...prev.reviewers, { userId: '', role: 'reviewer' }],
    }));
  };

  const removeReviewer = (index: number) => {
    setNewReview(prev => ({
      ...prev,
      reviewers: prev.reviewers.filter((_, i) => i !== index),
    }));
  };

  const updateReviewer = (index: number, field: 'userId' | 'role', value: string) => {
    setNewReview(prev => ({
      ...prev,
      reviewers: prev.reviewers.map((reviewer, i) => 
        i === index ? { ...reviewer, [field]: value } : reviewer
      ),
    }));
  };

  const getStatusColor = (status: Review['status']) => {
    switch (status) {
      case 'draft': return 'text-gray-600 bg-gray-100';
      case 'pending': return 'text-yellow-600 bg-yellow-100';
      case 'in_review': return 'text-blue-600 bg-blue-100';
      case 'approved': return 'text-green-600 bg-green-100';
      case 'rejected': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getPriorityColor = (priority: Review['priority']) => {
    switch (priority) {
      case 'low': return 'text-green-600 bg-green-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      case 'high': return 'text-orange-600 bg-orange-100';
      case 'critical': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getReviewerStatus = (review: Review, reviewerId: string) => {
    const reviewer = review.reviewers.find(r => r.userId === reviewerId);
    return reviewer?.status || 'pending';
  };

  return (
    <div className={`bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 ${className}`}>
      {/* Header */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Review System</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {reviews.length} review{reviews.length !== 1 ? 's' : ''}
            </p>
          </div>
          <button
            onClick={() => setShowCreateForm(true)}
            className="btn btn-primary btn-sm flex items-center space-x-2"
          >
            <Eye className="w-4 h-4" />
            <span>Create Review</span>
          </button>
        </div>
      </div>

      {/* Create Review Form */}
      {showCreateForm && (
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
          <h4 className="font-medium text-gray-900 dark:text-white mb-3">Create New Review</h4>
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Title
              </label>
              <input
                type="text"
                value={newReview.title}
                onChange={(e) => setNewReview(prev => ({ ...prev, title: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                placeholder="Enter review title"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Description
              </label>
              <textarea
                value={newReview.description}
                onChange={(e) => setNewReview(prev => ({ ...prev, description: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                rows={3}
                placeholder="Describe what needs to be reviewed"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Due Date
                </label>
                <input
                  type="datetime-local"
                  value={newReview.dueDate}
                  onChange={(e) => setNewReview(prev => ({ ...prev, dueDate: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Priority
                </label>
                <select
                  value={newReview.priority}
                  onChange={(e) => setNewReview(prev => ({ ...prev, priority: e.target.value as Review['priority'] }))}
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
                Reviewers
              </label>
              <div className="space-y-2">
                {newReview.reviewers.map((reviewer, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <input
                      type="text"
                      value={reviewer.userId}
                      onChange={(e) => updateReviewer(index, 'userId', e.target.value)}
                      className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                      placeholder="User ID or email"
                    />
                    <select
                      value={reviewer.role}
                      onChange={(e) => updateReviewer(index, 'role', e.target.value)}
                      className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                    >
                      <option value="reviewer">Reviewer</option>
                      <option value="approver">Approver</option>
                      <option value="stakeholder">Stakeholder</option>
                    </select>
                    <button
                      onClick={() => removeReviewer(index)}
                      className="p-2 text-red-500 hover:text-red-700"
                    >
                      ×
                    </button>
                  </div>
                ))}
                <button
                  onClick={addReviewer}
                  className="flex items-center space-x-1 text-sm text-blue-600 hover:text-blue-700"
                >
                  <Users className="w-4 h-4" />
                  <span>Add Reviewer</span>
                </button>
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
                onClick={handleCreateReview}
                disabled={!newReview.title.trim() || !newReview.description.trim() || newReview.reviewers.length === 0 || isCreating}
                className="btn btn-primary btn-sm"
              >
                {isCreating ? 'Creating...' : 'Create Review'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reviews List */}
      <div className="p-4">
        {reviews.length === 0 ? (
          <div className="text-center py-8 text-gray-500 dark:text-gray-400">
            <Eye className="w-12 h-12 mx-auto mb-4 text-gray-400" />
            <p>No reviews yet</p>
            <p className="text-sm mt-2">Create the first review to get started</p>
          </div>
        ) : (
          <div className="space-y-4">
            {reviews.map((review) => (
              <div key={review.id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h4 className="font-medium text-gray-900 dark:text-white">{review.title}</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      by {review.createdBy} • {review.createdAt.toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(review.status)}`}>
                      {review.status.replace('_', ' ')}
                    </span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(review.priority)}`}>
                      {review.priority}
                    </span>
                  </div>
                </div>

                <p className="text-gray-700 dark:text-gray-300 mb-3">{review.description}</p>

                <div className="mb-3">
                  <h5 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Reviewers</h5>
                  <div className="space-y-1">
                    {review.reviewers.map((reviewer, index) => (
                      <div key={index} className="flex items-center justify-between text-sm">
                        <div className="flex items-center space-x-2">
                          <span className="font-medium">{reviewer.userId}</span>
                          <span className="text-gray-500">({reviewer.role})</span>
                        </div>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          getReviewerStatus(review, reviewer.userId) === 'approved' ? 'text-green-600 bg-green-100' :
                          getReviewerStatus(review, reviewer.userId) === 'rejected' ? 'text-red-600 bg-red-100' :
                          'text-yellow-600 bg-yellow-100'
                        }`}>
                          {getReviewerStatus(review, reviewer.userId)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-400">
                  <div className="flex items-center space-x-2">
                    <Clock className="w-4 h-4" />
                    <span>Due: {review.dueDate.toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    {review.status === 'draft' && (
                      <button
                        onClick={() => handleSubmitReview(review.id)}
                        className="flex items-center space-x-1 text-sm text-blue-600 hover:text-blue-700"
                      >
                        <Send className="w-4 h-4" />
                        <span>Submit for Review</span>
                      </button>
                    )}
                    {review.status === 'in_review' && (
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleApproveReview(review.id, 'current-user')}
                          className="flex items-center space-x-1 text-sm text-green-600 hover:text-green-700"
                        >
                          <CheckCircle className="w-4 h-4" />
                          <span>Approve</span>
                        </button>
                        <button
                          onClick={() => handleApproveReview(review.id, 'current-user')}
                          className="flex items-center space-x-1 text-sm text-red-600 hover:text-red-700"
                        >
                          <XCircle className="w-4 h-4" />
                          <span>Reject</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ReviewSystem; 