import React, { useState } from 'react';
import { CheckCircle, XCircle, AlertTriangle, Shield, FileText, Target } from 'lucide-react';
import { ComplianceStatus, DomainType } from '@/services/analyticsService';

interface ComplianceTrackingViewProps {
  complianceData: Record<DomainType, ComplianceStatus>;
  className?: string;
}

const getComplianceColor = (status: string): string => {
  switch (status) {
    case 'COMPLIANT': return 'text-green-600 bg-green-100';
    case 'NON_COMPLIANT': return 'text-red-600 bg-red-100';
    case 'PARTIAL': return 'text-yellow-600 bg-yellow-100';
    case 'UNKNOWN': return 'text-gray-600 bg-gray-100';
    default: return 'text-gray-600 bg-gray-100';
  }
};

const getComplianceIcon = (status: string) => {
  switch (status) {
    case 'COMPLIANT': return <CheckCircle className="w-5 h-5" />;
    case 'NON_COMPLIANT': return <XCircle className="w-5 h-5" />;
    case 'PARTIAL': return <AlertTriangle className="w-5 h-5" />;
    case 'UNKNOWN': return <AlertTriangle className="w-5 h-5" />;
    default: return <AlertTriangle className="w-5 h-5" />;
  }
};

export const ComplianceTrackingView: React.FC<ComplianceTrackingViewProps> = ({ 
  complianceData, 
  className = '' 
}) => {
  const [selectedDomain, setSelectedDomain] = useState<DomainType | null>(null);
  const [selectedTab, setSelectedTab] = useState<'overview' | 'requirements' | 'gaps'>('overview');

  const domains = Object.values(DomainType);
  const totalDomains = domains.length;
  const compliantDomains = domains.filter(domain => complianceData[domain]?.status === 'COMPLIANT').length;
  const nonCompliantDomains = domains.filter(domain => complianceData[domain]?.status === 'NON_COMPLIANT').length;
  const partialDomains = domains.filter(domain => complianceData[domain]?.status === 'PARTIAL').length;

  const tabs = [
    { id: 'overview', label: 'Overview', icon: Shield },
    { id: 'requirements', label: 'Requirements', icon: FileText },
    { id: 'gaps', label: 'Gaps & Recommendations', icon: Target },
  ];

  const renderOverview = () => (
    <div className="space-y-6">
      {/* Compliance Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Domains</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{totalDomains}</p>
            </div>
            <Shield className="w-8 h-8 text-gray-400" />
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Compliant</p>
              <p className="text-2xl font-bold text-green-600">{compliantDomains}</p>
            </div>
            <CheckCircle className="w-8 h-8 text-green-500" />
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Non-Compliant</p>
              <p className="text-2xl font-bold text-red-600">{nonCompliantDomains}</p>
            </div>
            <XCircle className="w-8 h-8 text-red-500" />
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Partial</p>
              <p className="text-2xl font-bold text-yellow-600">{partialDomains}</p>
            </div>
            <AlertTriangle className="w-8 h-8 text-yellow-500" />
          </div>
        </div>
      </div>

      {/* Domain Compliance Grid */}
      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Domain Compliance</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {domains.map((domain) => {
            const compliance = complianceData[domain];
            if (!compliance) return null;
            
            return (
              <button
                key={domain}
                onClick={() => setSelectedDomain(domain)}
                className={`p-4 rounded-lg border-2 transition-all duration-200 ${
                  selectedDomain === domain
                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                    : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-900 dark:text-white capitalize">
                    {domain.toLowerCase().replace(/_/g, ' ')}
                  </span>
                  {getComplianceIcon(compliance.status)}
                </div>
                <div className="flex items-center justify-between">
                  <span className={`text-xs px-2 py-1 rounded-full ${getComplianceColor(compliance.status)}`}>
                    {compliance.status}
                  </span>
                  <span className="text-sm font-bold text-gray-900 dark:text-white">
                    {Math.round(compliance.score)}%
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );

  const renderRequirements = () => {
    if (!selectedDomain) {
      return (
        <div className="text-center py-8 text-gray-500 dark:text-gray-400">
          <FileText className="w-12 h-12 mx-auto mb-4 text-gray-400" />
          <p>Select a domain to view requirements</p>
        </div>
      );
    }

    const compliance = complianceData[selectedDomain];
    if (!compliance) return null;

    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            Requirements for {selectedDomain.toLowerCase().replace(/_/g, ' ')}
          </h3>
          <div className={`flex items-center space-x-2 px-3 py-1 rounded-full ${getComplianceColor(compliance.status)}`}>
            {getComplianceIcon(compliance.status)}
            <span className="font-medium">{compliance.status}</span>
          </div>
        </div>

        {compliance.requirements.length > 0 ? (
          <div className="space-y-3">
            {compliance.requirements.map((requirement) => (
              <div key={requirement.id} className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900 dark:text-white">{requirement.name}</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{requirement.description}</p>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    requirement.status === 'MET' ? 'text-green-600 bg-green-100' :
                    requirement.status === 'NOT_MET' ? 'text-red-600 bg-red-100' :
                    'text-yellow-600 bg-yellow-100'
                  }`}>
                    {requirement.status}
                  </span>
                </div>
                {requirement.entities.length > 0 && (
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    Entities: {requirement.entities.join(', ')}
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500 dark:text-gray-400">
            <FileText className="w-12 h-12 mx-auto mb-4 text-gray-400" />
            <p>No requirements defined for this domain</p>
          </div>
        )}
      </div>
    );
  };

  const renderGaps = () => {
    if (!selectedDomain) {
      return (
        <div className="text-center py-8 text-gray-500 dark:text-gray-400">
          <Target className="w-12 h-12 mx-auto mb-4 text-gray-400" />
          <p>Select a domain to view gaps and recommendations</p>
        </div>
      );
    }

    const compliance = complianceData[selectedDomain];
    if (!compliance) return null;

    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            Gaps & Recommendations for {selectedDomain.toLowerCase().replace(/_/g, ' ')}
          </h3>
          <div className="text-sm text-gray-600 dark:text-gray-400">
            Score: {Math.round(compliance.score)}%
          </div>
        </div>

        {/* Gaps */}
        {compliance.gaps.length > 0 && (
          <div>
            <h4 className="font-medium text-gray-900 dark:text-white mb-3">Identified Gaps</h4>
            <div className="space-y-2">
              {compliance.gaps.map((gap, index) => (
                <div key={index} className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-3">
                  <div className="flex items-start space-x-2">
                    <XCircle className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
                    <span className="text-sm text-red-800 dark:text-red-200">{gap}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Recommendations */}
        {compliance.recommendations.length > 0 && (
          <div>
            <h4 className="font-medium text-gray-900 dark:text-white mb-3">Recommendations</h4>
            <div className="space-y-2">
              {compliance.recommendations.map((recommendation, index) => (
                <div key={index} className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3">
                  <div className="flex items-start space-x-2">
                    <CheckCircle className="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0" />
                    <span className="text-sm text-blue-800 dark:text-blue-200">{recommendation}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {compliance.gaps.length === 0 && compliance.recommendations.length === 0 && (
          <div className="text-center py-8 text-gray-500 dark:text-gray-400">
            <CheckCircle className="w-12 h-12 mx-auto mb-4 text-gray-400" />
            <p>No gaps or recommendations identified</p>
            <p className="text-sm mt-2">This domain appears to be fully compliant</p>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className={`bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 ${className}`}>
      {/* Header */}
      <div className="p-6 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Compliance Tracking</h2>
            <p className="text-gray-600 dark:text-gray-400">Monitor compliance status across enterprise domains</p>
          </div>
          <div className="flex items-center space-x-2 text-sm text-gray-500 dark:text-gray-400">
            <Shield className="w-4 h-4" />
            <span>{compliantDomains} of {totalDomains} domains compliant</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 dark:border-gray-700">
        <nav className="flex space-x-8 px-6">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setSelectedTab(tab.id as any)}
                className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm ${
                  selectedTab === tab.id
                    ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                    : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Content */}
      <div className="p-6">
        {selectedTab === 'overview' && renderOverview()}
        {selectedTab === 'requirements' && renderRequirements()}
        {selectedTab === 'gaps' && renderGaps()}
      </div>

      {/* Summary */}
      <div className="p-6 bg-gray-50 dark:bg-gray-700 rounded-b-lg">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">Compliance Summary</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">{totalDomains}</div>
            <div className="text-gray-600 dark:text-gray-400">Total Domains</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">{compliantDomains}</div>
            <div className="text-gray-600 dark:text-gray-400">Compliant</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-red-600">{nonCompliantDomains}</div>
            <div className="text-gray-600 dark:text-gray-400">Non-Compliant</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-yellow-600">{partialDomains}</div>
            <div className="text-gray-600 dark:text-gray-400">Partial</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ComplianceTrackingView; 