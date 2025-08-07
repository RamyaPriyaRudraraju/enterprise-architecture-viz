import React, { useCallback, useState } from 'react';
import { Upload, FileText, X, CheckCircle, AlertCircle, Download, Eye } from 'lucide-react';
import { useAppContext } from '@/contexts/AppContext';
import { ExcelParserService, ParseProgress, ParseResult } from '@/services/excelParser';
import { EntityNode } from '@/types';
import Button from './Button';
import Notification from './Notification';
import ProgressIndicator from './ProgressIndicator';
import { useUIContext, useNotification, useError } from '@/context/UIContext';

interface UploadZoneProps {
  onFileUpload?: (entities: EntityNode[], result: ParseResult) => void;
  acceptedFileTypes?: string[];
  maxFileSize?: number; // in MB
}

const UploadZone: React.FC<UploadZoneProps> = ({
  onFileUpload,
  acceptedFileTypes = ['.xlsx', '.xls', '.csv', '.json'],
  maxFileSize = 50,
}) => {
  const { state, dispatch } = useAppContext();
  const [dragOver, setDragOver] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'uploading' | 'parsing' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [parseProgress, setParseProgress] = useState<ParseProgress | null>(null);
  const [parseResult, setParseResult] = useState<ParseResult | null>(null);
  const [previewData, setPreviewData] = useState<{ headers: string[]; data: any[][] } | null>(null);
  const [showPreview, setShowPreview] = useState(false);

  const { state: uiState } = useUIContext();
  const { showNotification, hideNotification } = useNotification();
  const { setError, clearError } = useError();

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
  }, []);

  const validateFile = async (file: File): Promise<string | null> => {
    // Check file type
    const fileExtension = '.' + file.name.split('.').pop()?.toLowerCase();
    if (!acceptedFileTypes.includes(fileExtension)) {
      return `File type ${fileExtension} is not supported. Accepted types: ${acceptedFileTypes.join(', ')}`;
    }

    // Check file size
    const fileSizeMB = file.size / (1024 * 1024);
    if (fileSizeMB > maxFileSize) {
      return `File size (${fileSizeMB.toFixed(2)}MB) exceeds maximum allowed size of ${maxFileSize}MB`;
    }

    // Additional validation for Excel files
    if (fileExtension === '.xlsx' || fileExtension === '.xls') {
      const validation = await excelParserUtils.validateExcelFile(file);
      if (!validation.valid) {
        return validation.error || 'Invalid Excel file';
      }
    }

    return null;
  };

  const processFile = async (file: File) => {
    setUploadStatus('uploading');
    setErrorMessage('');
    setParseResult(null);
    setPreviewData(null);
    dispatch({ type: 'SET_UPLOADING', payload: true });
    dispatch({ type: 'SET_UPLOAD_PROGRESS', payload: 0 });

    try {
      // For Excel files, use the parser service
      if (file.name.toLowerCase().endsWith('.xlsx') || file.name.toLowerCase().endsWith('.xls')) {
        setUploadStatus('parsing');
        
        // Create Excel parser service instance
        const excelParserService = new ExcelParserService();
        
        // Set up progress tracking
        excelParserService.setProgressCallback((progress: ParseProgress) => {
          setParseProgress(progress);
          dispatch({ type: 'SET_UPLOAD_PROGRESS', payload: progress.progress });
        });

        // Parse the Excel file
        const result = await excelParserService.parseExcelFile(file);
        setParseResult(result);
        
        // Reset layout for new data to ensure proper positioning
        dispatch({ type: 'RESET_LAYOUT_FOR_NEW_DATA', payload: result.entities });
        
        // Call the upload handler if provided
        if (onFileUpload) {
          await onFileUpload(result.entities, result);
        }

        setUploadStatus('success');
        setUploadedFiles(prev => [...prev, file]);
        
        // Show success message with summary
        const summary = result.summary;
        dispatch({ 
          type: 'SET_ERROR', 
          payload: result.errors.length > 0 
            ? `Parsed ${summary.validEntities} entities with ${result.errors.length} errors and ${result.warnings.length} warnings`
            : null
        });

      } else {
        // For other file types, handle differently
        throw new Error('Only Excel files (.xlsx, .xls) are currently supported');
      }
      
      // Auto-hide success message after 5 seconds
      setTimeout(() => {
        setUploadStatus('idle');
        setParseProgress(null);
      }, 5000);

    } catch (error) {
      setUploadStatus('error');
      setErrorMessage(error instanceof Error ? error.message : 'Upload failed');
      dispatch({ type: 'SET_ERROR', payload: error instanceof Error ? error.message : 'Upload failed' });
    } finally {
      dispatch({ type: 'SET_UPLOADING', payload: false });
      dispatch({ type: 'SET_UPLOAD_PROGRESS', payload: 0 });
    }
  };

  const handleDrop = useCallback(async (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);

    const files = Array.from(e.dataTransfer.files);
    
    for (const file of files) {
      const validationError = await validateFile(file);
      if (validationError) {
        setUploadStatus('error');
        setErrorMessage(validationError);
        return;
      }
      
      await processFile(file);
    }
  }, [onFileUpload]);

  const handleFileSelect = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    
    for (const file of files) {
      const validationError = await validateFile(file);
      if (validationError) {
        setUploadStatus('error');
        setErrorMessage(validationError);
        return;
      }
      
      await processFile(file);
    }

    // Reset input
    e.target.value = '';
  }, [onFileUpload]);

  const removeFile = (index: number) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const previewFile = async (file: File) => {
    try {
      if (file.name.toLowerCase().endsWith('.xlsx') || file.name.toLowerCase().endsWith('.xls')) {
        // Preview functionality temporarily disabled
        console.log('Preview functionality not implemented yet');
        setShowPreview(false);
      }
    } catch (error) {
      setErrorMessage('Failed to preview file');
    }
  };

    

  return (
    <div className="space-y-6">
      {/* Upload Area */}
      <div
        className={`
          relative border-2 border-dashed rounded-lg p-8 text-center transition-colors duration-200
          ${dragOver 
            ? 'border-primary-400 bg-primary-50' 
            : uploadStatus === 'error'
            ? 'border-red-300 bg-red-50'
            : uploadStatus === 'success'
            ? 'border-green-300 bg-green-50'
            : 'border-gray-300 hover:border-gray-400'
          }
        `}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <input
          type="file"
          multiple
          accept={acceptedFileTypes.join(',')}
          onChange={handleFileSelect}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          disabled={state.isUploading}
        />

        <div className="space-y-4">
          {/* Upload Icon */}
          <div className="mx-auto w-12 h-12 flex items-center justify-center">
            {uploadStatus === 'uploading' || uploadStatus === 'parsing' ? (
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
            ) : uploadStatus === 'success' ? (
              <CheckCircle className="h-8 w-8 text-green-600" />
            ) : uploadStatus === 'error' ? (
              <AlertCircle className="h-8 w-8 text-red-600" />
            ) : (
              <Upload className="h-8 w-8 text-gray-400" />
            )}
          </div>

          {/* Upload Text */}
          <div>
            {uploadStatus === 'uploading' ? (
              <div>
                <p className="text-sm font-medium text-gray-900">Uploading...</p>
                <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-primary-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${state.uploadProgress}%` }}
                  ></div>
                </div>
                <p className="text-xs text-gray-500 mt-1">{state.uploadProgress}% complete</p>
              </div>
            ) : uploadStatus === 'parsing' ? (
              <div>
                <p className="text-sm font-medium text-gray-900">
                  {parseProgress?.message || 'Parsing...'}
                </p>
                <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${parseProgress?.progress || 0}%` }}
                  ></div>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  {parseProgress?.processedRows || 0} of {parseProgress?.totalRows || 0} rows processed
                </p>
              </div>
            ) : uploadStatus === 'success' ? (
              <div>
                <p className="text-sm font-medium text-green-900">Upload successful!</p>
                <p className="text-xs text-green-600">
                  {parseResult && `Processed ${parseResult.summary.totalEntities} entities`}
                </p>
              </div>
            ) : uploadStatus === 'error' ? (
              <div>
                <p className="text-sm font-medium text-red-900">Upload failed</p>
                <p className="text-xs text-red-600">{errorMessage}</p>
              </div>
            ) : (
              <div>
                <p className="text-sm font-medium text-gray-900">
                  Drop your Excel files here, or{' '}
                  <span className="text-primary-600">browse</span>
                </p>
                <p className="text-xs text-gray-500">
                  Supports: {acceptedFileTypes.join(', ')} • Max size: {maxFileSize}MB
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Parse Results Summary */}
      {parseResult && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <h4 className="text-sm font-medium text-green-900 mb-2">Parse Results</h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <span className="text-green-700">Total Entities:</span>
              <span className="font-medium ml-1">{parseResult.summary.totalEntities}</span>
            </div>
            <div>
              <span className="text-green-700">Successful:</span>
              <span className="font-medium ml-1">{parseResult.summary.successfulRows}</span>
            </div>
            <div>
              <span className="text-green-700">Errors:</span>
              <span className="font-medium ml-1 text-red-600">{parseResult.summary.errorRows}</span>
            </div>
            <div>
              <span className="text-green-700">Warnings:</span>
              <span className="font-medium ml-1 text-orange-600">{parseResult.summary.warningRows}</span>
            </div>
          </div>
          
          {(parseResult.errors.length > 0 || parseResult.warnings.length > 0) && (
            <div className="mt-3 text-xs">
              <details className="cursor-pointer">
                <summary className="text-green-800 font-medium">
                  View Issues ({parseResult.errors.length} errors, {parseResult.warnings.length} warnings)
                </summary>
                <div className="mt-2 space-y-1 max-h-32 overflow-y-auto">
                  {parseResult.errors.slice(0, 5).map((error, index) => (
                    <div key={index} className="text-red-600">
                      Row {error.row}: {error.message}
                    </div>
                  ))}
                  {parseResult.warnings.slice(0, 5).map((warning, index) => (
                    <div key={index} className="text-orange-600">
                      Row {warning.row}: {warning.message}
                    </div>
                  ))}
                  {(parseResult.errors.length > 5 || parseResult.warnings.length > 5) && (
                    <div className="text-gray-500">
                      ... and {(parseResult.errors.length - 5) + (parseResult.warnings.length - 5)} more issues
                    </div>
                  )}
                </div>
              </details>
            </div>
          )}
        </div>
      )}

      

      {/* Uploaded Files List */}
      {uploadedFiles.length > 0 && (
        <div className="space-y-3">
          <h4 className="text-sm font-medium text-gray-900">Uploaded Files</h4>
          <div className="space-y-2">
            {uploadedFiles.map((file, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
              >
                <div className="flex items-center space-x-3">
                  <FileText className="h-5 w-5 text-gray-400" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">{file.name}</p>
                    <p className="text-xs text-gray-500">
                      {(file.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => previewFile(file)}
                    className="p-1 text-gray-400 hover:text-gray-600 transition-colors duration-200"
                    title="Preview file"
                  >
                    <Eye className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => removeFile(index)}
                    className="p-1 text-gray-400 hover:text-gray-600 transition-colors duration-200"
                    title="Remove file"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* File Preview Modal */}
      {showPreview && previewData && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black bg-opacity-50">
          <div className="flex items-center justify-center min-h-screen p-4">
            <div className="bg-white rounded-lg max-w-4xl w-full max-h-96 overflow-hidden">
              <div className="flex items-center justify-between p-4 border-b">
                <h3 className="text-lg font-medium text-gray-900">File Preview</h3>
                <button
                  onClick={() => setShowPreview(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="p-4 overflow-auto">
                <table className="min-w-full text-xs">
                  <thead>
                    <tr className="border-b">
                      {previewData.headers.map((header, index) => (
                        <th key={index} className="text-left p-2 font-medium text-gray-900">
                          {header}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {previewData.data.map((row, rowIndex) => (
                      <tr key={rowIndex} className="border-b">
                        {row.map((cell, cellIndex) => (
                          <td key={cellIndex} className="p-2 text-gray-600">
                            {String(cell || '')}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

                                         {/* Upload Guidelines */}
         <div className="bg-gray-50 rounded-lg p-4">
           <h4 className="text-sm font-medium text-gray-900 mb-2">Field-Based Excel Upload Guidelines</h4>
           <ul className="text-xs text-gray-600 space-y-1">
             <li>• <strong>Required columns:</strong> Level, Layer, Entity, Attributes, Data Types, PK or FK, Sample Values, FK Integration</li>
             <li>• <strong>Format:</strong> Each row represents an attribute of an entity</li>
             <li>• <strong>Data Types:</strong> Use dropdown with 19 supported types (string, integer, decimal, boolean, date, etc.)</li>
             <li>• <strong>PK or FK:</strong> Use "PK" for Primary Keys, "FK" for Foreign Keys, leave empty for regular fields</li>
             <li>• <strong>FK Integration:</strong> Specify target entity name for foreign key relationships</li>
             <li>• <strong>Template:</strong> Use the "Template" button in the header to download Excel template with dropdown validation</li>
             <li>• <strong>Auto-detection:</strong> Automatically detects field-based vs legacy format</li>
             <li>• <strong>Progress tracking:</strong> Real-time progress for large files (10,000+ rows supported)</li>
           </ul>
         </div>

      {/* Render Notification and ProgressIndicator */}
      {uiState.notification && uiState.notification.visible && (
        <Notification
          message={uiState.notification.message}
          type={uiState.notification.type}
          onClose={hideNotification}
        />
      )}
      {state.isUploading && <ProgressIndicator label="Uploading file..." indeterminate={!state.uploadProgress} percent={state.uploadProgress} />}
      {state.error && (
        <div className="text-red-700 bg-red-100 p-2 rounded mt-2">
          <span>{state.error}</span>
          <button className="ml-2 underline" onClick={clearError}>Dismiss</button>
                     <div className="text-xs mt-1">Check if your file matches the required template. <a href="/templates/field-based-enterprise-architecture-template.xlsx" className="underline text-blue-700">Download template</a></div>
        </div>
      )}
    </div>
  );
};

export default UploadZone; 