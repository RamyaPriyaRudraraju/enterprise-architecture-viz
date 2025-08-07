import { useState, useMemo } from 'react';
import { EntityNode } from '@/types';
import { safeSerialize } from '@/utils/utilities';

export const useSearch = (entities: EntityNode[]) => {
  const [query, setQuery] = useState('');
  const results = useMemo(() => {
    if (!query) return entities;
    return entities.filter(e =>
      e.name.toLowerCase().includes(query.toLowerCase()) ||
      e.id.toLowerCase().includes(query.toLowerCase()) ||
      safeSerialize(e.metadata).toLowerCase().includes(query.toLowerCase())
    );
  }, [entities, query]);

  return {
    query,
    setQuery,
    results,
  };
};

export default useSearch; 