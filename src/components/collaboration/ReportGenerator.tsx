import React, { useState, useEffect } from 'react';
import { FileText, Calendar, Download, Settings, Plus, Edit, Trash2, Clock, Users } from 'lucide-react';
import { Report } from '@/services/collaborationService';
import CollaborationService from '@/services/collaborationService';

interface ReportGeneratorProps {
  className?: string;
}

export const ReportGenerator: React.FC<ReportGeneratorProps> = ({ className = '' }) => {
  const [reports, setReports] = useState<Report[]>([]);
  const [isCreating, setIsCreating] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [newReport, setNewReport] = useState({
    name: '',
    type: 'health' as Report['type'],
    format: 'pdf' as Report['format'],
    template: '',
    schedule: {
      frequency: 'weekly' as Report['schedule']['frequency'],
      recipients: [] as string[],
    },
    filters: {} as Record<string, any>,
  });

  const collaborationService = new CollaborationService();

  useEffect(() => {
    loadReports();
  }, []);

  const loadReports = async () => {
    try {
      const reports = await collaborationService.getReports();
      setReports(reports);
    } catch (error) {
      console.error('Failed to load reports:', error);
    }
  };

  const handleCreateReport = async () => {
    if (!newReport.name.trim() || !newReport.template.trim()) return;

    setIsCreating(true);
    try {
      const report = await collaborationService.createReport(
        newReport.name,
        newReport.type,
        newReport.format,
        newReport.filters,
        newReport.template,
        newReport.schedule
      );

      setReports(prev => [report, ...prev]);
      setShowCreateForm(false);
      setNewReport({
        name: '',
        type: 'health',
        format: 'pdf',
        template: '',
        schedule: {
          frequency: 'weekly',
          recipients: [],
        },
        filters: {},
      });
    } catch (error) {
      console.error('Failed to create report:', error);
    } finally {
      setIsCreating(false);
    }
  };

  const handleGenerateReport = async (reportId: string) => {
    try {
      const generatedReport = await collaborationService.generateReport(reportId);
      setReports(prev => 
        prev.map(r => r.id === reportId ? generatedReport : r)
      );
    } catch (error) {
      console.error('Failed to generate report:', error);
    }
  };

  const addRecipient = () => {
    setNewReport(prev => ({
      ...prev,
      schedule: {
        ...prev.schedule,
        recipients: [...prev.schedule.recipients, ''],
      },
    }));
  };

  const removeRecipient = (index: number) => {
    setNewReport(prev => ({
      ...prev,
      schedule: {
        ...prev.schedule,
        recipients: prev.schedule.recipients.filter((_, i) => i !== index),
      },
    }));
  };

  const updateRecipient = (index: number, value: string) => {
    setNewReport(prev => ({
      ...prev,
      schedule: {
        ...prev.schedule,
        recipients: prev.schedule.recipients.map((recipient, i) => 
          i === index ? value : recipient
        ),
      },
    }));
  };

  const getReportTypeIcon = (type: Report['type']) => {
    switch (type) {
      case 'health': return <div className="w-6 h-6 bg-green-500 rounded flex items-center justify-center text-white text-xs font-bold">H</div>;
      case 'compliance': return <div className="w-6 h-6 bg-blue-500 rounded flex items-center justify-center text-white text-xs font-bold">C</div>;
      case 'risk': return <div className="w-6 h-6 bg-red-500 rounded flex items-center justify-center text-white text-xs font-bold">R</div>;
      case 'dependency': return <div className="w-6 h-6 bg-purple-500 rounded flex items-center justify-center text-white text-xs font-bold">D</div>;
      case 'timeline': return <div className="w-6 h-6 bg-orange-500 rounded flex items-center justify-center text-white text-xs font-bold">T</div>;
      case 'custom': return <div className="w-6 h-6 bg-gray-500 rounded flex items-center justify-center text-white text-xs font-bold">C</div>;
      default: return <FileText className="w-6 h-6" />;
    }
  };

  const getFormatIcon = (format: Report['format']) => {
    switch (format) {
      case 'pdf': return <div className="w-4 h-4 bg-red-500 rounded text-white text-xs font-bold flex items-center justify-center">PDF</div>;
      case 'excel': return <div className="w-4 h-4 bg-green-500 rounded text-white text-xs font-bold flex items-center justify-center">XLS</div>;
      case 'powerpoint': return <div className="w-4 h-4 bg-orange-500 rounded text-white text-xs font-bold flex items-center justify-center">PPT</div>;
      case 'word': return <div className="w-4 h-4 bg-blue-500 rounded text-white text-xs font-bold flex items-center justify-center">DOC</div>;
      default: return <FileText className="w-4 h-4" />;
    }
  };

  return (
    <div className={`bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 ${className}`}>
      {/* Header */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Report Generator</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {reports.length} report{reports.length !== 1 ? 's' : ''}
            </p>
          </div>
          <button
            onClick={() => setShowCreateForm(true)}
            className="btn btn-primary btn-sm flex items-center space-x-2"
          >
            <Plus className="w-4 h-4" />
            <span>Create Report</span>
          </button>
        </div>
      </div>

      {/* Create Report Form */}
      {showCreateForm && (
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
          <h4 className="font-medium text-gray-900 dark:text-white mb-3">Create New Report</h4>
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Report Name
              </label>
              <input
                type="text"
                value={newReport.name}
                onChange={(e) => setNewReport(prev => ({ ...prev, name: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                placeholder="Enter report name"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Report Type
                </label>
                <select
                  value={newReport.type}
                  onChange={(e) => setNewReport(prev => ({ ...prev, type: e.target.value as Report['type'] }))}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                >
                  <option value="health">Health Score</option>
                  <option value="compliance">Compliance</option>
                  <option value="risk">Risk Assessment</option>
                  <option value="dependency">Dependency Analysis</option>
                  <option value="timeline">Timeline</option>
                  <option value="custom">Custom</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Format
                </label>
                <select
                  value={newReport.format}
                  onChange={(e) => setNewReport(prev => ({ ...prev, format: e.target.value as Report['format'] }))}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                >
                  <option value="pdf">PDF</option>
                  <option value="excel">Excel</option>
                  <option value="powerpoint">PowerPoint</option>
                  <option value="word">Word</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Template
              </label>
              <textarea
                value={newReport.template}
                onChange={(e) => setNewReport(prev => ({ ...prev, template: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                rows={4}
                placeholder="Enter report template or description"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Schedule
              </label>
              <div className="space-y-2">
                <select
                  value={newReport.schedule.frequency}
                  onChange={(e) => setNewReport(prev => ({
                    ...prev,
                    schedule: { ...prev.schedule, frequency: e.target.value as Report['schedule']['frequency'] }
                  }))}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                >
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                  <option value="quarterly">Quarterly</option>
                </select>

                <div>
                  <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                    Recipients
                  </label>
                  <div className="space-y-2">
                    {newReport.schedule.recipients.map((recipient, index) => (
                      <div key={index} className="flex items-center space-x-2">
                        <input
                          type="email"
                          value={recipient}
                          onChange={(e) => updateRecipient(index, e.target.value)}
                          className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                          placeholder="recipient@company.com"
                        />
                        <button
                          onClick={() => removeRecipient(index)}
                          className="p-2 text-red-500 hover:text-red-700"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                    <button
                      onClick={addRecipient}
                      className="flex items-center space-x-1 text-sm text-blue-600 hover:text-blue-700"
                    >
                      <Users className="w-4 h-4" />
                      <span>Add Recipient</span>
                    </button>
                  </div>
                </div>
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
                onClick={handleCreateReport}
                disabled={!newReport.name.trim() || !newReport.template.trim() || isCreating}
                className="btn btn-primary btn-sm"
              >
                {isCreating ? 'Creating...' : 'Create Report'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reports List */}
      <div className="p-4">
        {reports.length === 0 ? (
          <div className="text-center py-8 text-gray-500 dark:text-gray-400">
            <FileText className="w-12 h-12 mx-auto mb-4 text-gray-400" />
            <p>No reports yet</p>
            <p className="text-sm mt-2">Create your first report to get started</p>
          </div>
        ) : (
          <div className="space-y-4">
            {reports.map((report) => (
              <div key={report.id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center space-x-3">
                    {getReportTypeIcon(report.type)}
                    <div>
                      <h4 className="font-medium text-gray-900 dark:text-white">{report.name}</h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400 capitalize">
                        {report.type} report • {report.format.toUpperCase()}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    {getFormatIcon(report.format)}
                    {report.schedule && (
                      <span className="flex items-center space-x-1 px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                        <Calendar className="w-3 h-3" />
                        <span>{report.schedule.frequency}</span>
                      </span>
                    )}
                  </div>
                </div>

                <p className="text-gray-700 dark:text-gray-300 mb-3">{report.template}</p>

                {report.schedule && report.schedule.recipients.length > 0 && (
                  <div className="mb-3">
                    <h5 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Recipients</h5>
                    <div className="flex flex-wrap gap-1">
                      {report.schedule.recipients.map((recipient, index) => (
                        <span
                          key={index}
                          className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300"
                        >
                          {recipient}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-400">
                  <div className="flex items-center space-x-2">
                    {report.generatedAt && (
                      <>
                        <Clock className="w-4 h-4" />
                        <span>Generated: {report.generatedAt.toLocaleDateString()}</span>
                      </>
                    )}
                    {report.schedule?.nextGeneration && (
                      <>
                        <Calendar className="w-4 h-4" />
                        <span>Next: {report.schedule.nextGeneration.toLocaleDateString()}</span>
                      </>
                    )}
                  </div>
                  <div className="flex items-center space-x-2">
                    {report.url && (
                      <a
                        href={report.url}
                        download
                        className="flex items-center space-x-1 text-sm text-blue-600 hover:text-blue-700"
                      >
                        <Download className="w-4 h-4" />
                        <span>Download</span>
                      </a>
                    )}
                    <button
                      onClick={() => handleGenerateReport(report.id)}
                      className="flex items-center space-x-1 text-sm text-green-600 hover:text-green-700"
                    >
                      <FileText className="w-4 h-4" />
                      <span>Generate Now</span>
                    </button>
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

export default ReportGenerator; 