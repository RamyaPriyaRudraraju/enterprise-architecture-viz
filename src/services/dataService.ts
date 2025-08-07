import * as XLSX from 'xlsx';
import { ArchitectureComponent, Connection, ImportedData, ComponentType, ComponentStatus } from '@/types';
import { generateId } from '@/utils';

// Excel/CSV data processing
export class DataService {
  static async importFromExcel(file: File): Promise<ImportedData> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      
      reader.onload = (e) => {
        try {
          const data = new Uint8Array(e.target?.result as ArrayBuffer);
          const workbook = XLSX.read(data, { type: 'array' });
          
          const componentsSheet = workbook.Sheets['Components'] || workbook.Sheets[workbook.SheetNames[0]];
          const connectionsSheet = workbook.Sheets['Connections'] || workbook.Sheets[workbook.SheetNames[1]];
          
          const components = this.parseComponents(componentsSheet);
          const connections = this.parseConnections(connectionsSheet || componentsSheet);
          
          const importedData: ImportedData = {
            components,
            connections,
            metadata: {
              source: file.name,
              timestamp: new Date(),
              version: '1.0.0',
            },
          };
          
          resolve(importedData);
        } catch (error) {
          reject(new Error(`Failed to parse Excel file: ${error instanceof Error ? error.message : 'Unknown error'}`));
        }
      };
      
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsArrayBuffer(file);
    });
  }

  static exportToExcel(components: ArchitectureComponent[], connections: Connection[]): Blob {
    const wb = XLSX.utils.book_new();
    
    // Components sheet
    const componentsData = components.map(comp => ({
      ID: comp.id,
      Name: comp.name,
      Type: comp.type,
      Status: comp.status,
      Description: comp.description || '',
      Dependencies: comp.dependencies.join(', '),
      'Position X': comp.position?.x || 0,
      'Position Y': comp.position?.y || 0,
    }));
    
    const componentsWS = XLSX.utils.json_to_sheet(componentsData);
    XLSX.utils.book_append_sheet(wb, componentsWS, 'Components');
    
    // Connections sheet
    const connectionsData = connections.map(conn => ({
      ID: conn.id,
      'Source ID': conn.sourceId,
      'Target ID': conn.targetId,
      Type: conn.type,
      Description: conn.description || '',
    }));
    
    const connectionsWS = XLSX.utils.json_to_sheet(connectionsData);
    XLSX.utils.book_append_sheet(wb, connectionsWS, 'Connections');
    
    const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    return new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }

  private static parseComponents(sheet: XLSX.WorkSheet): ArchitectureComponent[] {
    if (!sheet) return [];
    
    const jsonData = XLSX.utils.sheet_to_json(sheet);
    
    return jsonData.map((row: any) => {
      const component: ArchitectureComponent = {
        id: row.ID || row.id || generateId(),
        name: row.Name || row.name || 'Unnamed Component',
        type: this.normalizeComponentType(row.Type || row.type || 'service'),
        status: this.normalizeComponentStatus(row.Status || row.status || 'active'),
        description: row.Description || row.description || '',
        dependencies: this.parseDependencies(row.Dependencies || row.dependencies || ''),
        metadata: {
          source: 'excel_import',
          importedAt: new Date().toISOString(),
        },
        position: {
          x: parseFloat(row['Position X'] || row.x || '0') || 0,
          y: parseFloat(row['Position Y'] || row.y || '0') || 0,
        },
      };
      
      return component;
    });
  }

  private static parseConnections(sheet: XLSX.WorkSheet): Connection[] {
    if (!sheet) return [];
    
    const jsonData = XLSX.utils.sheet_to_json(sheet);
    
    return jsonData
      .map((row: any) => {
        if (!row['Source ID'] && !row.sourceId) return null;
        
        const connection: Connection = {
          id: row.ID || row.id || generateId(),
          sourceId: row['Source ID'] || row.sourceId || '',
          targetId: row['Target ID'] || row.targetId || '',
          type: row.Type || row.type || 'dependency',
          description: row.Description || row.description || '',
        };
        
        return connection;
      })
      .filter((conn): conn is Connection => conn !== null);
  }

  private static normalizeComponentType(type: string): ComponentType {
    const normalized = type.toLowerCase().trim();
    const typeMap: Record<string, ComponentType> = {
      service: 'service',
      database: 'database',
      db: 'database',
      api: 'api',
      frontend: 'frontend',
      ui: 'frontend',
      backend: 'backend',
      external: 'external',
      integration: 'integration',
      queue: 'queue',
      message: 'queue',
    };
    
    return typeMap[normalized] || 'service';
  }

  private static normalizeComponentStatus(status: string): ComponentStatus {
    const normalized = status.toLowerCase().trim();
    const statusMap: Record<string, ComponentStatus> = {
      active: 'active',
      inactive: 'inactive',
      deprecated: 'deprecated',
      planned: 'planned',
      maintenance: 'maintenance',
    };
    
    return statusMap[normalized] || 'active';
  }

  private static parseDependencies(deps: string): string[] {
    if (!deps || typeof deps !== 'string') return [];
    
    return deps
      .split(',')
      .map(dep => dep.trim())
      .filter(dep => dep.length > 0);
  }
}

