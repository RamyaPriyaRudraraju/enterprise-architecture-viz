import React, { useEffect } from 'react';
import { Printer, Download, X } from 'lucide-react';

interface PrintLayoutProps {
  children: React.ReactNode;
  title?: string;
  onClose?: () => void;
}

export const PrintLayout: React.FC<PrintLayoutProps> = ({ children, title = 'Enterprise Architecture Visualization', onClose }) => {
  useEffect(() => {
    // Add print-specific styles
    const style = document.createElement('style');
    style.textContent = `
      @media print {
        body { margin: 0; }
        .print-layout { 
          width: 100% !important; 
          height: auto !important; 
          overflow: visible !important;
        }
        .print-header {
          display: block !important;
          text-align: center;
          margin-bottom: 20px;
          font-size: 18px;
          font-weight: bold;
        }
        .print-footer {
          display: block !important;
          text-align: center;
          margin-top: 20px;
          font-size: 12px;
          color: #666;
        }
        .no-print { display: none !important; }
        .print-controls { display: none !important; }
        .print-minimap { display: none !important; }
        .print-background { display: none !important; }
        .print-nodes { 
          border: 1px solid #000 !important;
          background: white !important;
          color: black !important;
        }
        .print-edges { 
          stroke: #000 !important;
          stroke-width: 1px !important;
        }
        @page {
          margin: 1in;
          size: landscape;
        }
      }
    `;
    document.head.appendChild(style);
    
    return () => {
      document.head.removeChild(style);
    };
  }, []);

  const handlePrint = () => {
    window.print();
  };

  const handleDownload = () => {
    // Implementation for downloading as PDF/PNG
    console.log('Download functionality would be implemented here');
  };

  return (
    <div className="print-layout relative">
      {/* Print Controls */}
      <div className="print-controls fixed top-4 right-4 z-50 flex space-x-2">
        <button
          onClick={handlePrint}
          className="btn btn-primary btn-sm flex items-center"
          title="Print visualization"
        >
          <Printer className="w-4 h-4 mr-1" />
          Print
        </button>
        <button
          onClick={handleDownload}
          className="btn btn-outline btn-sm flex items-center"
          title="Download as PDF"
        >
          <Download className="w-4 h-4 mr-1" />
          Download
        </button>
        {onClose && (
          <button
            onClick={onClose}
            className="btn btn-outline btn-sm"
            title="Close print view"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Print Header */}
      <div className="print-header no-print">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          {title}
        </h1>
        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
          Generated on {new Date().toLocaleDateString()} at {new Date().toLocaleTimeString()}
        </p>
      </div>

      {/* Main Content */}
      <div className="print-content">
        {children}
      </div>

      {/* Print Footer */}
      <div className="print-footer no-print">
        <p>Enterprise Architecture Visualization Tool</p>
        <p>Page 1 of 1</p>
      </div>
    </div>
  );
};

export default PrintLayout; 