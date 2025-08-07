import React, { useState, useCallback, useMemo } from 'react';
import { 
  LucideGitBranch, 
  LucideHistory, 
  LucideRotateCcw, 
  LucideEye, 
  LucideEyeOff,
  LucidePlus,
  LucideMinus,
  LucideFileText,
  LucideUser,
  LucideClock,
  LucideMessageSquare,
  LucideCheck,
  LucideX,
  LucideArrowLeft,
  LucideArrowRight,
  LucideGitCommit,
  LucideGitCompare,
  LucideGitMerge,
  LucideGitPullRequest,
  LucideGitBranch as LucideGitBranchIcon
} from 'lucide-react';
import { EntityNode, DomainType, LayerType } from '@/types';

interface VersionChange {
  id: string;
  entityId: string;
  entityName: string;
  type: 'CREATE' | 'UPDATE' | 'DELETE' | 'MOVE' | 'RENAME';
  timestamp: Date;
  userId: string;
  username: string;
  userAvatar?: string;
  message: string;
  changes: {
    field: string;
    oldValue: any;
    newValue: any;
    type: 'ADD' | 'REMOVE' | 'MODIFY' | 'MOVE';
  }[];
  version: string;
  parentVersion?: string;
  isCommitted: boolean;
  isReverted: boolean;
}

interface VersionSnapshot {
  id: string;
  version: string;
  timestamp: Date;
  userId: string;
  username: string;
  message: string;
  entities: EntityNode[];
  changes: VersionChange[];
  isTagged: boolean;
  tagName?: string;
  tagColor?: string;
}

interface DiffLine {
  type: 'ADD' | 'REMOVE' | 'UNCHANGED';
  content: string;
  lineNumber?: number;
  entityId?: string;
  field?: string;
}

interface VersionControlProps {
  isVisible: boolean;
  onClose: () => void;
  currentEntities: EntityNode[];
  onRevert: (version: string) => void;
  onRestore: (entityId: string, version: string) => void;
}