// Mock API service for demonstration
export class APIService {
  private static baseURL = '/api';

  static async fetchArchitectureData(): Promise<{ components: ArchitectureComponent[]; connections: Connection[] }> {
    // Mock data for demonstration
    return new Promise((resolve) => {
      setTimeout(() => {
        const mockComponents: ArchitectureComponent[] = [
          {
            id: '1',
            name: 'User Service',
            type: 'service',
            status: 'active',
            description: 'Handles user authentication and management',
            dependencies: ['2'],
            metadata: {},
            position: { x: 100, y: 100 },
          },
          {
            id: '2',
            name: 'User Database',
            type: 'database',
            status: 'active',
            description: 'PostgreSQL database for user data',
            dependencies: [],
            metadata: {},
            position: { x: 300, y: 200 },
          },
        ];

        const mockConnections: Connection[] = [
          {
            id: 'conn1',
            sourceId: '1',
            targetId: '2',
            type: 'data_flow',
            description: 'User service reads/writes user data',
          },
        ];

        resolve({ components: mockComponents, connections: mockConnections });
      }, 1000);
    });
  }

  static async saveArchitectureData(
    components: ArchitectureComponent[],
    connections: Connection[]
  ): Promise<void> {
    // Mock save operation
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        if (Math.random() > 0.1) { // 90% success rate
          resolve();
        } else {
          reject(new Error('Failed to save data'));
        }
      }, 800);
    });
  }

  static async validateArchitecture(
    components: ArchitectureComponent[],
    connections: Connection[]
  ): Promise<{ isValid: boolean; errors: string[] }> {
    // Mock validation
    return new Promise((resolve) => {
      setTimeout(() => {
        const errors: string[] = [];
        
        // Check for orphaned connections
        connections.forEach(conn => {
          const sourceExists = components.some(c => c.id === conn.sourceId);
          const targetExists = components.some(c => c.id === conn.targetId);
          
          if (!sourceExists) {
            errors.push(`Connection ${conn.id} references non-existent source component ${conn.sourceId}`);
          }
          if (!targetExists) {
            errors.push(`Connection ${conn.id} references non-existent target component ${conn.targetId}`);
          }
        });
        
        // Check for circular dependencies
        const hasCycles = this.detectCycles(components, connections);
        if (hasCycles) {
          errors.push('Circular dependencies detected in architecture');
        }
        
        resolve({
          isValid: errors.length === 0,
          errors,
        });
      }, 500);
    });
  }

  private static detectCycles(components: ArchitectureComponent[], connections: Connection[]): boolean {
    // Simple cycle detection algorithm
    const graph = new Map<string, string[]>();
    
    // Build adjacency list
    components.forEach(comp => graph.set(comp.id, []));
    connections.forEach(conn => {
      const deps = graph.get(conn.sourceId) || [];
      deps.push(conn.targetId);
      graph.set(conn.sourceId, deps);
    });
    
    // DFS cycle detection
    const visited = new Set<string>();
    const recursionStack = new Set<string>();
    
    const hasCycle = (nodeId: string): boolean => {
      visited.add(nodeId);
      recursionStack.add(nodeId);
      
      const neighbors = graph.get(nodeId) || [];
      for (const neighbor of neighbors) {
        if (!visited.has(neighbor)) {
          if (hasCycle(neighbor)) return true;
        } else if (recursionStack.has(neighbor)) {
          return true;
        }
      }
      
      recursionStack.delete(nodeId);
      return false;
    };
    
    for (const [nodeId] of graph) {
      if (!visited.has(nodeId)) {
        if (hasCycle(nodeId)) return true;
      }
    }
    
    return false;
  }
} 