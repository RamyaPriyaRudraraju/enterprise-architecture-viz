import React from 'react';
import { DomainType } from '@/types';

interface DomainFilterProps {
  selectedDomains: DomainType[];
  onChange: (domains: DomainType[]) => void;
  className?: string;
}

const DOMAIN_LABELS: Record<DomainType, string> = {
  BUSINESS: 'Business',
  TECHNOLOGY: 'Technology',
  DATA: 'Data',
  SECURITY: 'Security',
  GOVERNANCE: 'Governance',
  RISK: 'Risk',
  COMPLIANCE: 'Compliance',
  FINANCE: 'Finance',
  OPERATIONS: 'Operations',
  HUMAN_RESOURCES: 'Human Resources',
  LEGAL: 'Legal',
  MARKETING: 'Marketing',
  SALES: 'Sales',
  CUSTOMER_SERVICE: 'Customer Service',
  SUPPLY_CHAIN: 'Supply Chain',
  QUALITY_ASSURANCE: 'Quality Assurance',
  RESEARCH_DEVELOPMENT: 'Research & Development',
  APPLICATION: 'Application',
  SERVICE: 'Service',
  INTEGRATION: 'Integration',
  CLOUD: 'Cloud',
  NETWORK: 'Network',
  STRATEGY: 'Strategy',
  ANALYTICS: 'Analytics',
  INFORMATION: 'Information',
  PROCESS: 'Process',
  PROJECT_MANAGEMENT: 'Project Management',
  VENDOR_MANAGEMENT: 'Vendor Management',
  INFRASTRUCTURE: 'Infrastructure'
};

export const DomainFilter: React.FC<DomainFilterProps> = ({ selectedDomains, onChange, className = '' }) => {
  const toggleDomain = (domain: DomainType) => {
    if (selectedDomains.includes(domain)) {
      onChange(selectedDomains.filter(d => d !== domain));
    } else {
      onChange([...selectedDomains, domain]);
    }
  };

  return (
    <div className={`grid grid-cols-2 gap-2 ${className}`}>
      {Object.values(DomainType).map(domain => (
        <label key={domain} className="flex items-center space-x-2 cursor-pointer">
          <input
            type="checkbox"
            checked={selectedDomains.includes(domain)}
            onChange={() => toggleDomain(domain)}
            className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
          />
          <span className="text-xs text-gray-700">{DOMAIN_LABELS[domain]}</span>
        </label>
      ))}
    </div>
  );
};

export default DomainFilter; 