const VersionControl: React.FC<VersionControlProps> = ({
  isVisible,
  onClose,
  currentEntities,
  onRevert,
  onRestore
}) => {
  const [selectedVersion, setSelectedVersion] = useState<string>('');
  const [showDiff, setShowDiff] = useState(false);
  const [diffMode, setDiffMode] = useState<'unified' | 'split'>('unified');
  const [selectedEntity, setSelectedEntity] = useState<string>('');
  const [commitMessage, setCommitMessage] = useState('');
  const [showCommitDialog, setShowCommitDialog] = useState(false);

  // Mock version history - in real implementation this would come from a backend
  const versionHistory: VersionSnapshot[] = useMemo(() => [
    {
      id: 'v1.0.0',
      version: '1.0.0',
      timestamp: new Date('2024-01-15T10:00:00'),
      userId: 'user1',
      username: 'John Doe',
      message: 'Initial enterprise architecture setup',
      entities: currentEntities,
      changes: [],
      isTagged: true,
      tagName: 'Initial Release',
      tagColor: 'bg-green-500'
    },
    {
      id: 'v1.1.0',
      version: '1.1.0',
      timestamp: new Date('2024-01-20T14:30:00'),
      userId: 'user2',
      username: 'Jane Smith',
      message: 'Added HR Strategy and Workplace Planning entities',
      entities: currentEntities,
      changes: [
        {
          id: 'change1',
          entityId: 'hr-strategy',
          entityName: 'HR Strategy',
          type: 'CREATE',
          timestamp: new Date('2024-01-20T14:30:00'),
          userId: 'user2',
          username: 'Jane Smith',
          message: 'Created HR Strategy entity',
          changes: [
            {
              field: 'name',
              oldValue: null,
              newValue: 'HR Strategy',
              type: 'ADD'
            },
            {
              field: 'level',
              oldValue: null,
              newValue: 'STRATEGIC',
              type: 'ADD'
            }
          ],
          version: '1.1.0',
          isCommitted: true,
          isReverted: false
        }
      ],
      isTagged: true,
      tagName: 'HR Module',
      tagColor: 'bg-blue-500'
    },
    {
      id: 'v1.2.0',
      version: '1.2.0',
      timestamp: new Date('2024-01-25T09:15:00'),
      userId: 'user1',
      username: 'John Doe',
      message: 'Updated entity attributes and relationships',
      entities: currentEntities,
      changes: [
        {
          id: 'change2',
          entityId: 'hr-strategy',
          entityName: 'HR Strategy',
          type: 'UPDATE',
          timestamp: new Date('2024-01-25T09:15:00'),
          userId: 'user1',
          username: 'John Doe',
          message: 'Added strategic_priorities attribute',
          changes: [
            {
              field: 'attributes',
              oldValue: 'strategic_plan_id (FK)',
              newValue: 'strategic_priorities,strategic_plan_id (FK)',
              type: 'MODIFY'
            }
          ],
          version: '1.2.0',
          parentVersion: '1.1.0',
          isCommitted: true,
          isReverted: false
        }
      ],
      isTagged: false
    }
  ], [currentEntities]);

  const generateDiff = useCallback((oldEntity: EntityNode, newEntity: EntityNode): DiffLine[] => {
    const diff: DiffLine[] = [];
    
    // Compare entity properties
    const oldProps = {
      name: oldEntity.name,
      type: oldEntity.type,
      layer: oldEntity.layer,
      domain: oldEntity.domain,
      attributes: oldEntity.children?.length || 0
    };
    
    const newProps = {
      name: newEntity.name,
      type: newEntity.type,
      layer: newEntity.layer,
      domain: newEntity.domain,
      attributes: newEntity.children?.length || 0
    };

    Object.entries(oldProps).forEach(([key, oldValue]) => {
      const newValue = newProps[key as keyof typeof newProps];
      if (oldValue !== newValue) {
        diff.push({
          type: 'REMOVE',
          content: `- ${key}: ${oldValue}`,
          entityId: oldEntity.id,
          field: key
        });
        diff.push({
          type: 'ADD',
          content: `+ ${key}: ${newValue}`,
          entityId: newEntity.id,
          field: key
        });
      } else {
        diff.push({
          type: 'UNCHANGED',
          content: `  ${key}: ${oldValue}`,
          entityId: oldEntity.id,
          field: key
        });
      }
    });

    return diff;
  }, []);

  const handleRevert = useCallback((version: string) => {
    if (confirm(`Are you sure you want to revert to version ${version}?`)) {
      onRevert(version);
      setSelectedVersion('');
    }
  }, [onRevert]);

  const handleRestore = useCallback((entityId: string, version: string) => {
    if (confirm(`Are you sure you want to restore this entity to version ${version}?`)) {
      onRestore(entityId, version);
    }
  }, [onRestore]);

  const handleCommit = useCallback(() => {
    if (commitMessage.trim()) {
      // TODO: Implement commit functionality
      console.log('Committing changes:', commitMessage);
      setCommitMessage('');
      setShowCommitDialog(false);
    }
  }, [commitMessage]);

  const selectedSnapshot = useMemo(() => 
    versionHistory.find(v => v.version === selectedVersion),
    [versionHistory, selectedVersion]
  );

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-6xl w-full mx-4 max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <div className="flex items-center gap-3">
            <LucideGitBranch className="w-6 h-6 text-blue-600" />
            <h2 className="text-2xl font-bold">Version Control</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded transition-colors"
          >
            <LucideX className="w-5 h-5" />
          </button>
        </div>

        <div className="flex h-[calc(90vh-120px)]">
          {/* Version History Sidebar */}
          <div className="w-1/3 border-r overflow-y-auto">
            <div className="p-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">Version History</h3>
                <button
                  onClick={() => setShowCommitDialog(true)}
                  className="flex items-center gap-2 px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700"
                >
                  <LucideGitCommit className="w-4 h-4" />
                  Commit
                </button>
              </div>

              <div className="space-y-3">
                {versionHistory.map((snapshot) => (
                  <div
                    key={snapshot.id}
                    onClick={() => setSelectedVersion(snapshot.version)}
                    className={`p-3 rounded border cursor-pointer transition-colors ${
                      selectedVersion === snapshot.version
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <LucideGitBranchIcon className="w-4 h-4 text-gray-500" />
                        <span className="font-mono text-sm font-medium">
                          {snapshot.version}
                        </span>
                        {snapshot.isTagged && (
                          <span className={`px-2 py-1 rounded text-xs text-white ${snapshot.tagColor}`}>
                            {snapshot.tagName}
                          </span>
                        )}
                      </div>
                      <span className="text-xs text-gray-500">
                        {snapshot.timestamp.toLocaleDateString()}
                      </span>
                    </div>
                    
                    <div className="text-sm font-medium mb-1">
                      {snapshot.message}
                    </div>
                    
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                      <LucideUser className="w-3 h-3" />
                      <span>{snapshot.username}</span>
                      <LucideClock className="w-3 h-3" />
                      <span>{snapshot.timestamp.toLocaleTimeString()}</span>
                    </div>

                    {snapshot.changes.length > 0 && (
                      <div className="mt-2 text-xs text-gray-600">
                        {snapshot.changes.length} change(s)
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1 flex flex-col">
            {selectedSnapshot ? (
              <>
                {/* Version Details */}
                <div className="p-4 border-b">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-lg font-semibold">
                        Version {selectedSnapshot.version}
                      </h3>
                      <p className="text-gray-600">{selectedSnapshot.message}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setShowDiff(!showDiff)}
                        className="flex items-center gap-2 px-3 py-1 border rounded hover:bg-gray-50"
                      >
                        {showDiff ? <LucideEyeOff className="w-4 h-4" /> : <LucideEye className="w-4 h-4" />}
                        {showDiff ? 'Hide' : 'Show'} Diff
                      </button>
                      <button
                        onClick={() => handleRevert(selectedSnapshot.version)}
                        className="flex items-center gap-2 px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700"
                      >
                        <LucideRotateCcw className="w-4 h-4" />
                        Revert
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 text-sm text-gray-600">
                    <div className="flex items-center gap-1">
                      <LucideUser className="w-4 h-4" />
                      <span>{selectedSnapshot.username}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <LucideClock className="w-4 h-4" />
                      <span>{selectedSnapshot.timestamp.toLocaleString()}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <LucideGitBranch className="w-4 h-4" />
                      <span>{selectedSnapshot.entities.length} entities</span>
                    </div>
                  </div>
                </div>

                {/* Changes List */}
                <div className="flex-1 overflow-y-auto p-4">
                  <h4 className="font-medium mb-4">Changes</h4>
                  <div className="space-y-3">
                    {selectedSnapshot.changes.map((change) => (
                      <div key={change.id} className="border rounded p-3">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <div className={`w-2 h-2 rounded-full ${
                              change.type === 'CREATE' ? 'bg-green-500' :
                              change.type === 'UPDATE' ? 'bg-blue-500' :
                              change.type === 'DELETE' ? 'bg-red-500' :
                              'bg-yellow-500'
                            }`} />
                            <span className="font-medium">{change.entityName}</span>
                            <span className="text-xs text-gray-500">({change.type})</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-gray-500">
                              {change.timestamp.toLocaleTimeString()}
                            </span>
                            <button
                              onClick={() => handleRestore(change.entityId, selectedSnapshot.version)}
                              className="text-xs text-blue-600 hover:text-blue-700"
                            >
                              Restore
                            </button>
                          </div>
                        </div>
                        
                        <div className="text-sm text-gray-600 mb-2">
                          {change.message}
                        </div>

                        {showDiff && change.changes.length > 0 && (
                          <div className="bg-gray-50 rounded p-2 text-xs font-mono">
                            {change.changes.map((fieldChange, index) => (
                              <div key={index} className="mb-1">
                                <div className="text-red-600">
                                  - {fieldChange.field}: {fieldChange.oldValue || 'null'}
                                </div>
                                <div className="text-green-600">
                                  + {fieldChange.field}: {fieldChange.newValue || 'null'}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center text-gray-500">
                <div className="text-center">
                  <LucideGitBranch className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                  <p>Select a version to view details</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Commit Dialog */}
        {showCommitDialog && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-60">
            <div className="bg-white rounded-lg p-6 w-96">
              <h3 className="text-lg font-semibold mb-4">Commit Changes</h3>
              <textarea
                value={commitMessage}
                onChange={(e) => setCommitMessage(e.target.value)}
                placeholder="Enter commit message..."
                className="w-full p-3 border rounded mb-4 h-24 resize-none"
              />
              <div className="flex justify-end gap-2">
                <button
                  onClick={() => setShowCommitDialog(false)}
                  className="px-4 py-2 border rounded hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCommit}
                  disabled={!commitMessage.trim()}
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
                >
                  Commit
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default VersionControl; 