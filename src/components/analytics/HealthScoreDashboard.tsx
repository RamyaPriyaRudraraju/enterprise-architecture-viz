import React from 'react';
import { TrendingUp, TrendingDown, AlertTriangle, CheckCircle, XCircle } from 'lucide-react';
import { HealthScore, LayerType, DomainType } from '@/types';

interface HealthScoreDashboardProps {
  healthScore: HealthScore;
  className?: string;
}

const getHealthColor = (score: number): string => {
  if (score >= 80) return 'text-green-600 bg-green-100';
  if (score >= 60) return 'text-yellow-600 bg-yellow-100';
  if (score >= 40) return 'text-orange-600 bg-orange-100';
  return 'text-red-600 bg-red-100';
};

const getHealthIcon = (score: number) => {
  if (score >= 80) return <CheckCircle className="w-5 h-5" />;
  if (score >= 60) return <AlertTriangle className="w-5 h-5" />;
  return <XCircle className="w-5 h-5" />;
};

const getHealthLabel = (score: number): string => {
  if (score >= 80) return 'Excellent';
  if (score >= 60) return 'Good';
  if (score >= 40) return 'Fair';
  return 'Poor';
};

export const HealthScoreDashboard: React.FC<HealthScoreDashboardProps> = ({ healthScore, className = '' }) => {
  const overallHealth = healthScore.overall;
  const healthColor = getHealthColor(overallHealth);
  const healthIcon = getHealthIcon(overallHealth);
  const healthLabel = getHealthLabel(overallHealth);

  return (
    <div className={`bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 ${className}`}>
      {/* Header */}
      <div className="p-6 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Architecture Health Score</h2>
            <p className="text-gray-600 dark:text-gray-400">Overall health assessment of your enterprise architecture</p>
          </div>
          <div className={`flex items-center space-x-3 p-4 rounded-lg ${healthColor}`}>
            {healthIcon}
            <div>
              <div className="text-2xl font-bold">{Math.round(overallHealth)}</div>
              <div className="text-sm font-medium">{healthLabel}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Overall Score */}
      <div className="p-6">
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Overall Health</h3>
          <div className="relative pt-1">
            <div className="flex mb-2 items-center justify-between">
              <div>
                <span className="text-xs font-semibold inline-block py-1 px-2 uppercase rounded-full text-blue-600 bg-blue-200">
                  Score
                </span>
              </div>
              <div className="text-right">
                <span className="text-xs font-semibold inline-block text-blue-600">
                  {Math.round(overallHealth)}%
                </span>
              </div>
            </div>
            <div className="overflow-hidden h-2 mb-4 text-xs flex rounded bg-blue-200">
              <div
                style={{ width: `${overallHealth}%` }}
                className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-blue-500"
              />
            </div>
          </div>
        </div>

        {/* Health Factors */}
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Health Factors</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {Object.entries(healthScore.factors).map(([factor, score]) => (
              <div key={factor} className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300 capitalize">
                    {factor.replace(/([A-Z])/g, ' $1').trim()}
                  </span>
                  <span className={`text-sm font-bold ${getHealthColor(score)}`}>
                    {Math.round(score)}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full ${
                      score >= 80 ? 'bg-green-500' : score >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                    }`}
                    style={{ width: `${score}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Layer Scores */}
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Layer Health</h3>
          <div className="space-y-3">
            {Object.entries(healthScore.layers).map(([layer, score]) => (
              <div key={layer} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className={`w-3 h-3 rounded-full ${
                    score >= 80 ? 'bg-green-500' : score >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                  }`} />
                  <span className="font-medium text-gray-900 dark:text-white capitalize">
                    {layer.toLowerCase()}
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    {Math.round(score)}%
                  </span>
                  {score >= 80 ? (
                    <TrendingUp className="w-4 h-4 text-green-500" />
                  ) : (
                    <TrendingDown className="w-4 h-4 text-red-500" />
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Domain Scores */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Domain Health</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {Object.entries(healthScore.domains).slice(0, 8).map(([domain, score]) => (
              <div key={domain} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <span className="text-sm font-medium text-gray-900 dark:text-white capitalize">
                  {domain.toLowerCase().replace(/_/g, ' ')}
                </span>
                <div className="flex items-center space-x-2">
                  <span className={`text-sm font-bold ${getHealthColor(score)}`}>
                    {Math.round(score)}%
                  </span>
                  <div className={`w-2 h-2 rounded-full ${
                    score >= 80 ? 'bg-green-500' : score >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                  }`} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recommendations */}
      <div className="p-6 bg-gray-50 dark:bg-gray-700 rounded-b-lg">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">Recommendations</h3>
        <div className="space-y-2">
          {overallHealth < 80 && (
            <div className="flex items-start space-x-2 text-sm text-gray-700 dark:text-gray-300">
              <AlertTriangle className="w-4 h-4 text-yellow-500 mt-0.5 flex-shrink-0" />
              <span>Focus on improving completeness and consistency scores</span>
            </div>
          )}
          {Object.entries(healthScore.factors).some(([_, score]) => score < 60) && (
            <div className="flex items-start space-x-2 text-sm text-gray-700 dark:text-gray-300">
              <AlertTriangle className="w-4 h-4 text-orange-500 mt-0.5 flex-shrink-0" />
              <span>Address low-scoring health factors to improve overall architecture quality</span>
            </div>
          )}
          {Object.entries(healthScore.layers).some(([_, score]) => score < 60) && (
            <div className="flex items-start space-x-2 text-sm text-gray-700 dark:text-gray-300">
              <AlertTriangle className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
              <span>Review and improve low-scoring layers to ensure balanced architecture</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default HealthScoreDashboard; 