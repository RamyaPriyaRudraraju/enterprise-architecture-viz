declare module 'reactflow' {
  import * as React from 'react';
  export interface Node<T = any> {
    id: string;
    type?: string;
    data: T;
    position: { x: number; y: number };
    [key: string]: any;
  }
  export interface Edge<T = any> {
    id: string;
    source: string;
    target: string;
    type?: string;
    data?: T;
    [key: string]: any;
  }
  export interface NodeProps<T = any> {
    id: string;
    data: T;
    selected: boolean;
    [key: string]: any;
  }
  export interface EdgeProps<T = any> {
    id: string;
    data?: T;
    [key: string]: any;
  }
  export interface ReactFlowInstance {
    toObject: () => any;
    fitView: (...args: any[]) => void;
    zoomIn: (...args: any[]) => void;
    zoomOut: (...args: any[]) => void;
    [key: string]: any;
  }
  export const ReactFlowProvider: React.FC<any>;
  export const Panel: React.FC<any>;
  export const MarkerType: any;
  export const Position: any;
  export const Handle: React.FC<any>;
  export const getBezierPath: (...args: any[]) => any;
  export const Controls: React.FC<any>;
  export const MiniMap: React.FC<any>;
  export const Background: React.FC<any>;
  export const useNodesState: any;
  export const useEdgesState: any;
  export const addEdge: any;
  export const Connection: any;
  const ReactFlow: React.FC<any>;
  export default ReactFlow;
} 