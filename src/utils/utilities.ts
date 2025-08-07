import { ArchitectureComponent, Connection, DiagramNode, DiagramEdge } from '@/types';

// Component utilities
export const generateId = (): string => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

export const getComponentColor = (type: string): string => {
  const colorMap: Record<string, string> = {
    service: '#3B82F6',      // blue
    database: '#10B981',     // green
    api: '#F59E0B',          // yellow
    frontend: '#EF4444',     // red
    backend: '#8B5CF6',      // purple
    external: '#6B7280',     // gray
    integration: '#EC4899',  // pink
    queue: '#F97316',        // orange
  };
  return colorMap[type] || '#6B7280';
};

export const getStatusColor = (status: string): string => {
  const statusColorMap: Record<string, string> = {
    active: '#10B981',      // green
    inactive: '#EF4444',    // red
    deprecated: '#F59E0B',  // yellow
    planned: '#3B82F6',     // blue
    maintenance: '#F97316', // orange
  };
  return statusColorMap[status] || '#6B7280';
};

// Data transformation utilities
export const transformToNodes = (components: ArchitectureComponent[]): DiagramNode[] => {
  return components.map((component) => ({
    id: component.id,
    type: 'custom',
    data: {
      label: component.name,
      component,
    },
    position: component.position || { x: 0, y: 0 },
    style: {
      backgroundColor: getComponentColor(component.type),
      color: 'white',
      border: '1px solid #374151',
      borderRadius: '8px',
      padding: '10px',
    },
  }));
};

export const transformToEdges = (connections: Connection[]): DiagramEdge[] => {
  return connections.map((connection) => ({
    id: connection.id,
    source: connection.sourceId,
    target: connection.targetId,
    type: 'smoothstep',
    data: {
      connection,
    },
    style: {
      stroke: '#6B7280',
      strokeWidth: 2,
    },
  }));
};

// File processing utilities
export const readFileAsText = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        resolve(event.target.result as string);
      } else {
        reject(new Error('Failed to read file'));
      }
    };
    reader.onerror = () => reject(new Error('File reading error'));
    reader.readAsText(file);
  });
};

export const downloadJson = (data: any, filename: string): void => {
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

// Layout utilities
export const autoLayout = (components: ArchitectureComponent[]): ArchitectureComponent[] => {
  const gridSize = 200;
  const cols = Math.ceil(Math.sqrt(components.length));
  
  return components.map((component, index) => ({
    ...component,
    position: {
      x: (index % cols) * gridSize,
      y: Math.floor(index / cols) * gridSize,
    },
  }));
};

// Validation utilities
export const validateComponent = (component: Partial<ArchitectureComponent>): string[] => {
  const errors: string[] = [];
  
  if (!component.name?.trim()) {
    errors.push('Component name is required');
  }
  
  if (!component.type) {
    errors.push('Component type is required');
  }
  
  if (!component.id?.trim()) {
    errors.push('Component ID is required');
  }
  
  return errors;
};

export const validateConnection = (connection: Partial<Connection>): string[] => {
  const errors: string[] = [];
  
  if (!connection.sourceId?.trim()) {
    errors.push('Source component ID is required');
  }
  
  if (!connection.targetId?.trim()) {
    errors.push('Target component ID is required');
  }
  
  if (!connection.type) {
    errors.push('Connection type is required');
  }
  
  if (connection.sourceId === connection.targetId) {
    errors.push('Source and target components cannot be the same');
  }
  
  return errors;
}; 

/**
 * Safely serialize an object for search/filtering, converting Date objects to strings
 */
export const safeSerialize = (obj: any): string => {
  const replacer = (key: string, value: any) => {
    if (value instanceof Date) {
      return value.toISOString();
    }
    return value;
  };
  return JSON.stringify(obj, replacer);
}; 