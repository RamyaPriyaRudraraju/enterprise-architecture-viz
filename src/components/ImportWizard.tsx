import React, { useState, useCallback, useMemo } from 'react';
import { 
  LucideUpload, 
  LucideFileSpreadsheet, 
  LucideFileText, 
  LucideCheck, 
  LucideX, 
  LucideAlertCircle, 
  LucideEye, 
  LucideDownload,
  LucideArrowRight,
  LucideArrowLeft,
  LucideMapPin,
  LucideDatabase,
  LucideKey,
  LucideLink,
  LucideLayers,
  LucideBuilding,
  LucideEyeOff,
  LucideRefreshCw,
  LucideFileCheck,
  LucideFileX
} from 'lucide-react';
import { EntityNode, DomainType, LayerType } from '@/types';

interface ImportStep {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  isCompleted: boolean;
  isActive: boolean;
}

interface ColumnMapping {
  entity: string;
  attributes: string;
  level: string;
  domain: string;
  type: string;
  description?: string;
  sampleValues?: string;
  fkIntegration?: string;
}

interface ValidationError {
  row: number;
  column: string;
  message: string;
  severity: 'error' | 'warning' | 'info';
}

interface ImportData {
  headers: string[];
  rows: any[][];
  preview: any[][];
  totalRows: number;
  mappedColumns: ColumnMapping;
  validationErrors: ValidationError[];
  isValid: boolean;
}

interface ImportWizardProps {
  isVisible: boolean;
  onClose: () => void;
  onImport: (data: ImportData) => void;
}

