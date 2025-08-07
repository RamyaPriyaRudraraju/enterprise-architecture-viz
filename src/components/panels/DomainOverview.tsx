import React from 'react';
import { DomainType } from '@/types';
import { Link } from 'lucide-react';

interface DomainOverviewProps {
  domainStats: Record<DomainType, {
    nodeCount: number;
    dependencies: Record<DomainType, number>;
  }>;
  className?: string;
}

export const DomainOverview: React.FC<DomainOverviewProps> = ({ domainStats, className = '' }) => {
  const domains = Object.keys(domainStats) as DomainType[];

  return (
    <div className={`overflow-x-auto ${className}`}>
      <table className="min-w-full border text-xs">
        <thead>
          <tr>
            <th className="px-2 py-1 border bg-gray-50">Domain</th>
            <th className="px-2 py-1 border bg-gray-50">Nodes</th>
            {domains.map(d => (
              <th key={d} className="px-2 py-1 border bg-gray-50">{d}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {domains.map(domain => (
            <tr key={domain}>
              <td className="px-2 py-1 border font-semibold bg-gray-100">{domain}</td>
              <td className="px-2 py-1 border text-center">{domainStats[domain].nodeCount}</td>
              {domains.map(target => (
                <td key={target} className="px-2 py-1 border text-center">
                  {domainStats[domain].dependencies[target] > 0 ? (
                    <span className="flex items-center justify-center gap-1 text-blue-600">
                      <Link className="w-3 h-3" /> {domainStats[domain].dependencies[target]}
                    </span>
                  ) : '-'}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default DomainOverview; 