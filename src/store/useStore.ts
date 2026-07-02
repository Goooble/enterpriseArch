import { create } from 'zustand';
import { 
  addEdge, 
  applyNodeChanges, 
  applyEdgeChanges,
  Connection,
  Edge,
  NodeChange,
  EdgeChange,
  MarkerType
} from '@xyflow/react';
import { AppState, AppNode, NodeType, ServiceData, Pattern, DataField, GlobalSaveMapping } from '../types';

const initialNodes: AppNode[] = [
  {
    id: 'start',
    type: 'page',
    position: { x: 250, y: 5 },
    data: { 
      label: 'Welcome Page', 
      type: 'page', 
      latency: 0, 
      failRate: 0, 
      requiresAuth: false,
      contentBlocks: [
        { id: 'b1', type: 'h1', text: 'Welcome to GovFlow' },
        { id: 'b2', type: 'h2', text: 'Apply for Public Services Online' },
        { id: 'b3', type: 'p', text: 'This secure portal allows you to easily manage and submit applications for municipal permits, licensing, and other essential government services.' }
      ]
    },
  },
];

const evaluateCondition = (
  payload: Record<string, string>,
  globalVariables: DataField[],
  condition: { field: string; operator: string; value: string }
): boolean => {
  if (!condition) return false;

  if (condition.operator === 'is_error') {
    return (
      payload.status === 'error' ||
      payload.is_error === 'true' ||
      payload.error !== undefined ||
      (condition.field && (
        String(payload[condition.field]).toLowerCase() === 'error' ||
        String(payload[condition.field]).toLowerCase() === 'true'
      ))
    );
  }
  
  if (!condition.field) return false;
  
  let actualValue = payload[condition.field];
  if (actualValue === undefined) {
    const globalVar = globalVariables.find(v => v.key === condition.field);
    if (globalVar) {
      actualValue = globalVar.value;
    }
  }
  
  if (actualValue === undefined) {
    if (condition.operator === 'is_empty') return true;
    return false;
  }
  
  const actual = String(actualValue).trim();
  const target = String(condition.value).trim();
  
  switch (condition.operator) {
    case '==':
      return actual.toLowerCase() === target.toLowerCase();
    case '!=':
      return actual.toLowerCase() !== target.toLowerCase();
    case '>':
      return Number(actual) > Number(target);
    case '<':
      return Number(actual) < Number(target);
    case 'contains':
      return actual.toLowerCase().includes(target.toLowerCase());
    case 'is_empty':
      return actual === '';
    case 'is_true':
      return actual.toLowerCase() === 'true' || actual === '1';
    case 'is_false':
      return actual.toLowerCase() === 'false' || actual === '0';
    default:
      return false;
  }
};

const getSavedCustomPatterns = (): Pattern[] => {
  try {
    const saved = localStorage.getItem('govflow_custom_patterns');
    return saved ? JSON.parse(saved) : [];
  } catch (e) {
    return [];
  }
};

const getSavedCustomBlueprints = (): Pattern[] => {
  try {
    const saved = localStorage.getItem('govflow_custom_blueprints');
    return saved ? JSON.parse(saved) : [];
  } catch (e) {
    return [];
  }
};