const ImportWizard: React.FC<ImportWizardProps> = ({ 
  isVisible, 
  onClose, 
  onImport 
}) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [file, setFile] = useState<File | null>(null);
  const [importData, setImportData] = useState<ImportData | null>(null);
  const [columnMapping, setColumnMapping] = useState<ColumnMapping>({
    entity: '',
    attributes: '',
    level: '',
    domain: '',
    type: '',
    description: '',
    sampleValues: '',
    fkIntegration: ''
  });
  const [validationErrors, setValidationErrors] = useState<ValidationError[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);

  const steps: ImportStep[] = [
    {
      id: 'upload',
      title: 'Upload File',
      description: 'Select Excel or CSV file to import',
      icon: <LucideUpload className="w-5 h-5" />,
      isCompleted: !!file,
      isActive: currentStep === 0
    },
    {
      id: 'mapping',
      title: 'Column Mapping',
      description: 'Map file columns to data fields',
      icon: <LucideMapPin className="w-5 h-5" />,
      isCompleted: Object.values(columnMapping).some(v => v !== ''),
      isActive: currentStep === 1
    },
    {
      id: 'validation',
      title: 'Data Validation',
      description: 'Review and fix data issues',
      icon: <LucideFileCheck className="w-5 h-5" />,
      isCompleted: validationErrors.length === 0,
      isActive: currentStep === 2
    },
    {
      id: 'preview',
      title: 'Preview & Import',
      description: 'Review data and complete import',
      icon: <LucideEye className="w-5 h-5" />,
      isCompleted: false,
      isActive: currentStep === 3
    }
  ];

  const handleFileUpload = useCallback(async (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (!selectedFile) return;

    setFile(selectedFile);
    setIsProcessing(true);

    try {
      const data = await parseFile(selectedFile);
      setImportData(data);
      setCurrentStep(1);
    } catch (error) {
      console.error('File parsing error:', error);
      // Handle error
    } finally {
      setIsProcessing(false);
    }
  }, []);

  const parseFile = async (file: File): Promise<ImportData> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      
      reader.onload = (e) => {
        try {
          const content = e.target?.result as string;
          const lines = content.split('\n');
          const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
          const rows = lines.slice(1).filter(line => line.trim()).map(line => 
            line.split(',').map(cell => cell.trim().replace(/"/g, ''))
          );

          const preview = rows.slice(0, 10);
          
          resolve({
            headers,
            rows,
            preview,
            totalRows: rows.length,
            mappedColumns: columnMapping,
            validationErrors: [],
            isValid: true
          });
        } catch (error) {
          reject(error);
        }
      };

      reader.onerror = () => reject(new Error('File reading failed'));
      reader.readAsText(file);
    });
  };

  const validateData = useCallback((data: ImportData): ValidationError[] => {
    const errors: ValidationError[] = [];
    
    data.rows.forEach((row, index) => {
      // Check for required fields
      const entityIndex = data.headers.indexOf(columnMapping.entity);
      if (entityIndex >= 0 && (!row[entityIndex] || row[entityIndex].trim() === '')) {
        errors.push({
          row: index + 1,
          column: columnMapping.entity,
          message: 'Entity name is required',
          severity: 'error'
        });
      }

      // Check for valid levels
      const levelIndex = data.headers.indexOf(columnMapping.level);
      if (levelIndex >= 0 && row[levelIndex]) {
        const level = row[levelIndex].toLowerCase();
        const validLevels = ['strategic', 'tactical', 'operational', 'support', 'cross-cutting', 'cross_cutting', 'crosscutting'];
        if (!validLevels.includes(level)) {
          errors.push({
            row: index + 1,
            column: columnMapping.level,
            message: `Invalid level: ${row[levelIndex]}. Must be one of: ${validLevels.join(', ')}`,
            severity: 'error'
          });
        }
      }

      // Check for valid domains
      const domainIndex = data.headers.indexOf(columnMapping.domain);
      if (domainIndex >= 0 && row[domainIndex]) {
        const domain = row[domainIndex].toLowerCase();
        const validDomains = ['business', 'technology', 'data', 'security', 'application', 'infrastructure'];
        if (!validDomains.includes(domain)) {
          errors.push({
            row: index + 1,
            column: columnMapping.domain,
            message: `Invalid domain: ${row[domainIndex]}. Must be one of: ${validDomains.join(', ')}`,
            severity: 'warning'
          });
        }
      }
    });

    return errors;
  }, [columnMapping]);

  const handleColumnMappingChange = useCallback((field: keyof ColumnMapping, value: string) => {
    setColumnMapping(prev => ({ ...prev, [field]: value }));
  }, []);

  const handleNextStep = useCallback(() => {
    if (currentStep < steps.length - 1) {
      if (currentStep === 1) {
        // Validate data after mapping
        if (importData) {
          const errors = validateData(importData);
          setValidationErrors(errors);
          setImportData(prev => prev ? { ...prev, validationErrors: errors, isValid: errors.length === 0 } : null);
        }
      }
      setCurrentStep(prev => prev + 1);
    }
  }, [currentStep, steps.length, importData, validateData]);

  const handlePreviousStep = useCallback(() => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  }, [currentStep]);

  const handleImport = useCallback(() => {
    if (importData) {
      onImport(importData);
      onClose();
    }
  }, [importData, onImport, onClose]);

  const downloadTemplate = useCallback(() => {
    const template = `Entity Name,Attributes,Level,Domain,Type,Description,Sample Values,FK Integration
HR Strategy,"strategic_priorities,strategic_plan_id (FK)",Strategic,Business,Entity,HR strategic planning,"High,Medium,Low",HR_Planning
Workplace Planning,"location_id,capacity,amenities",Tactical,Business,Entity,Workplace management,"Office,Remote,Hybrid",Workplace_Management
Diversity & Inclusion,"metrics,programs,goals",Strategic,Business,Entity,DEI initiatives,"Diversity,Equity,Inclusion",DEI_Programs`;
    
    const blob = new Blob([template], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'enterprise-architecture-template.csv';
    a.click();
    URL.revokeObjectURL(url);
  }, []);

  const renderStepContent = () => {
    switch (currentStep) {
      case 0:
        return (
          <div className="space-y-6">
            <div className="text-center">
              <LucideFileSpreadsheet className="w-16 h-16 mx-auto mb-4 text-blue-500" />
              <h3 className="text-xl font-semibold mb-2">Upload Your File</h3>
              <p className="text-gray-600 mb-6">
                Select an Excel or CSV file containing your enterprise architecture data
              </p>
            </div>

            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
              <input
                type="file"
                accept=".csv,.xlsx,.xls"
                onChange={handleFileUpload}
                className="hidden"
                id="file-upload"
              />
              <label htmlFor="file-upload" className="cursor-pointer">
                <LucideUpload className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                <div className="text-lg font-medium mb-2">
                  {file ? file.name : 'Choose a file or drag it here'}
                </div>
                <div className="text-sm text-gray-500">
                  Supports CSV, Excel (.xlsx, .xls) files
                </div>
              </label>
            </div>

            <div className="flex justify-center space-x-4">
              <button
                onClick={downloadTemplate}
                className="flex items-center gap-2 px-4 py-2 text-blue-600 hover:text-blue-700"
              >
                <LucideDownload className="w-4 h-4" />
                Download Template
              </button>
            </div>

            {isProcessing && (
              <div className="flex items-center justify-center gap-2 text-blue-600">
                <LucideRefreshCw className="w-4 h-4 animate-spin" />
                Processing file...
              </div>
            )}
          </div>
        );

      case 1:
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-xl font-semibold mb-2">Map Columns</h3>
              <p className="text-gray-600 mb-6">
                Map your file columns to the required data fields
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Object.entries({
                entity: { label: 'Entity Name', icon: <LucideDatabase className="w-4 h-4" />, required: true },
                attributes: { label: 'Attributes', icon: <LucideKey className="w-4 h-4" />, required: true },
                level: { label: 'Level', icon: <LucideLayers className="w-4 h-4" />, required: true },
                domain: { label: 'Domain', icon: <LucideBuilding className="w-4 h-4" />, required: true },
                type: { label: 'Type', icon: <LucideFileText className="w-4 h-4" />, required: false },
                description: { label: 'Description', icon: <LucideEye className="w-4 h-4" />, required: false },
                sampleValues: { label: 'Sample Values', icon: <LucideFileText className="w-4 h-4" />, required: false },
                fkIntegration: { label: 'FK Integration', icon: <LucideLink className="w-4 h-4" />, required: false }
              }).map(([key, config]) => (
                <div key={key} className="space-y-2">
                  <label className="flex items-center gap-2 text-sm font-medium">
                    {config.icon}
                    {config.label}
                    {config.required && <span className="text-red-500">*</span>}
                  </label>
                  <select
                    value={columnMapping[key as keyof ColumnMapping]}
                    onChange={(e) => handleColumnMappingChange(key as keyof ColumnMapping, e.target.value)}
                    className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Select column...</option>
                    {importData?.headers.map((header, index) => (
                      <option key={index} value={header}>
                        {header}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>

            {importData && (
              <div className="mt-6">
                <h4 className="font-medium mb-2">File Preview</h4>
                <div className="border rounded overflow-hidden">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50">
                      <tr>
                        {importData.headers.map((header, index) => (
                          <th key={index} className="px-3 py-2 text-left font-medium">
                            {header}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {importData.preview.map((row, rowIndex) => (
                        <tr key={rowIndex} className="border-t">
                          {row.map((cell, cellIndex) => (
                            <td key={cellIndex} className="px-3 py-2">
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="text-xs text-gray-500 mt-2">
                  Showing first 10 rows of {importData.totalRows} total rows
                </div>
              </div>
            )}
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-xl font-semibold mb-2">Data Validation</h3>
              <p className="text-gray-600 mb-6">
                Review and fix any data issues before import
              </p>
            </div>

            {validationErrors.length === 0 ? (
              <div className="text-center py-8">
                <LucideCheck className="w-16 h-16 mx-auto mb-4 text-green-500" />
                <h4 className="text-lg font-medium text-green-600 mb-2">All Data Valid!</h4>
                <p className="text-gray-600">Your data has passed all validation checks</p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-orange-600">
                  <LucideAlertCircle className="w-5 h-5" />
                  <span className="font-medium">{validationErrors.length} issues found</span>
                </div>

                <div className="border rounded overflow-hidden">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-3 py-2 text-left">Row</th>
                        <th className="px-3 py-2 text-left">Column</th>
                        <th className="px-3 py-2 text-left">Issue</th>
                        <th className="px-3 py-2 text-left">Severity</th>
                      </tr>
                    </thead>
                    <tbody>
                      {validationErrors.map((error, index) => (
                        <tr key={index} className="border-t">
                          <td className="px-3 py-2">{error.row}</td>
                          <td className="px-3 py-2">{error.column}</td>
                          <td className="px-3 py-2">{error.message}</td>
                          <td className="px-3 py-2">
                            <span className={`px-2 py-1 rounded text-xs ${
                              error.severity === 'error' ? 'bg-red-100 text-red-800' :
                              error.severity === 'warning' ? 'bg-yellow-100 text-yellow-800' :
                              'bg-blue-100 text-blue-800'
                            }`}>
                              {error.severity}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-xl font-semibold mb-2">Preview & Import</h3>
              <p className="text-gray-600 mb-6">
                Review your data and complete the import
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>Total Rows:</span>
                  <span className="font-medium">{importData?.totalRows}</span>
                </div>
                <div className="flex justify-between">
                  <span>Mapped Columns:</span>
                  <span className="font-medium">{Object.values(columnMapping).filter(v => v !== '').length}</span>
                </div>
                <div className="flex justify-between">
                  <span>Validation Errors:</span>
                  <span className="font-medium">{validationErrors.length}</span>
                </div>
              </div>
            </div>

            {importData && (
              <div className="border rounded p-4">
                <h4 className="font-medium mb-3">Import Summary</h4>
                <div className="space-y-2 text-sm">
                  <div>• {importData.totalRows} entities will be imported</div>
                  <div>• File: {file?.name}</div>
                  <div>• Format: {file?.name?.endsWith('.csv') ? 'CSV' : 'Excel'}</div>
                </div>
              </div>
            )}
          </div>
        );

      default:
        return null;
    }
  };

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full mx-4 max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-2xl font-bold">Import Enterprise Architecture Data</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded transition-colors"
          >
            <LucideX className="w-5 h-5" />
          </button>
        </div>

        {/* Progress Steps */}
        <div className="p-6 border-b">
          <div className="flex items-center justify-between">
            {steps.map((step, index) => (
              <div key={step.id} className="flex items-center">
                <div className={`flex items-center gap-2 ${
                  step.isActive ? 'text-blue-600' : 
                  step.isCompleted ? 'text-green-600' : 'text-gray-400'
                }`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    step.isActive ? 'bg-blue-100' :
                    step.isCompleted ? 'bg-green-100' : 'bg-gray-100'
                  }`}>
                    {step.isCompleted ? (
                      <LucideCheck className="w-4 h-4" />
                    ) : (
                      step.icon
                    )}
                  </div>
                  <div className="hidden md:block">
                    <div className="font-medium">{step.title}</div>
                    <div className="text-xs opacity-75">{step.description}</div>
                  </div>
                </div>
                {index < steps.length - 1 && (
                  <div className="w-8 h-0.5 bg-gray-300 mx-4" />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[60vh]">
          {renderStepContent()}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-6 border-t">
          <button
            onClick={handlePreviousStep}
            disabled={currentStep === 0}
            className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-gray-800 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <LucideArrowLeft className="w-4 h-4" />
            Previous
          </button>

          <div className="flex items-center gap-2">
            {currentStep === steps.length - 1 ? (
              <button
                onClick={handleImport}
                disabled={!importData?.isValid}
                className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <LucideUpload className="w-4 h-4" />
                Import Data
              </button>
            ) : (
              <button
                onClick={handleNextStep}
                disabled={!steps[currentStep].isCompleted}
                className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
                <LucideArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ImportWizard; 