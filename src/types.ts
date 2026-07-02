import { Node, Edge } from '@xyflow/react';

export type NodeType = 
  | 'page' 
  | 'form' 
  | 'auth' 
  | 'payment' 
  | 'api' 
  | 'decision' 
  | 'database' 
  | 'notification' 
  | 'pattern-root';

export interface DataField {
  id: string;
  key: string;
  value: string;
  inRequest?: boolean;
}

export interface GlobalSaveMapping {
  id: string;
  payloadKey: string;
  globalKey: string;
}

export interface ContentBlock {
  id: string;
  type: 'h1' | 'h2' | 'p';
  text: string;
}

export interface FormField {
  id: string;
  label: string;
  type: 'text' | 'number' | 'email' | 'textarea' | 'checkbox';
  placeholder?: string;
  required?: boolean;
  key?: string;
}

export interface ServiceData extends Record<string, unknown> {
  label: string;
  type: NodeType;
  latency: number; // in ms
  failRate: number; // 0 to 1
  requiresAuth: boolean;
  config?: Record<string, any>;
  requestFields?: DataField[];
  responseFields?: DataField[];
  customFields?: DataField[];
  contentBlocks?: ContentBlock[];
  formFields?: FormField[];
  sendPayload?: boolean;
  payloadFields?: DataField[];
  globalSaveMappings?: GlobalSaveMapping[];
  documentation?: string;
}

export type AppNode = Node<ServiceData, NodeType>;

export interface Pattern {
  id: string;
  name: string;
  description: string;
  category?: string;
  nodes: Partial<AppNode>[];
  edges: Partial<Edge>[];
  globalVariables?: DataField[];
}

export interface AppState {
  nodes: AppNode[];
  edges: Edge[];
  selectedNodeId: string | null;
  isPreviewing: boolean;
  activePreviewNodeId: string | null;
  globalVariables: DataField[];
  simulationPayload: Record<string, string>;
  leftCollapsed?: boolean;
  rightCollapsed?: boolean;
  setLeftCollapsed?: (collapsed: boolean) => void;
  setRightCollapsed?: (collapsed: boolean) => void;
  
  onNodesChange: (changes: any) => void;
  onEdgesChange: (changes: any) => void;
  onConnect: (connection: any) => void;
  
  setNodes: (nodes: AppNode[]) => void;
  setEdges: (edges: Edge[]) => void;
  selectNode: (id: string | null) => void;
  updateNodeData: (id: string, data: Partial<ServiceData>) => void;
  addNode: (type: NodeType, position: { x: number; y: number }) => void;
  applyPattern: (pattern: Pattern) => void;
  startPreview: () => void;
  stopPreview: () => void;
  nextPreviewStep: () => void;
  
  addGlobalVariable: () => void;
  removeGlobalVariable: (id: string) => void;
  updateGlobalVariable: (id: string, updates: Partial<DataField>) => void;
  savePayloadToGlobal: (mappings: GlobalSaveMapping[], activePayload: Record<string, string>) => void;
  
  updateSimulationPayload: (payload: Record<string, string>, replace?: boolean) => void;
  clearSimulationPayload: () => void;
  updateEdgeRule: (edgeId: string, condition: any, label: string) => void;
  updateEdge: (edgeId: string, updates: Partial<Edge>) => void;
  globalEdgeType: 'bezier' | 'smoothstep' | 'straight' | 'step';
  setGlobalEdgeType: (type: 'bezier' | 'smoothstep' | 'straight' | 'step') => void;
  reverseEdge: (edgeId: string) => void;
  deleteEdge: (edgeId: string) => void;
  customPatterns: Pattern[];
  addCustomPattern: (pattern: Pattern) => void;
  deleteCustomPattern: (id: string) => void;
  customBlueprints?: Pattern[];
  addCustomBlueprint?: (pattern: Pattern) => void;
  deleteCustomBlueprint?: (id: string) => void;
  workflowName?: string;
  workflowDoc?: string;
  updateWorkflowMetadata?: (updates: { name?: string; doc?: string }) => void;
}
