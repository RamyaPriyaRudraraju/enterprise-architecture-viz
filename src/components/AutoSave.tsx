import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  LucideSave, 
  LucideAlertCircle, 
  LucideCheck, 
  LucideX, 
  LucideRefreshCw,
  LucideClock,
  LucideFileWarning,
  LucideGitBranch,
  LucideUsers,
  LucideShield,
  LucideDownload,
  LucideUpload,
  LucideTrash2,
  LucideHistory,
  LucideRotateCcw
} from 'lucide-react';
import { EntityNode } from '@/types';

interface AutoSaveState {
  isEnabled: boolean;
  lastSaved: Date | null;
  unsavedChanges: boolean;
  savingInProgress: boolean;
  sessionId: string;
  conflicts: ConflictInfo[];
  recoveryData: RecoveryData | null;
}

interface ConflictInfo {
  id: string;
  type: 'TAB_CONFLICT' | 'SESSION_CONFLICT' | 'DATA_CONFLICT';
  description: string;
  timestamp: Date;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  resolution: 'AUTO' | 'MANUAL' | 'PENDING';
  data?: any;
}

interface RecoveryData {
  entities: EntityNode[];
  timestamp: Date;
  sessionId: string;
  userActions: UserAction[];
  metadata: {
    browserInfo: string;
    tabId: string;
    lastActivity: Date;
  };
}

interface UserAction {
  id: string;
  type: 'CREATE' | 'UPDATE' | 'DELETE' | 'MOVE' | 'IMPORT' | 'EXPORT';
  entityId?: string;
  timestamp: Date;
  data?: any;
}

interface AutoSaveProps {
  entities: EntityNode[];
  onSave: (data: EntityNode[]) => void;
  onRecover: (data: RecoveryData) => void;
  onConflictResolve: (conflictId: string, resolution: 'KEEP_LOCAL' | 'KEEP_REMOTE' | 'MERGE') => void;
}

