import React, { useState } from 'react';
import { AlertTriangle, TrendingUp, TrendingDown, Shield, Activity, Clock } from 'lucide-react';
import { RiskAssessment } from '@/services/analyticsService';

interface RiskAssessmentDashboardProps {
  riskAssessment: RiskAssessment;
  className?: string;
}

const getRiskSeverityColor = (severity: string): string => {
  switch (severity) {
    case 'LOW': return 'text-green-600 bg-green-100';
    case 'MEDIUM': return 'text-yellow-600 bg-yellow-100';
    case 'HIGH': return 'text-orange-600 bg-orange-100';
    case 'CRITICAL': return 'text-red-600 bg-red-100';
    default: return 'text-gray-600 bg-gray-100';
  }
};

const getRiskStatusColor = (status: string): string => {
  switch (status) {
    case 'OPEN': return 'text-red-600 bg-red-100';
    case 'MITIGATED': return 'text-green-600 bg-green-100';
    case 'ACCEPTED': return 'text-blue-600 bg-blue-100';
    case 'CLOSED': return 'text-gray-600 bg-gray-100';
    default: return 'text-gray-600 bg-gray-100';
  }
};

export const RiskAssessmentDashboard: React.FC<RiskAssessmentDashboardProps> = ({ 
  riskAssessment, 
  className = '' 
}) => {
  const [selectedTab, setSelectedTab] = useState<'overview' | 'risks' | 'matrix' | 'trends'>('overview');

  const tabs = [
    { id: 'overview', label: 'Risk Overview', icon: Shield },
    { id: 'risks', label: 'Risk Details', icon: AlertTriangle },
    { id: 'matrix', label: 'Risk Matrix', icon: Activity },
    { id: 'trends', label: 'Risk Trends', icon: TrendingUp },
  ];

  const criticalRisks = riskAssessment.risks.filter(r => r.severity === 'CRITICAL');
  const highRisks = riskAssessment.risks.filter(r => r.severity === 'HIGH');
  const openRisks = riskAssessment.risks.filter(r => r.status === 'OPEN');

  const renderOverview = () => (
    <div className="space-y-6">
      {/* Risk Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Risks</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{riskAssessment.risks.length}</p>
            </div>
            <AlertTriangle className="w-8 h-8 text-gray-400" />
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Critical Risks</p>
              <p className="text-2xl font-bold text-red-600">{criticalRisks.length}</p>
            </div>
            <AlertTriangle className="w-8 h-8 text-red-500" />
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">High Risks</p>
              <p className="text-2xl font-bold text-orange-600">{highRisks.length}</p>
            </div>
            <AlertTriangle className="w-8 h-8 text-orange-500" />
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Open Risks</p>
              <p className="text-2xl font-bold text-blue-600">{openRisks.length}</p>
            </div>
            <Clock className="w-8 h-8 text-blue-500" />
          </div>
        </div>
      </div>

      {/* Top Risks */}
      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Top Risks</h3>
        <div className="space-y-3">
          {riskAssessment.topRisks.slice(0, 5).map((riskId, index) => {
            const risk = riskAssessment.risks.find(r => r.id === riskId);
            if (!risk) return null;
            
            return (
              <div key={riskId} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className={`w-3 h-3 rounded-full ${
                    risk.severity === 'CRITICAL' ? 'bg-red-500' : 
                    risk.severity === 'HIGH' ? 'bg-orange-500' : 
                    risk.severity === 'MEDIUM' ? 'bg-yellow-500' : 'bg-green-500'
                  }`} />
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">{risk.name}</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{risk.description}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getRiskSeverityColor(risk.severity)}`}>
                    {risk.severity}
                  </span>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getRiskStatusColor(risk.status)}`}>
                    {risk.status}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Risk Distribution */}
      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Risk Distribution</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-red-600">{criticalRisks.length}</div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Critical</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-orange-600">{highRisks.length}</div>
            <div className="text-sm text-gray-600 dark:text-gray-400">High</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-yellow-600">
              {riskAssessment.risks.filter(r => r.severity === 'MEDIUM').length}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Medium</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">
              {riskAssessment.risks.filter(r => r.severity === 'LOW').length}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Low</div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderRisks = () => (
    <div className="space-y-4">
      <div className="text-sm text-gray-600 dark:text-gray-400 mb-4">
        Detailed view of all identified risks with their probability, impact, and mitigation strategies.
      </div>
      
      {riskAssessment.risks.length > 0 ? (
        <div className="space-y-4">
          {riskAssessment.risks.map((risk) => (
            <div key={risk.id} className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <h4 className="font-medium text-gray-900 dark:text-white">{risk.name}</h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{risk.description}</p>
                </div>
                <div className="flex items-center space-x-2 ml-4">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getRiskSeverityColor(risk.severity)}`}>
                    {risk.severity}
                  </span>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getRiskStatusColor(risk.status)}`}>
                    {risk.status}
                  </span>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-3">
                <div>
                  <span className="text-xs font-medium text-gray-500 dark:text-gray-400">Probability</span>
                  <div className="text-sm font-medium text-gray-900 dark:text-white">
                    {Math.round(risk.probability * 100)}%
                  </div>
                </div>
                <div>
                  <span className="text-xs font-medium text-gray-500 dark:text-gray-400">Impact</span>
                  <div className="text-sm font-medium text-gray-900 dark:text-white">
                    {Math.round(risk.impact * 100)}%
                  </div>
                </div>
                <div>
                  <span className="text-xs font-medium text-gray-500 dark:text-gray-400">Owner</span>
                  <div className="text-sm font-medium text-gray-900 dark:text-white">{risk.owner}</div>
                </div>
              </div>
              
              {risk.mitigation.length > 0 && (
                <div>
                  <span className="text-xs font-medium text-gray-500 dark:text-gray-400">Mitigation Strategies</span>
                  <ul className="mt-1 space-y-1">
                    {risk.mitigation.map((strategy, index) => (
                      <li key={index} className="text-sm text-gray-600 dark:text-gray-400 flex items-start">
                        <span className="w-1 h-1 bg-gray-400 rounded-full mt-2 mr-2 flex-shrink-0" />
                        {strategy}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-8 text-gray-500 dark:text-gray-400">
          <Shield className="w-12 h-12 mx-auto mb-4 text-gray-400" />
          <p>No risks identified</p>
        </div>
      )}
    </div>
  );

  const renderMatrix = () => (
    <div className="space-y-4">
      <div className="text-sm text-gray-600 dark:text-gray-400 mb-4">
        Risk matrix showing probability vs impact relationships for all identified risks.
      </div>
      
      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6">
        <div className="text-center mb-4">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Risk Matrix</h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">Probability vs Impact</p>
        </div>
        
        <div className="grid grid-cols-5 gap-1">
          {/* Matrix headers */}
          <div className="text-center text-xs font-medium text-gray-500 dark:text-gray-400 p-2">Impact</div>
          <div className="text-center text-xs font-medium text-gray-500 dark:text-gray-400 p-2">Very Low</div>
          <div className="text-center text-xs font-medium text-gray-500 dark:text-gray-400 p-2">Low</div>
          <div className="text-center text-xs font-medium text-gray-500 dark:text-gray-400 p-2">Medium</div>
          <div className="text-center text-xs font-medium text-gray-500 dark:text-gray-400 p-2">High</div>
          
          {/* Matrix rows */}
          {['Very High', 'High', 'Medium', 'Low', 'Very Low'].map((impact, impactIndex) => (
            <React.Fragment key={impact}>
              <div className="text-xs font-medium text-gray-500 dark:text-gray-400 p-2 border-t border-gray-200 dark:border-gray-700">
                {impact}
              </div>
              {[0.1, 0.3, 0.5, 0.7, 0.9].map((probability, probIndex) => {
                const risksInCell = riskAssessment.risks.filter(r => 
                  Math.abs(r.impact - probability) < 0.2 && 
                  Math.abs(r.probability - (0.9 - impactIndex * 0.2)) < 0.2
                );
                
                return (
                  <div key={probIndex} className={`p-2 text-center text-xs border-t border-l border-gray-200 dark:border-gray-700 ${
                    risksInCell.length > 0 ? 'bg-red-100 dark:bg-red-900/20' : 'bg-gray-50 dark:bg-gray-700'
                  }`}>
                    {risksInCell.length > 0 && (
                      <div className="w-4 h-4 bg-red-500 rounded-full mx-auto text-white text-xs flex items-center justify-center">
                        {risksInCell.length}
                      </div>
                    )}
                  </div>
                );
              })}
            </React.Fragment>
          ))}
        </div>
      </div>
    </div>
  );

  const renderTrends = () => (
    <div className="space-y-4">
      <div className="text-sm text-gray-600 dark:text-gray-400 mb-4">
        Historical trends showing risk evolution over time.
      </div>
      
      {riskAssessment.riskTrends.length > 0 ? (
        <div className="space-y-4">
          {riskAssessment.riskTrends.map((trend, index) => (
            <div key={index} className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-medium text-gray-900 dark:text-white">
                  {trend.date.toLocaleDateString()}
                </h4>
                <div className="flex items-center space-x-4 text-sm">
                  <span className="text-gray-600 dark:text-gray-400">
                    Total: {trend.totalRisks}
                  </span>
                  <span className="text-red-600">
                    Critical: {trend.criticalRisks}
                  </span>
                  <span className="text-green-600">
                    Mitigated: {trend.mitigatedRisks}
                  </span>
                </div>
              </div>
              
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                <div
                  className="bg-blue-500 h-2 rounded-full"
                  style={{ width: `${(trend.totalRisks / Math.max(...riskAssessment.riskTrends.map(t => t.totalRisks))) * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-8 text-gray-500 dark:text-gray-400">
          <TrendingUp className="w-12 h-12 mx-auto mb-4 text-gray-400" />
          <p>No trend data available</p>
        </div>
      )}
    </div>
  );

  return (
    <div className={`bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 ${className}`}>
      {/* Header */}
      <div className="p-6 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Risk Assessment</h2>
            <p className="text-gray-600 dark:text-gray-400">Monitor and manage risks across your enterprise architecture</p>
          </div>
          <div className="flex items-center space-x-2 text-sm text-gray-500 dark:text-gray-400">
            <AlertTriangle className="w-4 h-4" />
            <span>{riskAssessment.risks.length} risks identified</span>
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
        {selectedTab === 'risks' && renderRisks()}
        {selectedTab === 'matrix' && renderMatrix()}
        {selectedTab === 'trends' && renderTrends()}
      </div>

      {/* Summary */}
      <div className="p-6 bg-gray-50 dark:bg-gray-700 rounded-b-lg">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">Risk Summary</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">{riskAssessment.risks.length}</div>
            <div className="text-gray-600 dark:text-gray-400">Total Risks</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-red-600">{criticalRisks.length}</div>
            <div className="text-gray-600 dark:text-gray-400">Critical</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-orange-600">{highRisks.length}</div>
            <div className="text-gray-600 dark:text-gray-400">High</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">{openRisks.length}</div>
            <div className="text-gray-600 dark:text-gray-400">Open</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RiskAssessmentDashboard; 