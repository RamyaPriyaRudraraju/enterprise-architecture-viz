import { useState, useCallback } from 'react';
import { EntityNode } from '@/types';

export const useSelection = () => {
  const [selected, setSelected] = useState<string[]>([]);
  const [focused, setFocused] = useState<string | null>(null);

  const select = useCallback((ids: string[]) => setSelected(ids), []);
  const clear = useCallback(() => setSelected([]), []);
  const focus = useCallback((id: string | null) => setFocused(id), []);

  return {
    selected,
    focused,
    select,
    clear,
    focus,
  };
};

export default useSelection; 