import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, FileText, Database, X, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { useAppContext } from '@/contexts/AppContext';
import { ExcelParserService } from '@/services/excelParser';
import { UnifiedDataImporter, ImportSource } from '@/services/unifiedDataImporter';

interface FileUploadProps {
  isOpen: boolean;
  onClose: () => void;
}

interface UploadProgress {
  file: File;
  progress: number;
  status: 'uploading' | 'processing' | 'completed' | 'error';
  message?: string;
}

export const FileUpload: React.FC<FileUploadProps> = ({ isOpen, onClose }) => {
  const { dispatch } = useAppContext();
  const [dragActive, setDragActive] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<UploadProgress[]>([]);
  const [selectedVendor, setSelectedVendor] = useState<string>('postgresql');
  const [importOptions, setImportOptions] = useState({
    autoDetectRelationships: true,
    inferDataTypes: true,
    validateConstraints: true,
    generateIndexes: true,
    mergeDuplicates: true,
    preserveComments: true,
  });

  const supportedVendors = [
    { value: 'postgresql', label: 'PostgreSQL' },
    { value: 'mysql', label: 'MySQL' },
    { value: 'sqlserver', label: 'SQL Server' },
    { value: 'oracle', label: 'Oracle' },
  ];

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const files = Array.from(e.dataTransfer.files);
    handleFiles(files);
  }, []);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    handleFiles(files);
  }, []);

  const handleFiles = useCallback(async (files: File[]) => {
    const importer = new UnifiedDataImporter();
    const sources: ImportSource[] = [];

    // Initialize upload progress
    const progress: UploadProgress[] = files.map(file => ({
      file,
      progress: 0,
      status: 'uploading',
    }));
    setUploadProgress(progress);

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const fileIndex = progress.findIndex(p => p.file === file);
      
      try {
        // Update progress to processing
        setUploadProgress(prev => prev.map((p, idx) => 
          idx === fileIndex ? { ...p, status: 'processing', progress: 50 } : p
        ));

        // Determine file type and create appropriate source
        if (file.name.endsWith('.xlsx') || file.name.endsWith('.xls')) {
          sources.push({
            type: 'excel',
            file,
            options: importOptions,
          });
        } else if (file.name.endsWith('.sql') || file.name.endsWith('.ddl')) {
          const content = await file.text();
          sources.push({
            type: 'ddl',
            content,
            vendor: selectedVendor,
            options: importOptions,
          });
        } else if (file.name.endsWith('.md') || file.name.endsWith('.txt')) {
          const content = await file.text();
          sources.push({
            type: 'documentation',
            content,
            options: importOptions,
          });
        } else {
          throw new Error(`Unsupported file type: ${file.name}`);
        }

        // Update progress to completed
        setUploadProgress(prev => prev.map((p, idx) => 
          idx === fileIndex ? { ...p, status: 'completed', progress: 100 } : p
        ));

      } catch (error) {
        // Update progress to error
        setUploadProgress(prev => prev.map((p, idx) => 
          idx === fileIndex ? { 
            ...p, 
            status: 'error', 
            progress: 0,
            message: error instanceof Error ? error.message : 'Unknown error'
          } : p
        ));
      }
    }

    // Import from all sources
    if (sources.length > 0) {
      try {
        const result = await importer.importFromMultipleSources(sources);
        
        if (result.entities.length > 0) {
          // Reset layout for new data to ensure proper positioning
          dispatch({ type: 'RESET_LAYOUT_FOR_NEW_DATA', payload: result.entities });
          
          // Show success message with statistics
          const stats = result.statistics;
          const message = `Successfully imported ${stats.totalEntities} entities from ${sources.length} sources:
            - Excel: ${stats.sourceBreakdown.excel}
            - DDL: ${stats.sourceBreakdown.ddl}
            - Documentation: ${stats.sourceBreakdown.documentation}
            - Tables: ${stats.entityTypes.tables}
            - Views: ${stats.entityTypes.views}
            - Procedures: ${stats.entityTypes.procedures}`;
          
          console.log(message);
          
          // Close the modal after successful import
          onClose();
        }

        if (result.errors.length > 0) {
          console.error('Import errors:', result.errors);
        }

        if (result.warnings.length > 0) {
          console.warn('Import warnings:', result.warnings);
        }

      } catch (error) {
        console.error('Import failed:', error);
      }
    }

    // Clear progress after a delay
    setTimeout(() => {
      setUploadProgress([]);
    }, 3000);
  }, [dispatch, selectedVendor, importOptions, onClose]);

  const getFileIcon = (fileName: string) => {
    if (fileName.endsWith('.xlsx') || fileName.endsWith('.xls')) {
      return <FileText className="w-6 h-6 text-blue-500" />;
    } else if (fileName.endsWith('.sql') || fileName.endsWith('.ddl')) {
      return <Database className="w-6 h-6 text-green-500" />;
    } else {
      return <FileText className="w-6 h-6 text-gray-500" />;
    }
  };

  const getStatusIcon = (status: UploadProgress['status']) => {
    switch (status) {
      case 'uploading':
        return <Loader2 className="w-4 h-4 animate-spin text-blue-500" />;
      case 'processing':
        return <Loader2 className="w-4 h-4 animate-spin text-yellow-500" />;
      case 'completed':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'error':
        return <AlertCircle className="w-4 h-4 text-red-500" />;
      default:
        return null;
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-hidden"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-800">Import Data</h2>
              <button
                onClick={onClose}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 space-y-6">
              {/* Import Options */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium text-gray-700">Import Options</h3>
                
                {/* Database Vendor Selection */}
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">
                    Database Vendor (for DDL files)
                  </label>
                  <select
                    value={selectedVendor}
                    onChange={(e) => setSelectedVendor(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    {supportedVendors.map(vendor => (
                      <option key={vendor.value} value={vendor.value}>
                        {vendor.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Import Options */}
                <div className="grid grid-cols-2 gap-4">
                  <label className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={importOptions.autoDetectRelationships}
                      onChange={(e) => setImportOptions(prev => ({ ...prev, autoDetectRelationships: e.target.checked }))}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-700">Auto-detect relationships</span>
                  </label>
                  
                  <label className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={importOptions.inferDataTypes}
                      onChange={(e) => setImportOptions(prev => ({ ...prev, inferDataTypes: e.target.checked }))}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-700">Infer data types</span>
                  </label>
                  
                  <label className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={importOptions.validateConstraints}
                      onChange={(e) => setImportOptions(prev => ({ ...prev, validateConstraints: e.target.checked }))}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-700">Validate constraints</span>
                  </label>
                  
                  <label className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={importOptions.generateIndexes}
                      onChange={(e) => setImportOptions(prev => ({ ...prev, generateIndexes: e.target.checked }))}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-700">Generate indexes</span>
                  </label>
                  
                  <label className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={importOptions.mergeDuplicates}
                      onChange={(e) => setImportOptions(prev => ({ ...prev, mergeDuplicates: e.target.checked }))}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-700">Merge duplicates</span>
                  </label>
                  
                  <label className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={importOptions.preserveComments}
                      onChange={(e) => setImportOptions(prev => ({ ...prev, preserveComments: e.target.checked }))}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-700">Preserve comments</span>
                  </label>
                </div>
              </div>

              {/* File Upload Area */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium text-gray-700">Upload Files</h3>
                
                <div
                  className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                    dragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-gray-400'
                  }`}
                  onDragEnter={handleDrag}
                  onDragLeave={handleDrag}
                  onDragOver={handleDrag}
                  onDrop={handleDrop}
                >
                  <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-lg font-medium text-gray-700 mb-2">
                    Drag and drop files here, or click to select
                  </p>
                  <p className="text-sm text-gray-500 mb-4">
                    Supports Excel (.xlsx, .xls), DDL (.sql, .ddl), and documentation files (.md, .txt)
                  </p>
                  
                  <input
                    type="file"
                    multiple
                    accept=".xlsx,.xls,.sql,.ddl,.md,.txt"
                    onChange={handleFileSelect}
                    className="hidden"
                    id="file-upload"
                  />
                  <label
                    htmlFor="file-upload"
                    className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 cursor-pointer transition-colors"
                  >
                    Choose Files
                  </label>
                </div>
              </div>

              {/* Upload Progress */}
              {uploadProgress.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-lg font-medium text-gray-700">Upload Progress</h3>
                  
                  <div className="space-y-2">
                    {uploadProgress.map((item, index) => (
                      <div key={index} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                        {getFileIcon(item.file.name)}
                        
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-700 truncate">
                            {item.file.name}
                          </p>
                          <p className="text-xs text-gray-500">
                            {(item.file.size / 1024).toFixed(1)} KB
                          </p>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          {getStatusIcon(item.status)}
                          <span className="text-xs text-gray-500">
                            {item.status === 'error' && item.message ? item.message : item.status}
                          </span>
                        </div>
                        
                        <div className="w-16">
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                              style={{ width: `${item.progress}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Supported Formats */}
              <div className="space-y-3">
                <h3 className="text-lg font-medium text-gray-700">Supported Formats</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-4 border border-gray-200 rounded-lg">
                    <div className="flex items-center space-x-2 mb-2">
                      <FileText className="w-5 h-5 text-blue-500" />
                      <span className="font-medium text-gray-700">Excel Files</span>
                    </div>
                    <p className="text-sm text-gray-600">
                      Import entity data from Excel spreadsheets (.xlsx, .xls)
                    </p>
                  </div>
                  
                  <div className="p-4 border border-gray-200 rounded-lg">
                    <div className="flex items-center space-x-2 mb-2">
                      <Database className="w-5 h-5 text-green-500" />
                      <span className="font-medium text-gray-700">DDL Files</span>
                    </div>
                    <p className="text-sm text-gray-600">
                      Parse database schemas from SQL DDL files (.sql, .ddl)
                    </p>
                  </div>
                  
                  <div className="p-4 border border-gray-200 rounded-lg">
                    <div className="flex items-center space-x-2 mb-2">
                      <FileText className="w-5 h-5 text-purple-500" />
                      <span className="font-medium text-gray-700">Documentation</span>
                    </div>
                    <p className="text-sm text-gray-600">
                      Extract entity information from documentation (.md, .txt)
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-end space-x-3 p-6 border-t border-gray-200">
              <button
                onClick={onClose}
                className="px-4 py-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors"
              >
                Cancel
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default FileUpload; 