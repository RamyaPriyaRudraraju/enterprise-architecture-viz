import React, { useState } from 'react';
import { LayerType, DomainType } from '@/types';

interface AdvancedFilterProps {
  selectedLayers: LayerType[];
  selectedDomains: DomainType[];
  selectedStatus: string[];
  metadataQuery: string;
  onChange: (filters: {
    layers: LayerType[];
    domains: DomainType[];
    status: string[];
    metadata: string;
  }) => void;
  availableStatus: string[];
  className?: string;
}

export const AdvancedFilter: React.FC<AdvancedFilterProps> = ({
  selectedLayers,
  selectedDomains,
  selectedStatus,
  metadataQuery,
  onChange,
  availableStatus,
  className = '',
}) => {
  const [meta, setMeta] = useState(metadataQuery);

  const handleLayer = (layer: LayerType) => {
    const next = selectedLayers.includes(layer)
      ? selectedLayers.filter(l => l !== layer)
      : [...selectedLayers, layer];
    onChange({ layers: next, domains: selectedDomains, status: selectedStatus, metadata: meta });
  };
  const handleDomain = (domain: DomainType) => {
    const next = selectedDomains.includes(domain)
      ? selectedDomains.filter(d => d !== domain)
      : [...selectedDomains, domain];
    onChange({ layers: selectedLayers, domains: next, status: selectedStatus, metadata: meta });
  };
  const handleStatus = (status: string) => {
    const next = selectedStatus.includes(status)
      ? selectedStatus.filter(s => s !== status)
      : [...selectedStatus, status];
    onChange({ layers: selectedLayers, domains: selectedDomains, status: next, metadata: meta });
  };
  const handleMeta = (e: React.ChangeEvent<HTMLInputElement>) => {
    setMeta(e.target.value);
    onChange({ layers: selectedLayers, domains: selectedDomains, status: selectedStatus, metadata: e.target.value });
  };

  return (
    <div className={`bg-white border border-gray-200 rounded-lg shadow p-4 ${className}`}>
      <div className="mb-2">
        <div className="font-semibold text-xs text-gray-700 mb-1">Layers</div>
        <div className="flex flex-wrap gap-1">
          {Object.values(LayerType).map(layer => (
            <label key={layer} className="flex items-center gap-1 text-xs">
              <input
                type="checkbox"
                checked={selectedLayers.includes(layer)}
                onChange={() => handleLayer(layer)}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              {layer}
            </label>
          ))}
        </div>
      </div>
      <div className="mb-2">
        <div className="font-semibold text-xs text-gray-700 mb-1">Domains</div>
        <div className="flex flex-wrap gap-1">
          {Object.values(DomainType).map(domain => (
            <label key={domain} className="flex items-center gap-1 text-xs">
              <input
                type="checkbox"
                checked={selectedDomains.includes(domain)}
                onChange={() => handleDomain(domain)}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              {domain}
            </label>
          ))}
        </div>
      </div>
      <div className="mb-2">
        <div className="font-semibold text-xs text-gray-700 mb-1">Status</div>
        <div className="flex flex-wrap gap-1">
          {availableStatus.map(status => (
            <label key={status} className="flex items-center gap-1 text-xs">
              <input
                type="checkbox"
                checked={selectedStatus.includes(status)}
                onChange={() => handleStatus(status)}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              {status}
            </label>
          ))}
        </div>
      </div>
      <div className="mb-2">
        <div className="font-semibold text-xs text-gray-700 mb-1">Metadata Search</div>
        <input
          type="text"
          value={meta}
          onChange={handleMeta}
          placeholder="Search metadata..."
          className="w-full px-2 py-1 text-xs border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>
    </div>
  );
};

export default AdvancedFilter; 