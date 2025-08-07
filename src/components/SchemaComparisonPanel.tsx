import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  GitBranch, 
  GitCommit, 
  Plus, 
  Minus, 
  Edit3, 
  FileText, 
  Download, 
  RefreshCw,
  AlertTriangle,
  CheckCircle,
  XCircle
} from 'lucide-react';
import { SchemaDifference } from '@/hooks/useSchemaOverview';

interface SchemaComparisonPanelProps {
  baselineSchema: string;
  comparisonSchema: string;
  differences: SchemaDifference[];
  onClose: () => void;
  onExportComparison: () => void;
}

const DifferenceIcon: React.FC<{ type: 'added' | 'removed' | 'modified' }> = ({ type }) => {
  switch (type) {
    case 'added':
      return <Plus size={16} className="text-green-600" />;
    case 'removed':
      return <Minus size={16} className="text-red-600" />;
    case 'modified':
      return <Edit3 size={16} className="text-yellow-600" />;
    default:
      return <FileText size={16} className="text-gray-600" />;
  }
};

const DifferenceBadge: React.FC<{ type: 'added' | 'removed' | 'modified' }> = ({ type }) => {
  const config = {
    added: { color: 'bg-green-100 text-green-800', label: 'Added' },
    removed: { color: 'bg-red-100 text-red-800', label: 'Removed' },
    modified: { color: 'bg-yellow-100 text-yellow-800', label: 'Modified' },
  };
  
  const { color, label } = config[type];
  
  return (
    <span className={`px-2 py-1 text-xs font-medium rounded-full ${color}`}>
      {label}
    </span>
  );
};

export const SchemaComparisonPanel: React.FC<SchemaComparisonPanelProps> = ({
  baselineSchema,
  comparisonSchema,
  differences,
  onClose,
  onExportComparison,
}) => {
  const [selectedDifference, setSelectedDifference] = useState<string | null>(null);
  const [filterType, setFilterType] = useState<'all' | 'added' | 'removed' | 'modified'>('all');

  const filteredDifferences = useMemo(() => {
    if (filterType === 'all') return differences;
    return differences.filter(diff => diff.type === filterType);
  }, [differences, filterType]);

  const statistics = useMemo(() => {
    const stats = {
      total: differences.length,
      added: differences.filter(d => d.type === 'added').length,
      removed: differences.filter(d => d.type === 'removed').length,
      modified: differences.filter(d => d.type === 'modified').length,
    };
    return stats;
  }, [differences]);

  const handleExportComparison = () => {
    const exportData = {
      baselineSchema,
      comparisonSchema,
      comparisonDate: new Date().toISOString(),
      statistics,
      differences: filteredDifferences,
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], {
      type: 'application/json',
    });

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `schema-comparison-${baselineSchema}-vs-${comparisonSchema}-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <motion.div
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden"
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        transition={{ duration: 0.2 }}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <GitBranch size={20} className="text-blue-600" />
              <h2 className="text-xl font-semibold text-gray-800">Schema Comparison</h2>
            </div>
            
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <span className="font-medium">{baselineSchema}</span>
              <span>vs</span>
              <span className="font-medium">{comparisonSchema}</span>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <button
              onClick={handleExportComparison}
              className="flex items-center space-x-2 px-3 py-2 text-sm text-blue-600 hover:bg-blue-50 rounded"
            >
              <Download size={16} />
              <span>Export</span>
            </button>
            
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded"
            >
              <XCircle size={20} />
            </button>
          </div>
        </div>

        {/* Statistics */}
        <div className="p-6 border-b border-gray-200">
          <div className="grid grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-800">{statistics.total}</div>
              <div className="text-sm text-gray-600">Total Changes</div>
            </div>
            
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{statistics.added}</div>
              <div className="text-sm text-gray-600">Added</div>
            </div>
            
            <div className="text-center">
              <div className="text-2xl font-bold text-red-600">{statistics.removed}</div>
              <div className="text-sm text-gray-600">Removed</div>
            </div>
            
            <div className="text-center">
              <div className="text-2xl font-bold text-yellow-600">{statistics.modified}</div>
              <div className="text-sm text-gray-600">Modified</div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center space-x-4">
            <span className="text-sm font-medium text-gray-700">Filter:</span>
            
            {(['all', 'added', 'removed', 'modified'] as const).map(type => (
              <button
                key={type}
                onClick={() => setFilterType(type)}
                className={`px-3 py-1 text-sm rounded-full transition-colors ${
                  filterType === type
                    ? 'bg-blue-100 text-blue-700'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {type.charAt(0).toUpperCase() + type.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Differences List */}
        <div className="flex-1 overflow-y-auto max-h-96">
          <AnimatePresence>
            {filteredDifferences.length === 0 ? (
              <motion.div
                className="p-8 text-center text-gray-500"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <CheckCircle size={48} className="mx-auto mb-4 text-green-500" />
                <p className="text-lg font-medium">No differences found</p>
                <p className="text-sm">The schemas are identical</p>
              </motion.div>
            ) : (
              <div className="p-4 space-y-2">
                {filteredDifferences.map((difference, index) => (
                  <motion.div
                    key={`${difference.entityId}-${index}`}
                    className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                      selectedDifference === difference.entityId
                        ? 'border-blue-300 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                    }`}
                    onClick={() => setSelectedDifference(difference.entityId)}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2, delay: index * 0.05 }}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <DifferenceIcon type={difference.type} />
                        
                        <div className="flex-1">
                          <div className="flex items-center space-x-2">
                            <h3 className="font-medium text-gray-800">{difference.entityName}</h3>
                            <DifferenceBadge type={difference.type} />
                          </div>
                          
                          <p className="text-sm text-gray-600 mt-1">{difference.details}</p>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <span className="text-xs text-gray-500">ID: {difference.entityId}</span>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-200 bg-gray-50">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4 text-sm text-gray-600">
              <div className="flex items-center space-x-1">
                <Plus size={14} className="text-green-600" />
                <span>Added entities</span>
              </div>
              
              <div className="flex items-center space-x-1">
                <Minus size={14} className="text-red-600" />
                <span>Removed entities</span>
              </div>
              
              <div className="flex items-center space-x-1">
                <Edit3 size={14} className="text-yellow-600" />
                <span>Modified entities</span>
              </div>
            </div>
            
            <button
              onClick={onClose}
              className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800 hover:bg-gray-200 rounded"
            >
              Close
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default SchemaComparisonPanel; 