const AutoSave: React.FC<AutoSaveProps> = ({
  entities,
  onSave,
  onRecover,
  onConflictResolve
}) => {
  const [autoSaveState, setAutoSaveState] = useState<AutoSaveState>({
    isEnabled: true,
    lastSaved: null,
    unsavedChanges: false,
    savingInProgress: false,
    sessionId: generateSessionId(),
    conflicts: [],
    recoveryData: null
  });

  const autoSaveInterval = useRef<NodeJS.Timeout | null>(null);
  const unsavedChangesTimeout = useRef<NodeJS.Timeout | null>(null);
  const lastSavedData = useRef<string>('');

  // Generate unique session ID
  function generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // Check for unsaved changes
  const checkForChanges = useCallback(() => {
    const currentData = JSON.stringify(entities);
    const hasChanges = currentData !== lastSavedData.current;
    
    setAutoSaveState(prev => ({
      ...prev,
      unsavedChanges: hasChanges
    }));

    return hasChanges;
  }, [entities]);

  // Auto-save functionality
  const performAutoSave = useCallback(async () => {
    if (!autoSaveState.isEnabled || autoSaveState.savingInProgress) return;

    const hasChanges = checkForChanges();
    if (!hasChanges) return;

    setAutoSaveState(prev => ({ ...prev, savingInProgress: true }));

    try {
      // Save to localStorage
      const saveData = {
        entities,
        timestamp: new Date(),
        sessionId: autoSaveState.sessionId,
        metadata: {
          browserInfo: navigator.userAgent,
          tabId: generateTabId(),
          lastActivity: new Date()
        }
      };

      localStorage.setItem('enterprise-arch-auto-save', JSON.stringify(saveData));
      lastSavedData.current = JSON.stringify(entities);

      setAutoSaveState(prev => ({
        ...prev,
        lastSaved: new Date(),
        unsavedChanges: false,
        savingInProgress: false
      }));

      console.log('Auto-save completed at:', new Date().toLocaleTimeString());
    } catch (error) {
      console.error('Auto-save failed:', error);
      setAutoSaveState(prev => ({ ...prev, savingInProgress: false }));
    }
  }, [entities, autoSaveState.isEnabled, autoSaveState.savingInProgress, autoSaveState.sessionId]);

  // Generate tab ID
  function generateTabId(): string {
    return `tab_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // Check for conflicts
  const checkForConflicts = useCallback(() => {
    const conflicts: ConflictInfo[] = [];

    // Check for multiple tabs
    const tabs = JSON.parse(localStorage.getItem('enterprise-arch-tabs') || '[]');
    const currentTabId = generateTabId();
    
    if (tabs.length > 1) {
      conflicts.push({
        id: 'tab-conflict',
        type: 'TAB_CONFLICT',
        description: `Multiple browser tabs detected (${tabs.length} tabs)`,
        timestamp: new Date(),
        severity: 'MEDIUM',
        resolution: 'PENDING'
      });
    }

    // Check for session conflicts
    const savedData = localStorage.getItem('enterprise-arch-auto-save');
    if (savedData) {
      const parsed = JSON.parse(savedData);
      if (parsed.sessionId !== autoSaveState.sessionId) {
        conflicts.push({
          id: 'session-conflict',
          type: 'SESSION_CONFLICT',
          description: 'Session conflict detected - different session ID',
          timestamp: new Date(),
          severity: 'HIGH',
          resolution: 'PENDING',
          data: parsed
        });
      }
    }

    setAutoSaveState(prev => ({
      ...prev,
      conflicts
    }));
  }, [autoSaveState.sessionId]);

  // Session recovery
  const performSessionRecovery = useCallback(() => {
    const savedData = localStorage.getItem('enterprise-arch-auto-save');
    if (!savedData) return;

    try {
      const recoveryData: RecoveryData = JSON.parse(savedData);
      
      // Check if recovery data is recent (within last 30 minutes)
      const timeDiff = Date.now() - new Date(recoveryData.timestamp).getTime();
      const isRecent = timeDiff < 30 * 60 * 1000; // 30 minutes

      if (isRecent) {
        setAutoSaveState(prev => ({
          ...prev,
          recoveryData
        }));
      } else {
        // Clear old recovery data
        localStorage.removeItem('enterprise-arch-auto-save');
      }
    } catch (error) {
      console.error('Session recovery failed:', error);
    }
  }, []);

  // Handle recovery
  const handleRecovery = useCallback((recoveryData: RecoveryData) => {
    onRecover(recoveryData);
    setAutoSaveState(prev => ({
      ...prev,
      recoveryData: null
    }));
  }, [onRecover]);

  // Handle conflict resolution
  const handleConflictResolve = useCallback((conflictId: string, resolution: 'KEEP_LOCAL' | 'KEEP_REMOTE' | 'MERGE') => {
    onConflictResolve(conflictId, resolution);
    
    setAutoSaveState(prev => ({
      ...prev,
      conflicts: prev.conflicts.filter(c => c.id !== conflictId)
    }));
  }, [onConflictResolve]);

  // Manual save
  const handleManualSave = useCallback(async () => {
    await performAutoSave();
    onSave(entities);
  }, [performAutoSave, onSave, entities]);

  // Discard changes
  const handleDiscardChanges = useCallback(() => {
    if (confirm('Are you sure you want to discard all unsaved changes?')) {
      localStorage.removeItem('enterprise-arch-auto-save');
      setAutoSaveState(prev => ({
        ...prev,
        unsavedChanges: false,
        lastSaved: null
      }));
      lastSavedData.current = '';
    }
  }, []);

  // Setup auto-save interval
  useEffect(() => {
    if (autoSaveState.isEnabled) {
      autoSaveInterval.current = setInterval(performAutoSave, 30000); // 30 seconds
    }

    return () => {
      if (autoSaveInterval.current) {
        clearInterval(autoSaveInterval.current);
      }
    };
  }, [autoSaveState.isEnabled, performAutoSave]);

  // Check for changes on entity updates
  useEffect(() => {
    if (unsavedChangesTimeout.current) {
      clearTimeout(unsavedChangesTimeout.current);
    }

    unsavedChangesTimeout.current = setTimeout(() => {
      checkForChanges();
    }, 1000); // Debounce change detection
  }, [entities, checkForChanges]);

  // Initialize session recovery
  useEffect(() => {
    performSessionRecovery();
    checkForConflicts();
  }, [performSessionRecovery, checkForConflicts]);

  // Track tab activity
  useEffect(() => {
    const handleTabActivity = () => {
      const tabs = JSON.parse(localStorage.getItem('enterprise-arch-tabs') || '[]');
      const currentTabId = generateTabId();
      
      if (!tabs.includes(currentTabId)) {
        tabs.push(currentTabId);
        localStorage.setItem('enterprise-arch-tabs', JSON.stringify(tabs));
      }
    };

    handleTabActivity();
    window.addEventListener('focus', handleTabActivity);
    window.addEventListener('beforeunload', () => {
      const tabs = JSON.parse(localStorage.getItem('enterprise-arch-tabs') || '[]');
      const currentTabId = generateTabId();
      const updatedTabs = tabs.filter((tab: string) => tab !== currentTabId);
      localStorage.setItem('enterprise-arch-tabs', JSON.stringify(updatedTabs));
    });

    return () => {
      window.removeEventListener('focus', handleTabActivity);
    };
  }, []);

  return (
    <>
      {/* Auto-save Status Indicator */}
      <div className="fixed top-4 right-4 z-50">
        <div className="flex items-center gap-2 p-2 bg-white rounded-lg shadow-lg border">
          {autoSaveState.savingInProgress ? (
            <div className="flex items-center gap-2 text-blue-600">
              <LucideRefreshCw className="w-4 h-4 animate-spin" />
              <span className="text-sm">Saving...</span>
            </div>
          ) : autoSaveState.unsavedChanges ? (
            <div className="flex items-center gap-2 text-orange-600">
              <LucideAlertCircle className="w-4 h-4" />
              <span className="text-sm">Unsaved changes</span>
              <button
                onClick={handleManualSave}
                className="p-1 hover:bg-blue-100 rounded"
                title="Save now"
              >
                <LucideSave className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-green-600">
              <LucideCheck className="w-4 h-4" />
              <span className="text-sm">All changes saved</span>
            </div>
          )}
          
          {autoSaveState.lastSaved && (
            <div className="flex items-center gap-1 text-xs text-gray-500">
              <LucideClock className="w-3 h-3" />
              <span>{autoSaveState.lastSaved.toLocaleTimeString()}</span>
            </div>
          )}
        </div>
      </div>

      {/* Session Recovery Dialog */}
      {autoSaveState.recoveryData && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-60">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <div className="flex items-center gap-3 mb-4">
              <LucideHistory className="w-6 h-6 text-blue-600" />
              <h3 className="text-lg font-semibold">Session Recovery</h3>
            </div>
            
            <p className="text-gray-600 mb-4">
              We found unsaved changes from a previous session. Would you like to recover them?
            </p>
            
            <div className="text-sm text-gray-500 mb-4">
              <div>Last saved: {autoSaveState.recoveryData.timestamp.toLocaleString()}</div>
              <div>Entities: {autoSaveState.recoveryData.entities.length}</div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => handleRecovery(autoSaveState.recoveryData!)}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
              >
                Recover
              </button>
              <button
                onClick={() => setAutoSaveState(prev => ({ ...prev, recoveryData: null }))}
                className="flex-1 px-4 py-2 border rounded hover:bg-gray-50"
              >
                Dismiss
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Conflicts Dialog */}
      {autoSaveState.conflicts.length > 0 && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-60">
          <div className="bg-white rounded-lg p-6 max-w-lg w-full mx-4 max-h-[80vh] overflow-y-auto">
            <div className="flex items-center gap-3 mb-4">
              <LucideAlertCircle className="w-6 h-6 text-orange-600" />
              <h3 className="text-lg font-semibold">Conflicts Detected</h3>
            </div>
            
            <div className="space-y-3 mb-4">
              {autoSaveState.conflicts.map((conflict) => (
                <div key={conflict.id} className="border rounded p-3">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium">{conflict.description}</span>
                    <span className={`px-2 py-1 rounded text-xs ${
                      conflict.severity === 'CRITICAL' ? 'bg-red-100 text-red-800' :
                      conflict.severity === 'HIGH' ? 'bg-orange-100 text-orange-800' :
                      conflict.severity === 'MEDIUM' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-blue-100 text-blue-800'
                    }`}>
                      {conflict.severity}
                    </span>
                  </div>
                  
                  <div className="text-sm text-gray-600 mb-2">
                    {conflict.timestamp.toLocaleString()}
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => handleConflictResolve(conflict.id, 'KEEP_LOCAL')}
                      className="px-3 py-1 text-xs bg-blue-600 text-white rounded hover:bg-blue-700"
                    >
                      Keep Local
                    </button>
                    <button
                      onClick={() => handleConflictResolve(conflict.id, 'KEEP_REMOTE')}
                      className="px-3 py-1 text-xs bg-green-600 text-white rounded hover:bg-green-700"
                    >
                      Keep Remote
                    </button>
                    <button
                      onClick={() => handleConflictResolve(conflict.id, 'MERGE')}
                      className="px-3 py-1 text-xs bg-purple-600 text-white rounded hover:bg-purple-700"
                    >
                      Merge
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-end">
              <button
                onClick={() => setAutoSaveState(prev => ({ ...prev, conflicts: [] }))}
                className="px-4 py-2 border rounded hover:bg-gray-50"
              >
                Dismiss
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Unsaved Changes Warning */}
      {autoSaveState.unsavedChanges && (
        <div className="fixed bottom-4 right-4 z-50">
          <div className="bg-orange-100 border border-orange-300 rounded-lg p-4 shadow-lg">
            <div className="flex items-center gap-3">
              <LucideFileWarning className="w-5 h-5 text-orange-600" />
              <div>
                <div className="font-medium text-orange-800">Unsaved Changes</div>
                <div className="text-sm text-orange-600">Your changes will be auto-saved</div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={handleManualSave}
                  className="px-3 py-1 bg-orange-600 text-white rounded text-sm hover:bg-orange-700"
                >
                  Save Now
                </button>
                <button
                  onClick={handleDiscardChanges}
                  className="px-3 py-1 border border-orange-300 text-orange-600 rounded text-sm hover:bg-orange-50"
                >
                  Discard
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default AutoSave; 