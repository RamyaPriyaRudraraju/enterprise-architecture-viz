import React, { useState } from 'react';
import { Download, FileSpreadsheet, FileText, FileJson, FileImage, File } from 'lucide-react';

interface ExportOptionsProps {
  onExport: (format: string, options: any) => void;
  availableFormats?: string[];
  className?: string;
}

const FORMAT_ICONS: Record<string, React.ReactNode> = {
  xlsx: <FileSpreadsheet className="w-5 h-5 text-green-600" />,
  csv: <FileText className="w-5 h-5 text-blue-600" />,
  json: <FileJson className="w-5 h-5 text-orange-600" />,
  png: <FileImage className="w-5 h-5 text-purple-600" />,
  svg: <File className="w-5 h-5 text-gray-600" />,
  pdf: <File className="w-5 h-5 text-red-600" />,
};

const DEFAULT_FORMATS = ['xlsx', 'csv', 'json', 'png', 'svg', 'pdf'];

export const ExportOptions: React.FC<ExportOptionsProps> = ({ onExport, availableFormats = DEFAULT_FORMATS, className = '' }) => {
  const [selectedFormat, setSelectedFormat] = useState(availableFormats[0]);
  const [options, setOptions] = useState<any>({});

  const handleExport = () => {
    onExport(selectedFormat, options);
  };

  return (
    <div className={`bg-white border border-gray-200 rounded-lg shadow p-4 max-w-sm ${className}`}>
      <div className="mb-3">
        <label className="block text-xs font-semibold text-gray-700 mb-1">Export Format</label>
        <div className="flex gap-2">
          {availableFormats.map(format => (
            <button
              key={format}
              onClick={() => setSelectedFormat(format)}
              className={`flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold border-2 transition-colors ${
                selectedFormat === format
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-gray-100 text-gray-700 border-gray-300 hover:bg-gray-200'
              }`}
              aria-pressed={selectedFormat === format}
            >
              {FORMAT_ICONS[format] || <File className="w-5 h-5" />} {format.toUpperCase()}
            </button>
          ))}
        </div>
      </div>
      {/* Additional options can be added here */}
      <button
        onClick={handleExport}
        className="mt-4 w-full flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm font-semibold"
      >
        <Download className="w-5 h-5" /> Export
      </button>
    </div>
  );
};

export default ExportOptions; 