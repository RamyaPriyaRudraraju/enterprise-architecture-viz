import { useState, useCallback } from 'react';
import { LayerType, DomainType, EntityNode } from '@/types';
import { safeSerialize } from '@/utils/utilities';

export const useFiltering = (entities: EntityNode[]) => {
  const [layers, setLayers] = useState<LayerType[]>([]);
  const [domains, setDomains] = useState<DomainType[]>([]);
  const [status, setStatus] = useState<string[]>([]);
  const [metadata, setMetadata] = useState('');

  const applyFilters = useCallback(() => {
    return entities.filter(e =>
      (layers.length === 0 || layers.includes(e.layer)) &&
      (domains.length === 0 || domains.includes(e.domain)) &&
      (status.length === 0 || status.includes(e.metadata.status)) &&
      (metadata === '' || safeSerialize(e.metadata).toLowerCase().includes(metadata.toLowerCase()))
    );
  }, [entities, layers, domains, status, metadata]);

  return {
    layers,
    setLayers,
    domains,
    setDomains,
    status,
    setStatus,
    metadata,
    setMetadata,
    filtered: applyFilters(),
  };
};

export default useFiltering; 