export const useStore = create<AppState>((set, get) => ({
  nodes: initialNodes,
  edges: [],
  selectedNodeId: null,
  isPreviewing: false,
  activePreviewNodeId: null,
  globalVariables: [
    { id: 'g_v1', key: 'env', value: 'production' },
    { id: 'g_v2', key: 'department_id', value: 'dept_municipal_205' },
    { id: 'g_v3', key: 'region_code', value: 'REG-NORTH' }
  ],
  globalEdgeType: 'smoothstep',
  simulationPayload: {},
  customPatterns: getSavedCustomPatterns(),
  customBlueprints: getSavedCustomBlueprints(),
  workflowName: 'Municipal Permit Approval Workflow',
  workflowDoc: 'The goal of this digital service is to allow citizens to apply for municipal permits online. Outgoing routing filters authorize, validate, and secure the applicant lifecycle.',
  leftCollapsed: false,
  rightCollapsed: false,

  setLeftCollapsed: (collapsed: boolean) => set({ leftCollapsed: collapsed }),
  setRightCollapsed: (collapsed: boolean) => set({ rightCollapsed: collapsed }),

  setGlobalEdgeType: (type: 'bezier' | 'smoothstep' | 'straight' | 'step') => {
    set({
      globalEdgeType: type,
      edges: get().edges.map(e => ({
        ...e,
        type: type
      }))
    });
  },

  updateWorkflowMetadata: (updates) => {
    set({
      workflowName: updates.name !== undefined ? updates.name : get().workflowName,
      workflowDoc: updates.doc !== undefined ? updates.doc : get().workflowDoc,
    });
  },

  onNodesChange: (changes: NodeChange[]) => {
    set({
      nodes: applyNodeChanges(changes, get().nodes) as any as AppNode[],
    });
  },

  onEdgesChange: (changes: EdgeChange[]) => {
    set({
      edges: applyEdgeChanges(changes, get().edges),
    });
  },

  onConnect: (connection: Connection) => {
    let normalized = { ...connection };
    if (connection.sourceHandle?.endsWith('-target') && connection.targetHandle?.endsWith('-source')) {
      normalized = {
        source: connection.target,
        sourceHandle: connection.targetHandle,
        target: connection.source,
        targetHandle: connection.sourceHandle
      };
    }
    set({
      edges: addEdge({
        ...normalized,
        animated: true,
        type: get().globalEdgeType,
        style: { stroke: '#0003a4', strokeWidth: 3 },
        markerEnd: { type: MarkerType.ArrowClosed, color: '#0003a4', width: 16, height: 16 }
      }, get().edges),
    });
  },

  setNodes: (nodes: AppNode[]) => set({ nodes }),
  setEdges: (edges: Edge[]) => set({ edges }),
  
  selectNode: (id: string | null) => set({ selectedNodeId: id }),

  updateNodeData: (id: string, data: Partial<ServiceData>) => {
    set({
      nodes: get().nodes.map((node) => {
        if (node.id === id) {
          return { ...node, data: { ...node.data, ...data } };
        }
        return node;
      }),
    });
  },

  addNode: (type: NodeType, position: { x: number; y: number }) => {
    const id = `${type}-${Date.now()}`;
    const newNode: AppNode = {
      id,
      type,
      position,
      data: {
        label: type === 'payment' ? 'GovPay Secure Terminal' : `New ${type}`,
        type,
        latency: type === 'payment' ? 800 : 0,
        failRate: type === 'payment' ? 0.05 : 0,
        requiresAuth: false,
        config: type === 'payment' ? {
          paymentGateway: 'Stripe GovPay',
          currency: 'USD',
          chargeAmount: '100.00',
          surchargeType: 'percent',
          surchargeRate: '2.5',
          idempotencyRequired: true,
          timeoutLimit: 15000,
          maxRetries: 3,
          maxTransactionLimit: '10000.00'
        } : {},
        requestFields: type === 'api' ? [
          { id: Math.random().toString(36).substr(2, 9), key: 'citizen_id', value: 'string', inRequest: true },
          { id: Math.random().toString(36).substr(2, 9), key: 'timestamp', value: 'string', inRequest: true }
        ] : [],
        responseFields: type === 'api' ? [
          { id: Math.random().toString(36).substr(2, 9), key: 'status', value: 'SUCCESS' },
          { id: Math.random().toString(36).substr(2, 9), key: 'transaction_id', value: 'string' }
        ] : [],
        customFields: [],
        contentBlocks: type === 'page' ? [
          { id: Math.random().toString(36).substr(2, 9), type: 'h1', text: 'New Page Outline' },
          { id: Math.random().toString(36).substr(2, 9), type: 'p', text: 'Enter some details or subheadings for this screen block.' }
        ] : [],
        formFields: type === 'form' ? [
          { id: Math.random().toString(36).substr(2, 9), label: 'Full Legal Name', type: 'text', placeholder: 'e.g. John Doe', required: true },
          { id: Math.random().toString(36).substr(2, 9), label: 'Primary Contact Email', type: 'email', placeholder: 'e.g. name@example.gov', required: true }
        ] : []
      },
    };
    set({ nodes: [...get().nodes, newNode] });
  },

  applyPattern: (pattern: Pattern) => {
    const offset = { x: Math.random() * 100, y: Math.random() * 100 };
    const timestamp = Date.now();
    
    // Create new IDs for nodes to avoid collisions
    const idMap: Record<string, string> = {};
    const newNodes = pattern.nodes.map(n => {
      const newId = `${n.type}-${timestamp}-${n.id}`;
      idMap[n.id!] = newId;
      const data = { ...(n.data || {}) } as ServiceData;
      if (n.type === 'page' && (!data.contentBlocks || data.contentBlocks.length === 0)) {
        data.contentBlocks = [
          { id: `${newId}-b1`, type: 'h1', text: `Welcome to ${data.label || 'Service'}` },
          { id: `${newId}-b2`, type: 'p', text: 'Please proceed through the steps to complete this digital service journey.' }
        ];
      }
      return {
        ...n,
        id: newId,
        data,
        position: { 
          x: (n.position?.x || 0) + offset.x + 300, 
          y: (n.position?.y || 0) + offset.y + 100 
        }
      };
    }) as AppNode[];
    
    // Create new edges with remapped IDs
    const newEdges = pattern.edges.map(e => ({
      ...e,
      id: `e-${timestamp}-${e.id}`,
      source: idMap[e.source!],
      target: idMap[e.target!],
      type: e.type || get().globalEdgeType || 'smoothstep',
    })) as Edge[];
    
    set({ 
      nodes: [...get().nodes, ...newNodes],
      edges: [...get().edges, ...newEdges]
    });

    if (pattern.globalVariables && pattern.globalVariables.length > 0) {
      const currentGlobals = [...get().globalVariables];
      pattern.globalVariables.forEach(pVar => {
        const existingIdx = currentGlobals.findIndex(gVar => gVar.key === pVar.key);
        if (existingIdx > -1) {
          currentGlobals[existingIdx] = {
            ...currentGlobals[existingIdx],
            value: pVar.value
          };
        } else {
          currentGlobals.push({
            id: pVar.id || `g_v-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
            key: pVar.key,
            value: pVar.value
          });
        }
      });
      set({ globalVariables: currentGlobals });
    }
  },

  startPreview: () => {
    const { nodes, edges } = get();
    if (nodes.length === 0) return;

    // Find entry point
    let entryNode = nodes.find(node => 
      !edges.some(edge => edge.target === node.id)
    );

    if (!entryNode && nodes.length > 0) entryNode = nodes[0];

    set({ 
      isPreviewing: true, 
      activePreviewNodeId: entryNode?.id || null,
      simulationPayload: {} // Clear payload on start
    });
  },

  stopPreview: () => set({ isPreviewing: false, activePreviewNodeId: null, simulationPayload: {} }),

  nextPreviewStep: async () => {
    const { activePreviewNodeId, edges, nodes, simulationPayload, globalVariables } = get();
    if (!activePreviewNodeId) return;

    const currentNode = nodes.find(n => n.id === activePreviewNodeId);
    if (!currentNode) return;

    // If current node is a decision node, evaluate branching logic rules
    if (currentNode.data.type === 'decision') {
      const outgoingEdges = edges.filter(e => e.source === activePreviewNodeId);
      
      let matchedEdge = null;
      let defaultEdge = null;
      
      for (const edge of outgoingEdges) {
        const condition = edge.data?.condition as { field: string; operator: string; value: string } | undefined;
        if (condition && condition.field) {
          const isMatch = evaluateCondition(simulationPayload, globalVariables, condition);
          if (isMatch) {
            matchedEdge = edge;
            break;
          }
        } else {
          // Edge without explicit condition is the fallback / else path
          defaultEdge = edge;
        }
      }
      
      const selectedEdge = matchedEdge || defaultEdge || outgoingEdges[0];
      if (selectedEdge) {
        set({ activePreviewNodeId: selectedEdge.target });
      } else {
        set({ activePreviewNodeId: null });
      }
    } else {
      // Normal node transitions
      const nextEdge = edges.find(e => e.source === activePreviewNodeId);
      if (nextEdge) {
        set({ activePreviewNodeId: nextEdge.target });
      } else {
        // End of flow
        set({ activePreviewNodeId: null });
      }
    }
  },

  addGlobalVariable: () => {
    const newVar = {
      id: `g_v_${Math.random().toString(36).substr(2, 9)}`,
      key: 'new_variable',
      value: 'value'
    };
    set({ globalVariables: [...get().globalVariables, newVar] });
  },

  removeGlobalVariable: (id: string) => {
    set({ globalVariables: get().globalVariables.filter(v => v.id !== id) });
  },

  updateGlobalVariable: (id: string, updates: Partial<DataField>) => {
    set({
      globalVariables: get().globalVariables.map(v => v.id === id ? { ...v, ...updates } : v)
    });
  },

  savePayloadToGlobal: (mappings: GlobalSaveMapping[], activePayload: Record<string, string>) => {
    const { globalVariables } = get();
    let updatedVars = [...globalVariables];
    
    mappings.forEach(m => {
      if (!m.payloadKey || !m.globalKey) return;
      const val = activePayload[m.payloadKey];
      if (val !== undefined) {
        const idx = updatedVars.findIndex(v => v.key === m.globalKey);
        if (idx !== -1) {
          updatedVars[idx] = { ...updatedVars[idx], value: String(val) };
        } else {
          updatedVars.push({
            id: `g_v_${Math.random().toString(36).substr(2, 9)}`,
            key: m.globalKey,
            value: String(val)
          });
        }
      }
    });
    
    set({ globalVariables: updatedVars });
  },

  updateSimulationPayload: (payload: Record<string, string>, replace = false) => {
    if (replace) {
      set({ simulationPayload: payload });
    } else {
      set({ simulationPayload: { ...get().simulationPayload, ...payload } });
    }
  },

  clearSimulationPayload: () => {
    set({ simulationPayload: {} });
  },

  updateEdgeRule: (edgeId: string, condition: any, label: string) => {
    set({
      edges: get().edges.map(e => {
        if (e.id === edgeId) {
          return {
            ...e,
            label,
            data: { ...e.data, condition },
            // Color condition edges slightly different to stand out
            style: { 
              stroke: condition?.field ? '#d97706' : '#0003a4', 
              strokeWidth: 3 
            }
          };
        }
        return e;
      })
    });
  },

  reverseEdge: (edgeId: string) => {
    set({
      edges: get().edges.map(e => {
        if (e.id === edgeId) {
          const originalSourceSide = (e.sourceHandle || '').split('-')[0] || 'bottom';
          const originalTargetSide = (e.targetHandle || '').split('-')[0] || 'top';
          return {
            ...e,
            source: e.target,
            target: e.source,
            sourceHandle: `${originalTargetSide}-source`,
            targetHandle: `${originalSourceSide}-target`
          };
        }
        return e;
      })
    });
  },

  deleteEdge: (edgeId: string) => {
    set({
      edges: get().edges.filter(e => e.id !== edgeId)
    });
  },

  updateEdge: (edgeId: string, updates: Partial<Edge>) => {
    set({
      edges: get().edges.map(e => {
        if (e.id === edgeId) {
          return { ...e, ...updates };
        }
        return e;
      })
    });
  },

  addCustomPattern: (pattern: Pattern) => {
    const updated = [...get().customPatterns, pattern];
    set({ customPatterns: updated });
    try {
      localStorage.setItem('govflow_custom_patterns', JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
  },

  deleteCustomPattern: (id: string) => {
    const updated = get().customPatterns.filter(p => p.id !== id);
    set({ customPatterns: updated });
    try {
      localStorage.setItem('govflow_custom_patterns', JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
  },

  addCustomBlueprint: (pattern: Pattern) => {
    const updated = [...(get().customBlueprints || []), pattern];
    set({ customBlueprints: updated });
    try {
      localStorage.setItem('govflow_custom_blueprints', JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
  },

  deleteCustomBlueprint: (id: string) => {
    const updated = (get().customBlueprints || []).filter(p => p.id !== id);
    set({ customBlueprints: updated });
    try {
      localStorage.setItem('govflow_custom_blueprints', JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
  }
}));
