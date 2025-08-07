import { useState, useCallback, useEffect } from 'react';
import { ArchitectureComponent, Connection, ArchitectureMetrics } from '@/types';
import { generateId, autoLayout } from '@/utils';

interface UseArchitectureReturn {
  components: ArchitectureComponent[];
  connections: Connection[];
  metrics: ArchitectureMetrics;
  loading: boolean;
  error: string | null;
  addComponent: (component: Omit<ArchitectureComponent, 'id'>) => void;
  updateComponent: (id: string, updates: Partial<ArchitectureComponent>) => void;
  removeComponent: (id: string) => void;
  addConnection: (connection: Omit<Connection, 'id'>) => void;
  removeConnection: (id: string) => void;
  applyAutoLayout: () => void;
  clearAll: () => void;
  importData: (data: { components: ArchitectureComponent[]; connections: Connection[] }) => void;
  exportData: () => { components: ArchitectureComponent[]; connections: Connection[] };
}

export const useArchitecture = (): UseArchitectureReturn => {
  const [components, setComponents] = useState<ArchitectureComponent[]>([]);
  const [connections, setConnections] = useState<Connection[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Calculate metrics whenever components or connections change
  const metrics: ArchitectureMetrics = {
    totalComponents: components.length,
    activeServices: components.filter(c => c.status === 'active' && c.type === 'service').length,
    dataSources: components.filter(c => c.type === 'database').length,
    dependencies: connections.length,
    healthScore: components.length > 0 
      ? Math.round((components.filter(c => c.status === 'active').length / components.length) * 100)
      : 0,
  };

  const addComponent = useCallback((componentData: Omit<ArchitectureComponent, 'id'>) => {
    const newComponent: ArchitectureComponent = {
      ...componentData,
      id: generateId(),
    };
    
    setComponents(prev => [...prev, newComponent]);
  }, []);

  const updateComponent = useCallback((id: string, updates: Partial<ArchitectureComponent>) => {
    setComponents(prev => 
      prev.map(component => 
        component.id === id 
          ? { ...component, ...updates }
          : component
      )
    );
  }, []);

  const removeComponent = useCallback((id: string) => {
    setComponents(prev => prev.filter(component => component.id !== id));
    
    // Remove connections that reference this component
    setConnections(prev => 
      prev.filter(connection => 
        connection.sourceId !== id && connection.targetId !== id
      )
    );
  }, []);

  const addConnection = useCallback((connectionData: Omit<Connection, 'id'>) => {
    // Check if both components exist
    const sourceExists = components.some(c => c.id === connectionData.sourceId);
    const targetExists = components.some(c => c.id === connectionData.targetId);
    
    if (!sourceExists || !targetExists) {
      setError('Cannot create connection: one or both components do not exist');
      return;
    }

    const newConnection: Connection = {
      ...connectionData,
      id: generateId(),
    };
    
    setConnections(prev => [...prev, newConnection]);
    setError(null);
  }, [components]);

  const removeConnection = useCallback((id: string) => {
    setConnections(prev => prev.filter(connection => connection.id !== id));
  }, []);

  const applyAutoLayout = useCallback(() => {
    const layoutedComponents = autoLayout(components);
    setComponents(layoutedComponents);
  }, [components]);

  const clearAll = useCallback(() => {
    setComponents([]);
    setConnections([]);
    setError(null);
  }, []);

  const importData = useCallback((data: { components: ArchitectureComponent[]; connections: Connection[] }) => {
    setLoading(true);
    try {
      setComponents(data.components);
      setConnections(data.connections);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to import data');
    } finally {
      setLoading(false);
    }
  }, []);

  const exportData = useCallback(() => {
    return {
      components,
      connections,
    };
  }, [components, connections]);

  // Clear error after 5 seconds
  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => {
        setError(null);
      }, 5000);
      
      return () => clearTimeout(timer);
    }
  }, [error]);

  return {
    components,
    connections,
    metrics,
    loading,
    error,
    addComponent,
    updateComponent,
    removeComponent,
    addConnection,
    removeConnection,
    applyAutoLayout,
    clearAll,
    importData,
    exportData,
  };
};

export default useArchitecture; 