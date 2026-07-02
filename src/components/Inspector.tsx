import React from 'react';
import { useStore } from '../store/useStore';
import { 
  Settings2, 
  Trash2, 
  Activity,
  Zap,
  Plus,
  X,
  Code2,
  Database,
  ArrowRightLeft,
  Share2,
  FileText,
  Globe,
  GitBranch,
  ChevronDown,
  ChevronRight,
  Check,
  CreditCard,
  ShieldCheck
} from 'lucide-react';
import { cn } from '../lib/utils';
import { DataField, ContentBlock, FormField } from '../types';

const FieldList = ({ 
  category, 
  title, 
  icon: Icon, 
  showInRequest = false,
  fields,
  onAdd,
  onRemove,
  onUpdate
}: { 
  category: 'requestFields' | 'responseFields' | 'customFields', 
  title: string, 
  icon: any,
  showInRequest?: boolean,
  fields: DataField[],
  onAdd: (category: 'requestFields' | 'responseFields' | 'customFields') => void,
  onRemove: (category: 'requestFields' | 'responseFields' | 'customFields', id: string) => void,
  onUpdate: (category: 'requestFields' | 'responseFields' | 'customFields', id: string, updates: Partial<DataField>) => void
}) => {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Icon size={14} className="text-gray-400" />
          <h4 className="text-[10px] font-black text-gray-900 uppercase tracking-widest">{title}</h4>
        </div>
        <button 
          onClick={() => onAdd(category)}
          className="p-1 px-2 rounded bg-gray-900 text-white text-[9px] font-black uppercase hover:bg-black transition-colors flex items-center gap-1"
        >
          <Plus size={10} /> Add
        </button>
      </div>
      <div className="space-y-2">
        {fields.map((field) => (
          <div key={field.id} className="flex flex-col gap-2 p-2 bg-gray-50 border border-gray-200 rounded-lg group">
            <div className="flex items-center gap-2">
              <input 
                type="text"
                value={field.key || ''}
                onChange={(e) => onUpdate(category, field.id, { key: e.target.value })}
                className="flex-1 px-2 py-1 bg-white border border-gray-200 rounded text-[11px] font-mono font-bold outline-none focus:border-blue-500"
                placeholder="key"
              />
              <button 
                onClick={() => onRemove(category, field.id)}
                className="p-1 text-gray-300 hover:text-red-500 transition-colors"
              >
                <X size={12} />
              </button>
            </div>
            <div className="flex items-center gap-2">
              <input 
                type="text"
                value={field.value || ''}
                onChange={(e) => onUpdate(category, field.id, { value: e.target.value })}
                className="flex-1 px-2 py-1 bg-white border border-gray-200 rounded text-[11px] font-mono outline-none focus:border-blue-500"
                placeholder="value"
              />
              {showInRequest && (
                <label className="flex items-center gap-2 cursor-pointer shrink-0">
                  <input 
                    type="checkbox"
                    checked={field.inRequest}
                    onChange={(e) => onUpdate(category, field.id, { inRequest: e.target.checked })}
                    className="w-3 h-3 rounded"
                  />
                  <span className="text-[9px] font-black uppercase text-gray-400">Body</span>
                </label>
              )}
            </div>
          </div>
        ))}
        {fields.length === 0 && (
          <div className="text-[9px] text-gray-400 italic py-2 border border-dashed border-gray-200 rounded-lg text-center">
            No fields configured
          </div>
        )}
      </div>
    </div>
  );
};

const ContentBlocksManager = ({
  blocks,
  onAdd,
  onRemove,
  onUpdate,
  onTypeChange
}: {
  blocks: ContentBlock[],
  onAdd: (type: 'h1' | 'h2' | 'p') => void,
  onRemove: (id: string) => void,
  onUpdate: (id: string, text: string) => void,
  onTypeChange: (id: string, type: 'h1' | 'h2' | 'p') => void
}) => {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <FileText size={14} className="text-blue-950" />
          <h4 className="text-[10px] font-black text-gray-900 uppercase tracking-widest">Screen Content Blocks</h4>
        </div>
      </div>

      {/* Quick Add Buttons */}
      <div className="grid grid-cols-3 gap-2">
        <button 
          onClick={() => onAdd('h1')}
          type="button"
          className="flex items-center justify-center gap-1.5 py-2 px-1 border border-gray-900 rounded-xl bg-white hover:bg-gray-50 text-[9px] font-black uppercase tracking-wider text-gray-800 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-x-[1px] active:translate-y-[1px] active:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] transition-all cursor-pointer"
        >
          <Plus size={10} strokeWidth={3} /> H1 Heading
        </button>
        <button 
          onClick={() => onAdd('h2')}
          type="button"
          className="flex items-center justify-center gap-1.5 py-2 px-1 border border-gray-900 rounded-xl bg-white hover:bg-gray-50 text-[9px] font-black uppercase tracking-wider text-gray-800 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-x-[1px] active:translate-y-[1px] active:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] transition-all cursor-pointer"
        >
          <Plus size={10} strokeWidth={3} /> H2 Sub
        </button>
        <button 
          onClick={() => onAdd('p')}
          type="button"
          className="flex items-center justify-center gap-1.5 py-2 px-1 border border-gray-900 rounded-xl bg-white hover:bg-gray-50 text-[9px] font-black uppercase tracking-wider text-gray-800 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-x-[1px] active:translate-y-[1px] active:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] transition-all cursor-pointer"
        >
          <Plus size={10} strokeWidth={3} /> Paragraph
        </button>
      </div>

      {/* Blocks List */}
      <div className="space-y-3">
        {blocks.map((block, index) => (
          <div 
            key={block.id} 
            className="p-3 bg-white border-2 border-gray-900 rounded-xl flex flex-col gap-2.5 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] transition-all group relative"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black text-gray-400">#{index + 1}</span>
                <select 
                  value={block.type}
                  onChange={(e) => onTypeChange(block.id, e.target.value as 'h1' | 'h2' | 'p')}
                  className="px-2 py-0.5 bg-gray-50 border border-gray-200 rounded text-[9px] font-black uppercase tracking-wider outline-none text-gray-700 cursor-pointer"
                >
                  <option value="h1">Header 1</option>
                  <option value="h2">Subheader 2</option>
                  <option value="p">Paragraph</option>
                </select>
              </div>

              <button 
                onClick={() => onRemove(block.id)}
                type="button"
                className="p-1 px-2 text-gray-400 hover:text-red-500 hover:bg-red-50 border border-transparent hover:border-red-100 rounded text-[9px] font-black uppercase transition-colors"
              >
                Delete
              </button>
            </div>

            <textarea 
              rows={block.type === 'p' ? 3 : 1}
              value={block.text || ''}
              onChange={(e) => onUpdate(block.id, e.target.value)}
              className={cn(
                "w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-xs font-bold outline-none focus:border-blue-500 focus:bg-white resize-none transition-colors",
                block.type === 'h1' && "font-black text-gray-950",
                block.type === 'h2' && "font-extrabold text-gray-800",
                block.type === 'p' && "font-medium text-gray-600 leading-relaxed"
              )}
              placeholder={
                block.type === 'h1' ? "Enter Heading 1..." :
                block.type === 'h2' ? "Enter Heading 2..." :
                "Enter Paragraph text..."
              }
            />
          </div>
        ))}
        
        {blocks.length === 0 && (
          <div className="text-[10px] text-gray-400 italic py-6 border-2 border-dashed border-gray-300 rounded-xl text-center bg-gray-50">
            No content blocks configured. Add elements above.
          </div>
        )}
      </div>
    </div>
  );
};

const FormFieldsManager = ({
  fields,
  onAdd,
  onRemove,
  onUpdate
}: {
  fields: FormField[],
  onAdd: (type: 'text' | 'number' | 'email' | 'textarea' | 'checkbox') => void,
  onRemove: (id: string) => void,
  onUpdate: (id: string, updates: Partial<FormField>) => void
}) => {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <FileText size={14} className="text-blue-950" />
          <h4 className="text-[10px] font-black text-gray-900 uppercase tracking-widest">Intake Form Fields</h4>
        </div>
      </div>

      {/* Quick Add Buttons */}
      <div className="grid grid-cols-2 gap-2">
        <button 
          onClick={() => onAdd('text')}
          type="button"
          className="flex items-center justify-center gap-1 py-1.5 px-0.5 border border-gray-900 rounded-xl bg-white hover:bg-gray-50 text-[9px] font-black uppercase tracking-wider text-gray-800 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-x-[1px] active:translate-y-[1px] active:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] transition-all cursor-pointer"
        >
          <Plus size={10} strokeWidth={3} /> Short Text
        </button>
        <button 
          onClick={() => onAdd('number')}
          type="button"
          className="flex items-center justify-center gap-1 py-1.5 px-0.5 border border-gray-900 rounded-xl bg-white hover:bg-gray-50 text-[9px] font-black uppercase tracking-wider text-gray-800 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-x-[1px] active:translate-y-[1px] active:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] transition-all cursor-pointer"
        >
          <Plus size={10} strokeWidth={3} /> Number input
        </button>
        <button 
          onClick={() => onAdd('email')}
          type="button"
          className="flex items-center justify-center gap-1 py-1.5 px-0.5 border border-gray-900 rounded-xl bg-white hover:bg-gray-50 text-[9px] font-black uppercase tracking-wider text-gray-800 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-x-[1px] active:translate-y-[1px] active:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] transition-all cursor-pointer"
        >
          <Plus size={10} strokeWidth={3} /> Email input
        </button>
        <button 
          onClick={() => onAdd('textarea')}
          type="button"
          className="flex items-center justify-center gap-1 py-1.5 px-0.5 border border-gray-900 rounded-xl bg-white hover:bg-gray-50 text-[9px] font-black uppercase tracking-wider text-gray-800 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-x-[1px] active:translate-y-[1px] active:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] transition-all cursor-pointer"
        >
          <Plus size={10} strokeWidth={3} /> Long Text
        </button>
        <button 
          onClick={() => onAdd('checkbox')}
          type="button"
          className="col-span-2 flex items-center justify-center gap-1 py-1.5 px-0.5 border border-gray-900 rounded-xl bg-white hover:bg-gray-55 text-[9px] font-black uppercase tracking-wider text-gray-800 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-x-[1px] active:translate-y-[1px] active:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] transition-all cursor-pointer"
        >
          <Plus size={10} strokeWidth={3} /> + Checkbox/Decl./Agreement
        </button>
      </div>

      {/* Fields List */}
      <div className="space-y-3">
        {fields.map((field, index) => (
          <div 
            key={field.id} 
            className="p-3 bg-white border-2 border-gray-900 rounded-xl flex flex-col gap-2.5 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] transition-all group relative"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black text-gray-400">#{index + 1}</span>
                <select 
                  value={field.type}
                  onChange={(e) => onUpdate(field.id, { type: e.target.value as any })}
                  className="px-2 py-0.5 bg-gray-50 border border-gray-200 rounded text-[9px] font-black uppercase tracking-wider outline-none text-gray-700 cursor-pointer"
                >
                  <option value="text">Short Text</option>
                  <option value="number">Number</option>
                  <option value="email">Email</option>
                  <option value="textarea">Long Text</option>
                  <option value="checkbox">Checkbox</option>
                </select>
              </div>

              <div className="flex items-center gap-2">
                <label className="flex items-center gap-1 text-[9px] font-black uppercase text-gray-500 cursor-pointer">
                  <input 
                    type="checkbox"
                    checked={!!field.required}
                    onChange={(e) => onUpdate(field.id, { required: e.target.checked })}
                    className="w-2.5 h-2.5 rounded text-blue-900 border-gray-300 focus:ring-0 focus:outline-none"
                  />
                  <span>Required</span>
                </label>
                <button 
                  onClick={() => onRemove(field.id)}
                  type="button"
                  className="p-1 px-2 text-gray-400 hover:text-red-500 hover:bg-red-50 border border-transparent hover:border-red-100 rounded text-[9px] font-black uppercase transition-colors"
                >
                  Delete
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-[9px] font-black uppercase text-gray-400">Field Label</label>
                  <input 
                    type="text"
                    value={field.label || ''}
                    onChange={(e) => {
                      const newLabel = e.target.value;
                      const oldGeneratedKey = field.label ? field.label.toLowerCase().trim().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '') : '';
                      const newGeneratedKey = newLabel.toLowerCase().trim().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '');
                      const extraUpdate: Partial<FormField> = { label: newLabel };
                      if (!field.key || field.key === oldGeneratedKey) {
                        extraUpdate.key = newGeneratedKey;
                      }
                      onUpdate(field.id, extraUpdate);
                    }}
                    className="w-full px-2 py-1 bg-gray-50 border border-gray-200 rounded text-xs font-bold outline-none focus:border-blue-500 focus:bg-white transition-colors"
                    placeholder="e.g. Street Address"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-black uppercase text-gray-400">Payload Key</label>
                  <input 
                    type="text"
                    value={field.key || ''}
                    onChange={(e) => onUpdate(field.id, { key: e.target.value.trim().replace(/\s+/g, '_').replace(/[^a-zA-Z0-9_]/g, '') })}
                    className="w-full px-2 py-1 bg-gray-50 border border-gray-200 rounded text-xs font-mono font-bold text-indigo-700 outline-none focus:border-blue-500 focus:bg-white transition-colors"
                    placeholder="e.g. street_address"
                  />
                </div>
              </div>

              {field.type !== 'checkbox' && (
                <div className="space-y-1">
                  <label className="text-[9px] font-black uppercase text-gray-400">Placeholder Text</label>
                  <input 
                    type="text"
                    value={field.placeholder || ''}
                    onChange={(e) => onUpdate(field.id, { placeholder: e.target.value })}
                    className="w-full px-2 py-1 bg-gray-50 border border-gray-200 rounded text-xs font-medium outline-none focus:border-blue-500 focus:bg-white transition-colors text-gray-650"
                    placeholder="e.g. Enter your home address..."
                  />
                </div>
              )}
            </div>
          </div>
        ))}
        
        {fields.length === 0 && (
          <div className="text-[10px] text-gray-400 italic py-6 border-2 border-dashed border-gray-300 rounded-xl text-center bg-gray-50">
            No form fields configured. Add elements above.
          </div>
        )}
      </div>
    </div>
  );
};

const PayloadFieldsManager = ({
  fields,
  onAdd,
  onRemove,
  onUpdate
}: {
  fields: DataField[],
  onAdd: () => void,
  onRemove: (id: string) => void,
  onUpdate: (id: string, updates: Partial<DataField>) => void
}) => {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ArrowRightLeft size={14} className="text-emerald-600 animate-pulse" />
          <h4 className="text-[10px] font-black text-gray-900 uppercase tracking-widest">Intake API Payload Options</h4>
        </div>
        <button 
          onClick={onAdd}
          type="button"
          className="flex items-center justify-center gap-1 py-1 px-2 border-2 border-gray-900 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-[9px] font-black uppercase text-white shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-[#1px] active:translate-y-[1px] active:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] transition-all cursor-pointer"
        >
          <Plus size={10} strokeWidth={3} /> Add Key-Value
        </button>
      </div>

      <div className="space-y-3">
        {fields.map((field, index) => (
          <div 
            key={field.id} 
            className="p-3 bg-white border-2 border-gray-900 rounded-xl flex flex-col gap-2 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] transition-all group relative"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black text-gray-400">Parameter #{index + 1}</span>
              <button 
                onClick={() => onRemove(field.id)}
                type="button"
                className="p-1 px-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 border border-transparent hover:border-red-100 rounded text-[9px] font-black uppercase transition-colors"
              >
                Remove
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <label className="text-[9px] font-black uppercase text-gray-400">Key Name</label>
                <input 
                  type="text"
                  value={field.key || ''}
                  onChange={(e) => onUpdate(field.id, { key: e.target.value })}
                  className="w-full px-2 py-1 bg-gray-50 border border-gray-200 rounded text-xs font-bold font-mono outline-none focus:border-emerald-500 focus:bg-white transition-colors"
                  placeholder="e.g. resident_id"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-black uppercase text-gray-400">Mock Data / Value</label>
                <input 
                  type="text"
                  value={field.value || ''}
                  onChange={(e) => onUpdate(field.id, { value: e.target.value })}
                  className="w-full px-2 py-1 bg-gray-50 border border-gray-200 rounded text-xs font-medium font-mono outline-none focus:border-emerald-500 focus:bg-white transition-colors text-gray-650"
                  placeholder="e.g. {{form.name}} or string"
                />
              </div>
            </div>
          </div>
        ))}
        
        {fields.length === 0 && (
          <div className="text-[10px] text-gray-400 italic py-6 border-2 border-dashed border-emerald-200 rounded-xl text-center bg-emerald-50/20">
            No active transmission fields configured. All source inputs will be forwarded.
          </div>
        )}
      </div>
    </div>
  );
};

const constructRuleLabel = (field: string, op: string, val: string) => {
  if (op === 'is_error') return 'On Error Response / Failure';
  if (!field) return 'Default (Else) Branch';
  
  const opSymbols: Record<string, string> = {
    '==': '==',
    '!=': '!=',
    '>': '>',
    '<': '<',
    'contains': 'contains',
    'is_empty': 'is empty',
    'is_true': 'is true',
    'is_false': 'is false',
    'is_error': 'On Error Response / Failure'
  };
  
  const opText = opSymbols[op] || op;
  
  if (['is_empty', 'is_true', 'is_false'].includes(op)) {
    return `${field} ${opText}`;
  }
  
  return `${field} ${opText} "${val}"`;
};

const Inspector = () => {
  const { 
    nodes, 
    edges,
    selectedNodeId, 
    updateNodeData, 
    setNodes, 
    selectNode,
    globalVariables,
    addGlobalVariable,
    removeGlobalVariable,
    updateGlobalVariable,
    updateEdgeRule,
    updateEdge,
    globalEdgeType,
    setGlobalEdgeType,
    reverseEdge,
    deleteEdge,
    workflowName,
    workflowDoc,
    updateWorkflowMetadata,
    setRightCollapsed
  } = useStore();

  const [openDropdownEdgeId, setOpenDropdownEdgeId] = React.useState<string | null>(null);

  const selectedNode = nodes.find(n => n.id === selectedNodeId);

  const connectedTargetNode = React.useMemo(() => {
    if (!selectedNode || selectedNode.data.type === 'api' || selectedNode.data.type === 'decision') return null;
    const outgoingEdges = edges.filter(e => e.source === selectedNode.id);
    for (const edge of outgoingEdges) {
      const targetNode = nodes.find(n => n.id === edge.target);
      if (targetNode?.data.type === 'api' || targetNode?.data.type === 'decision') {
        return targetNode;
      }
    }
    return null;
  }, [selectedNode, edges, nodes]);

  const outgoingDecisionEdges = React.useMemo(() => {
    if (!selectedNode || selectedNode.data.type !== 'decision') return [];
    return edges.filter(e => e.source === selectedNode.id);
  }, [selectedNode, edges]);

  const targetNodesForEdges = React.useMemo(() => {
    const map: Record<string, any> = {};
    outgoingDecisionEdges.forEach(e => {
      const t = nodes.find(n => n.id === e.target);
      if (t) map[e.id] = t;
    });
    return map;
  }, [outgoingDecisionEdges, nodes]);

  const availablePayloadKeys = React.useMemo(() => {
    const keys = new Set<string>();

    if (selectedNode) {
      // Find direct upstream parents
      const incomingEdges = edges.filter(e => e.target === selectedNode.id);
      const incomingNodes = incomingEdges
        .map(e => nodes.find(n => n.id === e.source))
        .filter(Boolean);

      if (incomingNodes.length > 0) {
        incomingNodes.forEach(n => {
          if (n.data.type === 'api') {
            const fields = n.data.responseFields || [];
            fields.forEach(f => {
              if (f.key) {
                keys.add(f.key);
              }
            });
          } else if (n.data.type === 'form') {
            const formFields = n.data.formFields || [];
            formFields.forEach(f => {
              if (f.label) {
                const k = f.label.toLowerCase().trim().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '');
                keys.add(k);
              }
            });
            const customFields = n.data.customFields || [];
            customFields.forEach(f => {
              if (f.key) {
                keys.add(f.key);
              }
            });
          } else {
            // Normal components
            const customFields = n.data.customFields || [];
            customFields.forEach(f => {
              if (f.key) {
                keys.add(f.key);
              }
            });
          }
        });
      } else {
        // Fallback if no incoming connections yet: scan all nodes
        nodes.forEach(n => {
          if (n.data.type === 'form' && n.data.formFields) {
            n.data.formFields.forEach(f => {
              if (f.label) {
                const k = f.label.toLowerCase().trim().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '');
                keys.add(k);
              }
            });
          }
        });
      }
    }

    // Always include global context data
    globalVariables.forEach(v => {
      if (v.key) keys.add(v.key);
    });

    return Array.from(keys);
  }, [nodes, globalVariables, edges, selectedNode]);

  const handleDelete = () => {
    if (!selectedNodeId) return;
    setNodes(nodes.filter(n => n.id !== selectedNodeId));
    selectNode(null);
  };

  const addField = (category: 'requestFields' | 'responseFields' | 'customFields') => {
    if (!selectedNode) return;
    const currentFields = selectedNode.data[category] || [];
    const newField: DataField = {
      id: Math.random().toString(36).substr(2, 9),
      key: 'new_field',
      value: 'string',
      inRequest: category === 'customFields' ? false : true
    };
    updateNodeData(selectedNode.id, { [category]: [...currentFields, newField] });
  };

  const removeField = (category: 'requestFields' | 'responseFields' | 'customFields', id: string) => {
    if (!selectedNode) return;
    const currentFields = selectedNode.data[category] || [];
    updateNodeData(selectedNode.id, { 
      [category]: currentFields.filter(f => f.id !== id) 
    });
  };

  const updateField = (category: 'requestFields' | 'responseFields' | 'customFields', id: string, updates: Partial<DataField>) => {
    if (!selectedNode) return;
    const currentFields = selectedNode.data[category] || [];
    updateNodeData(selectedNode.id, {
      [category]: currentFields.map(f => f.id === id ? { ...f, ...updates } : f)
    });
  };

  const addContentBlock = (type: 'h1' | 'h2' | 'p') => {
    if (!selectedNode) return;
    const currentBlocks = selectedNode.data.contentBlocks || [];
    const newBlock: ContentBlock = {
      id: Math.random().toString(36).substr(2, 9),
      type,
      text: type === 'h1' ? 'New Heading' : type === 'h2' ? 'New Subheading' : 'New paragraph content...'
    };
    updateNodeData(selectedNode.id, { contentBlocks: [...currentBlocks, newBlock] });
  };

  const removeContentBlock = (id: string) => {
    if (!selectedNode) return;
    const currentBlocks = selectedNode.data.contentBlocks || [];
    updateNodeData(selectedNode.id, { 
      contentBlocks: currentBlocks.filter(b => b.id !== id) 
    });
  };

  const updateContentBlock = (id: string, text: string) => {
    if (!selectedNode) return;
    const currentBlocks = selectedNode.data.contentBlocks || [];
    updateNodeData(selectedNode.id, {
      contentBlocks: currentBlocks.map(b => b.id === id ? { ...b, text } : b)
    });
  };

  const updateContentBlockType = (id: string, type: 'h1' | 'h2' | 'p') => {
    if (!selectedNode) return;
    const currentBlocks = selectedNode.data.contentBlocks || [];
    updateNodeData(selectedNode.id, {
      contentBlocks: currentBlocks.map(b => b.id === id ? { ...b, type } : b)
    });
  };

  const addFormField = (type: 'text' | 'number' | 'email' | 'textarea' | 'checkbox') => {
    if (!selectedNode) return;
    const currentFields = selectedNode.data.formFields || [];
    const label = type === 'text' ? 'New text input' : type === 'number' ? 'New number input' : type === 'email' ? 'New email input' : type === 'textarea' ? 'New multiline input' : 'New checkbox';
    const key = label.toLowerCase().trim().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '');
    const newField: FormField = {
      id: Math.random().toString(36).substr(2, 9),
      label,
      type,
      key,
      placeholder: type !== 'checkbox' ? `Enter detail...` : undefined,
      required: false
    };
    updateNodeData(selectedNode.id, { formFields: [...currentFields, newField] });
  };

  const removeFormField = (id: string) => {
    if (!selectedNode) return;
    const currentFields = selectedNode.data.formFields || [];
    updateNodeData(selectedNode.id, { 
      formFields: currentFields.filter(f => f.id !== id) 
    });
  };

  const updateFormField = (id: string, updates: Partial<FormField>) => {
    if (!selectedNode) return;
    const currentFields = selectedNode.data.formFields || [];
    updateNodeData(selectedNode.id, {
      formFields: currentFields.map(f => f.id === id ? { ...f, ...updates } : f)
    });
  };

  const addPayloadField = () => {
    if (!selectedNode) return;
    const currentFields = selectedNode.data.payloadFields || [];
    const newField: DataField = {
      id: Math.random().toString(36).substr(2, 9),
      key: 'payload_key',
      value: 'string'
    };
    updateNodeData(selectedNode.id, { payloadFields: [...currentFields, newField] });
  };

  const removePayloadField = (id: string) => {
    if (!selectedNode) return;
    const currentFields = selectedNode.data.payloadFields || [];
    updateNodeData(selectedNode.id, { 
      payloadFields: currentFields.filter(f => f.id !== id) 
    });
  };

  const updatePayloadField = (id: string, updates: Partial<DataField>) => {
    if (!selectedNode) return;
    const currentFields = selectedNode.data.payloadFields || [];
    updateNodeData(selectedNode.id, {
      payloadFields: currentFields.map(f => f.id === id ? { ...f, ...updates } : f)
    });
  };

  const addGlobalSaveMapping = () => {
    if (!selectedNode) return;
    const current = selectedNode.data.globalSaveMappings || [];
    const newMapping = {
      id: Math.random().toString(36).substr(2, 9),
      payloadKey: '',
      globalKey: ''
    };
    updateNodeData(selectedNode.id, {
      globalSaveMappings: [...current, newMapping]
    });
  };

  const removeGlobalSaveMapping = (id: string) => {
    if (!selectedNode) return;
    const current = selectedNode.data.globalSaveMappings || [];
    updateNodeData(selectedNode.id, {
      globalSaveMappings: current.filter(m => m.id !== id)
    });
  };

  const updateGlobalSaveMapping = (id: string, updates: Partial<{ payloadKey: string; globalKey: string }>) => {
    if (!selectedNode) return;
    const current = selectedNode.data.globalSaveMappings || [];
    updateNodeData(selectedNode.id, {
      globalSaveMappings: current.map(m => m.id === id ? { ...m, ...updates } : m)
    });
  };

  const selectedEdge = React.useMemo(() => edges.find(e => e.selected), [edges]);

  if (!selectedNode && selectedEdge) {
    const sourceNode = nodes.find(n => n.id === selectedEdge.source);
    const targetNode = nodes.find(n => n.id === selectedEdge.target);

    return (
      <div className="w-full bg-white border-2 border-gray-900 rounded-2xl flex flex-col h-full shadow-2xl z-10 overflow-hidden">
        {/* Header */}
        <div className="p-5 border-b-2 border-gray-900 bg-amber-50/50 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <GitBranch size={16} className="text-amber-600 animate-pulse" />
            <div>
              <h3 className="text-sm font-black uppercase tracking-widest text-slate-900">Transition Inspector</h3>
              <p className="text-[9px] text-amber-700 font-black uppercase tracking-widest -mt-0.5">Edit Connection & Flow</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            {setRightCollapsed && (
              <button
                type="button"
                onClick={() => setRightCollapsed(true)}
                className="p-1.5 hover:bg-amber-100/50 text-gray-500 hover:text-amber-800 rounded-lg transition-colors border border-amber-200 cursor-pointer flex items-center justify-center bg-white"
                title="Collapse Panel"
              >
                <ChevronRight size={13} className="stroke-[3]" />
              </button>
            )}
            <button 
              onClick={() => deleteEdge(selectedEdge.id)}
              className="p-2 hover:bg-red-50 text-gray-400 hover:text-red-500 rounded-lg transition-colors border border-transparent hover:border-red-100 cursor-pointer"
              title="Delete Connection"
            >
              <Trash2 size={16} />
            </button>
          </div>
        </div>

        {/* Content area */}
        <div className="p-5 flex-1 overflow-y-auto space-y-6">
          {/* Connection flow diagram display */}
          <div className="p-4 bg-gray-50 border-2 border-dashed border-gray-300 rounded-2xl space-y-3 shadow-inner">
            <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest text-center">Connection Flow</div>
            <div className="flex items-center justify-center gap-3">
              <div className="p-3 bg-white border-2 border-gray-900 rounded-lg text-center max-w-[120px] shrink-0">
                <div className="text-[10px] font-black text-gray-800 truncate">{sourceNode?.data.label || 'Source'}</div>
                <div className="text-[8px] font-mono text-gray-450 uppercase">{sourceNode?.type || 'node'}</div>
              </div>
              
              <div className="flex flex-col items-center">
                <ArrowRightLeft 
                  size={16} 
                  className="text-[#0003a4] hover:scale-110 cursor-pointer transition-transform duration-150" 
                  onClick={() => reverseEdge(selectedEdge.id)} 
                  title="Click to reverse" 
                />
                <span className="text-[8px] font-black uppercase text-[#0003a4] mt-1 tracking-wider">Direction</span>
              </div>

              <div className="p-3 bg-white border-2 border-gray-900 rounded-lg text-center max-w-[120px] shrink-0">
                <div className="text-[10px] font-black text-gray-800 truncate">{targetNode?.data.label || 'Target'}</div>
                <div className="text-[8px] font-mono text-gray-450 uppercase">{targetNode?.type || 'node'}</div>
              </div>
            </div>
          </div>

          {/* Edit Label */}
          <div className="space-y-2">
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block font-sans">Connection Label</label>
            <span className="text-[8px] text-gray-500 font-bold block leading-tight mb-1">
              Add custom label text to represent this path in the workflow interface.
            </span>
            <input 
              type="text" 
              value={selectedEdge.label as string || ''}
              onChange={(e) => updateEdgeRule(selectedEdge.id, selectedEdge.data?.condition || null, e.target.value)}
              className="w-full px-3 py-2 bg-white border-2 border-gray-900 rounded-lg text-xs font-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] outline-none focus:ring-4 focus:ring-blue-100 transition-all text-gray-900"
              placeholder="e.g. Standard Route, Else, Retry"
            />
          </div>

          {/* Arrow Port / Node Sides Customization */}
          <div className="pt-4 border-t-2 border-gray-100 space-y-4">
            <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Connection Corners (Ports)</div>
            <p className="text-[9px] text-gray-500 font-bold block leading-tight">
              Reposition where the arrow attaches on the source and target items.
            </p>
            
            <div className="grid grid-cols-2 gap-3">
              {/* Source Handle */}
              <div className="space-y-1.5">
                <label className="text-[9px] font-black text-gray-600 uppercase tracking-wide block">Source Side</label>
                <div className="relative">
                  <select
                    value={(selectedEdge.sourceHandle || '').split('-')[0] || 'bottom'}
                    onChange={(e) => {
                      const newSide = e.target.value;
                      updateEdge(selectedEdge.id, { sourceHandle: `${newSide}-source` });
                    }}
                    className="w-full pl-3 pr-8 py-2 bg-white border-2 border-gray-900 rounded-lg text-xs font-bold shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] outline-none focus:ring-2 focus:ring-blue-100 cursor-pointer appearance-none"
                  >
                    <option value="top">⬆ Top Side</option>
                    <option value="bottom">⬇ Bottom Side</option>
                    <option value="left">⬅ Left Side</option>
                    <option value="right">➡ Right Side</option>
                  </select>
                  <ChevronDown size={14} className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-gray-500" />
                </div>
              </div>

              {/* Target Handle */}
              <div className="space-y-1.5">
                <label className="text-[9px] font-black text-gray-600 uppercase tracking-wide block">Target Side</label>
                <div className="relative">
                  <select
                    value={(selectedEdge.targetHandle || '').split('-')[0] || 'top'}
                    onChange={(e) => {
                      const newSide = e.target.value;
                      updateEdge(selectedEdge.id, { targetHandle: `${newSide}-target` });
                    }}
                    className="w-full pl-3 pr-8 py-2 bg-white border-2 border-gray-900 rounded-lg text-xs font-bold shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] outline-none focus:ring-2 focus:ring-blue-100 cursor-pointer appearance-none"
                  >
                    <option value="top">⬆ Top Side</option>
                    <option value="bottom">⬇ Bottom Side</option>
                    <option value="left">⬅ Left Side</option>
                    <option value="right">➡ Right Side</option>
                  </select>
                  <ChevronDown size={14} className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-gray-500" />
                </div>
              </div>
            </div>
          </div>

          {/* Connection Path Style (90* angles / curves) */}
          <div className="pt-4 border-t-2 border-gray-100 space-y-3">
            <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Arrow Path Shape</div>
            <p className="text-[9px] text-gray-500 font-bold block leading-tight">
              Choose curves, orthogonal squares, or direct diagonals.
            </p>

            <div className="grid grid-cols-2 gap-2">
              {[
                { id: 'smoothstep', label: 'Orthogonal 90°', desc: 'RoundedCorners' },
                { id: 'step', label: 'Corner 90°', desc: 'Sharp sharp bends' },
                { id: 'bezier', label: 'Curved Smooth', desc: 'Graceful bezier' },
                { id: 'straight', label: 'Direct Straight', desc: 'Pragmatic straight' },
              ].map((styleOption) => {
                const isSelected = selectedEdge.type === styleOption.id || (!selectedEdge.type && globalEdgeType === styleOption.id);
                return (
                  <button
                    key={styleOption.id}
                    type="button"
                    onClick={() => updateEdge(selectedEdge.id, { type: styleOption.id as any })}
                    className={cn(
                      "flex flex-col items-start p-2 border-2 rounded-xl text-left transition-all cursor-pointer shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] active:translate-x-0 active:translate-y-0 active:shadow-none",
                      isSelected 
                        ? 'border-blue-900 bg-blue-50/50' 
                        : 'border-gray-900 bg-white hover:bg-gray-50'
                    )}
                  >
                    <span className="text-[10px] font-black text-gray-900">{styleOption.label}</span>
                    <span className="text-[8px] text-gray-500 font-medium leading-none mt-0.5">{styleOption.desc}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Actions panel */}
          <div className="pt-4 border-t-2 border-gray-100 space-y-3">
            <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Connection Actions</div>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => reverseEdge(selectedEdge.id)}
                className="flex items-center justify-center gap-2 p-3 bg-amber-500 text-white rounded-xl border-2 border-gray-950 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:translate-x-0 active:translate-y-0 active:shadow-none transition-all font-black text-[10px] uppercase cursor-pointer"
              >
                <ArrowRightLeft size={14} /> Reverse Arrow
              </button>
              <button
                type="button"
                onClick={() => deleteEdge(selectedEdge.id)}
                className="flex items-center justify-center gap-2 p-3 bg-red-500 text-white rounded-xl border-2 border-gray-950 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:translate-x-0 active:translate-y-0 active:shadow-none transition-all font-black text-[10px] uppercase cursor-pointer"
              >
                <Trash2 size={14} className="shrink-0" /> Delete Arrow
              </button>
            </div>
          </div>

          {/* Condition Logic if Decision point */}
          {sourceNode?.data.type === 'decision' && (
            <div className="pt-4 border-t-2 border-gray-100 space-y-3">
              <div className="text-[10px] font-black text-amber-800 uppercase tracking-widest">Routing Rule</div>
              <p className="text-[10px] font-bold text-gray-500 leading-normal">
                Because this arrow starts from a Decision point, you can manage its logical routing filter in the Source (Decision) node settings or use default filters.
              </p>
            </div>
          )}

        </div>
      </div>
    );
  }

  if (!selectedNode) {
    return (
      <div className="w-full bg-white border-2 border-gray-900 rounded-2xl flex flex-col h-full shadow-2xl z-10 overflow-hidden">
        {/* Header */}
        <div className="p-5 border-b-2 border-gray-900 bg-blue-50/50 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <Globe size={16} className="text-[#0003a4] animate-pulse" />
            <div>
              <h3 className="text-sm font-black uppercase tracking-widest text-slate-900">Workflow Inspector</h3>
              <p className="text-[9px] text-[#0003a4] font-black uppercase tracking-widest -mt-0.5">Architecture & Global State</p>
            </div>
          </div>
          {setRightCollapsed && (
            <button
              type="button"
              onClick={() => setRightCollapsed(true)}
              className="p-1.5 hover:bg-blue-100/50 text-gray-500 hover:text-blue-700 rounded-lg transition-colors border border-blue-200 cursor-pointer flex items-center justify-center bg-white"
              title="Collapse Panel"
            >
              <ChevronRight size={13} className="stroke-[3]" />
            </button>
          )}
        </div>

        {/* Workflow Overview & Global state */}
        <div className="p-5 flex-1 overflow-y-auto space-y-6">
          
          {/* Section 1: Workflow Level Specifications */}
          <div className="space-y-4">
            <div className="text-[10px] font-black text-blue-900 uppercase tracking-widest">Workflow Metadata</div>
            
            <div className="space-y-1">
              <label className="text-[9px] font-black uppercase text-gray-400 block">Workflow Name</label>
              <input 
                type="text" 
                value={workflowName || ''}
                onChange={(e) => updateWorkflowMetadata?.({ name: e.target.value })}
                className="w-full px-3 py-2 bg-white border-2 border-gray-900 rounded-lg text-xs font-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] outline-none focus:ring-4 focus:ring-blue-100 transition-all text-gray-900"
                placeholder="e.g. Municipal Permit Approval Process"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[9px] font-black uppercase text-gray-400 block">Workflow Intent & Architecture Documentation</label>
              <span className="text-[8px] text-gray-500 font-bold block leading-tight mb-1">
                Describe the macro objectives of this entire service blueprint, regulatory compliance needs, or user-journey flow.
              </span>
              <textarea 
                rows={5}
                value={workflowDoc || ''}
                onChange={(e) => updateWorkflowMetadata?.({ doc: e.target.value })}
                className="w-full px-3 py-2 bg-white border-2 border-gray-900 rounded-lg text-xs font-bold shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] outline-none focus:ring-4 focus:ring-blue-100 transition-all text-gray-700 resize-none placeholder:italic"
                placeholder="Write down the overall arch objectives for this workflow here..."
              />
            </div>
          </div>

          {/* Section 1.5: Global Connections Customizer */}
          <div className="pt-5 border-t-2 border-gray-100 space-y-4">
            <div className="space-y-1">
              <h4 className="text-[10px] font-black text-[#0003a4] uppercase tracking-widest">Global Diagram Arrow Lines</h4>
              <p className="text-[11px] text-gray-600 leading-normal">
                Easily change the connection path style of the entire diagram canvas. 90-degree orthogonal paths render beautifully aligned, tidy layouts.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {[
                { id: 'smoothstep', label: 'Orthogonal 90°', desc: 'Rounded right-angles' },
                { id: 'step', label: 'Corner 90°', desc: 'Sharp sharp bends' },
                { id: 'bezier', label: 'Curved Style', desc: 'Smooth hand curves' },
                { id: 'straight', label: 'Direct Straight', desc: 'Straight diagonal lines' },
              ].map((styleOption) => {
                const isSelected = globalEdgeType === styleOption.id;
                return (
                  <button
                    key={styleOption.id}
                    type="button"
                    onClick={() => setGlobalEdgeType?.(styleOption.id as any)}
                    className={cn(
                      "flex flex-col items-start p-2.5 border-2 rounded-xl text-left transition-all cursor-pointer shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] active:translate-x-0 active:translate-y-0 active:shadow-none",
                      isSelected 
                        ? 'border-blue-900 bg-blue-50/50' 
                        : 'border-gray-900 bg-white hover:bg-gray-50'
                    )}
                  >
                    <span className="text-[10px] font-black text-gray-900">{styleOption.label}</span>
                    <span className="text-[8px] text-gray-500 font-medium leading-none mt-0.5">{styleOption.desc}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Section 2: Global State / Variables */}
          <div className="pt-5 border-t-2 border-gray-100 space-y-4">
            <div className="space-y-1">
              <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest">About Session Context</h4>
              <p className="text-[11px] text-gray-600 leading-normal">
                These variables represent state parameters (e.g. environment flags, agency keys, citizen scopes) stored at the system boundary and checked downstream.
              </p>
            </div>

            <div className="pt-2 flex items-center justify-between">
              <span className="text-[10px] font-black text-gray-900 uppercase tracking-widest">State Keys / Context</span>
              <button 
                onClick={addGlobalVariable}
                type="button"
                className="flex items-center gap-1.5 py-1 px-3 border-2 border-gray-900 rounded-lg bg-emerald-500 text-white text-[10px] font-black uppercase shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:bg-emerald-600 active:translate-x-[1px] active:translate-y-[1px] active:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] transition-all cursor-pointer"
              >
                <Plus size={12} strokeWidth={3} /> Add variable
              </button>
            </div>

            <div className="space-y-3">
              {globalVariables.map((v) => (
                <div 
                  key={v.id}
                  className="p-3 bg-gray-50 border-2 border-gray-900 rounded-xl space-y-2 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] group hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] transition-all"
                >
                  <div className="flex justify-between items-center">
                    <span className="text-[9px] font-mono text-gray-400 uppercase font-black">ID: {v.id}</span>
                    <button 
                      onClick={() => removeGlobalVariable(v.id)}
                      type="button"
                      className="text-gray-400 hover:text-red-500 p-1 hover:bg-red-50 rounded text-[9px] font-black uppercase transition-colors"
                    >
                      Delete
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <label className="text-[9px] font-black uppercase text-gray-400 block">Key</label>
                      <input 
                        type="text" 
                        value={v.key}
                        onChange={(e) => updateGlobalVariable(v.id, { key: e.target.value })}
                        className="w-full px-2 py-1 bg-white border border-gray-900 rounded text-xs font-bold font-mono outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-100 transition-colors"
                        placeholder="session_key"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[9px] font-black uppercase text-gray-400 block">Value</label>
                      <input 
                        type="text" 
                        value={v.value}
                        onChange={(e) => updateGlobalVariable(v.id, { value: e.target.value })}
                        className="w-full px-2 py-1 bg-white border border-gray-900 rounded text-xs font-bold font-mono outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-100 transition-colors"
                        placeholder="session_value"
                      />
                    </div>
                  </div>
                </div>
              ))}

              {globalVariables.length === 0 && (
                <div className="p-6 border-2 border-dashed border-gray-300 rounded-xl bg-gray-50 text-center text-gray-400 text-xs italic">
                  No global state variables defined yet.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full bg-white border-2 border-gray-900 rounded-2xl flex flex-col h-full overflow-hidden">
      <div className="p-5 border-b-2 border-gray-900 bg-gray-50 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <Settings2 size={16} className="text-blue-900" />
          <h3 className="text-sm font-black uppercase tracking-widest text-blue-900">Node Inspector</h3>
        </div>
        <div className="flex items-center gap-1.5">
          {setRightCollapsed && (
            <button
              type="button"
              onClick={() => setRightCollapsed(true)}
              className="p-1.5 hover:bg-blue-100/50 text-gray-500 hover:text-blue-700 rounded-lg transition-colors border border-gray-200 cursor-pointer flex items-center justify-center bg-white"
              title="Collapse Panel"
            >
              <ChevronRight size={13} className="stroke-[3]" />
            </button>
          )}
          <button 
            onClick={handleDelete}
            className="p-2 hover:bg-red-50 text-gray-400 hover:text-red-500 rounded-lg transition-colors border border-transparent hover:border-red-100 cursor-pointer"
            title="Delete Component"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      <div className="p-6 space-y-8 flex-1 overflow-y-auto">
        {/* Node Metadata Area */}
        <div className="p-3 bg-gray-50 border border-gray-200 rounded-lg space-y-2">
          <div className="space-y-1">
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block">Node ID</label>
            <div className="text-xs font-mono font-bold text-gray-600">{selectedNode.id}</div>
          </div>
        </div>

        {/* Basic Info */}
        <div className="space-y-4">
          <div>
            <label className="text-[10px] font-black text-blue-900 uppercase tracking-widest block mb-2">Display Label</label>
            <input 
              type="text" 
              value={selectedNode.data.label}
              onChange={(e) => updateNodeData(selectedNode.id, { label: e.target.value })}
              className="w-full px-4 py-3 bg-white border-2 border-gray-900 rounded-lg text-sm font-black focus:ring-4 focus:ring-blue-100 outline-none transition-all shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
            />
          </div>

          <div>
            <label className="text-[10px] font-black text-blue-900 uppercase tracking-widest block mb-1">Designer Intent / Documentation</label>
            <span className="text-[9px] text-gray-500 font-bold block mb-2">Write down the context, requirements, or objectives for this component.</span>
            <textarea 
              rows={4}
              value={selectedNode.data.documentation || ''}
              onChange={(e) => updateNodeData(selectedNode.id, { documentation: e.target.value })}
              className="w-full px-3 py-2 bg-white border-2 border-gray-900 rounded-lg text-xs font-bold outline-none focus:ring-4 focus:ring-blue-100 transition-all shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] resize-y placeholder:italic text-gray-800"
              placeholder="e.g. Initiates the user onboarding flow and collects the primary applicant information..."
            />
          </div>
        </div>

        {/* Global State Auto-Persistence Mappings */}
        <div className="pt-6 border-t border-gray-100 space-y-4">
          <div className="p-4 bg-indigo-50/45 border-2 border-dashed border-indigo-300 rounded-2xl space-y-3.5 shadow-[2px_2px_0px_0px_rgba(99,102,241,0.1)]">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Globe size={14} className="text-indigo-600 animate-pulse" />
                <h4 className="text-[10px] font-black text-indigo-950 uppercase tracking-widest">
                  Global State Auto-Persistence
                </h4>
              </div>
              <button 
                onClick={addGlobalSaveMapping}
                type="button"
                className="flex items-center gap-1 py-1 px-2 border-2 border-gray-900 rounded-lg bg-indigo-650 hover:bg-indigo-700 text-[9px] font-black uppercase text-white shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-x-[1px] active:translate-y-[1px] active:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] transition-all cursor-pointer whitespace-nowrap"
              >
                <Plus size={10} strokeWidth={3} /> Add Mapping
              </button>
            </div>

            <p className="text-[10px] font-bold text-gray-500 leading-normal">
              Map elements of the incoming simulation payload or form values directly to session-level global variables when this component executes.
            </p>

            <div className="space-y-3">
              {(selectedNode.data.globalSaveMappings || []).map((mapping) => (
                <div key={mapping.id} className="p-2.5 bg-white border-2 border-gray-950 rounded-xl flex items-center justify-between gap-3 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] relative">
                  
                  {/* Left input (Source Key) */}
                  <div className="flex-1 space-y-0.5 min-w-0">
                    <label className="text-[8px] font-black text-gray-450 uppercase tracking-wider block">Source Key</label>
                    <input 
                      type="text"
                      list={`payload-keys-${mapping.id}`}
                      value={mapping.payloadKey || ''}
                      onChange={(e) => updateGlobalSaveMapping(mapping.id, { payloadKey: e.target.value })}
                      className="w-full px-2 py-1 bg-gray-50 border border-gray-250 rounded text-[11px] font-mono font-bold outline-none focus:border-indigo-500"
                      placeholder="e.g. email"
                    />
                    <datalist id={`payload-keys-${mapping.id}`}>
                      {availablePayloadKeys.map(k => (
                        <option key={k} value={k} />
                      ))}
                    </datalist>
                  </div>

                  {/* Connect arrow/icon */}
                  <div className="flex items-center justify-center shrink-0 text-indigo-505 pt-3">
                    <ArrowRightLeft size={12} className="animate-pulse" />
                  </div>

                  {/* Right input (Target Global Variable Key) */}
                  <div className="flex-1 space-y-0.5 min-w-0">
                    <label className="text-[8px] font-black text-gray-450 uppercase tracking-wider block">Global Variable</label>
                    <input 
                      type="text"
                      list={`global-keys-${mapping.id}`}
                      value={mapping.globalKey || ''}
                      onChange={(e) => updateGlobalSaveMapping(mapping.id, { globalKey: e.target.value })}
                      className="w-full px-2 py-1 bg-gray-50 border border-gray-250 rounded text-[11px] font-mono font-bold outline-none focus:border-indigo-500"
                      placeholder="e.g. user_email"
                    />
                    <datalist id={`global-keys-${mapping.id}`}>
                      {globalVariables.map(v => (
                        <option key={v.key} value={v.key} />
                      ))}
                    </datalist>
                  </div>

                  {/* Delete Button */}
                  <button 
                    onClick={() => removeGlobalSaveMapping(mapping.id)}
                    type="button"
                    className="p-1 px-1.5 text-gray-400 hover:text-red-500 transition-colors pt-3"
                  >
                    <X size={12} />
                  </button>

                </div>
              ))}

              {(selectedNode.data.globalSaveMappings || []).length === 0 && (
                <div className="text-[9px] text-gray-400 italic py-4 border border-dashed border-indigo-250 rounded-lg text-center bg-indigo-50/10">
                  No auto-save rules active. Mappings defined here will push parameters directly to global state.
                </div>
              )}
            </div>

          </div>
        </div>

        {/* Connection Options */}
        {selectedNode.data.type === 'decision' && (
          <div className="pt-6 border-t border-gray-200 space-y-4">
            {/* Logic Downstream Payload Fowarding Section */}
            <div className="p-4 bg-amber-50/20 border-2 border-dashed border-amber-300 rounded-2xl space-y-3.5 mb-2 shadow-[2px_2px_0px_0px_rgba(245,158,11,0.1)]">
              <div className="flex items-center gap-2">
                <ArrowRightLeft size={14} className="text-amber-600 animate-pulse" />
                <h4 className="text-[10px] font-black text-amber-900 uppercase tracking-widest">
                  Downstream Payload Forwarding
                </h4>
              </div>

              <p className="text-[10px] font-semibold text-gray-500 leading-normal">
                By default, this logic component automatically forwards all received parameters (previous form responses and upstream API keys) downstream. You can toggle this behavior or inject custom variables directly.
              </p>

              <label className="flex items-center gap-3 p-3 bg-white border-2 border-gray-900 rounded-xl cursor-pointer hover:bg-amber-50/40 transition-all shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:-translate-x-[1px] hover:-translate-y-[1px] hover:shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] active:translate-x-0 active:translate-y-0 active:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] select-none">
                <input 
                  type="checkbox"
                  checked={selectedNode.data.sendPayload !== false}
                  onChange={(e) => updateNodeData(selectedNode.id, { sendPayload: e.target.checked })}
                  className="w-4 h-4 rounded text-amber-600 border-gray-950 focus:ring-0 focus:outline-none cursor-pointer"
                />
                <span className="text-[10px] font-black uppercase text-gray-800 tracking-wider">
                  Forward Received Payload to Downstream Components
                </span>
              </label>

              {selectedNode.data.sendPayload !== false && (
                <div className="pt-3 border-t-2 border-dashed border-amber-250 space-y-3">
                  <PayloadFieldsManager 
                    fields={selectedNode.data.payloadFields || []}
                    onAdd={addPayloadField}
                    onRemove={removePayloadField}
                    onUpdate={updatePayloadField}
                  />
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 pt-2">
              <GitBranch size={16} className="text-amber-600" />
              <h4 className="text-[11px] font-black text-gray-900 uppercase tracking-widest">
                Branching Rules (Flow Routing)
              </h4>
            </div>

            <p className="text-[11px] font-bold text-gray-500 leading-normal">
              Flowchart connections leaving this decision node will route incoming payloads. Add validation rules to direct loop backs or forward progress:
            </p>

            <div className="space-y-4">
              {outgoingDecisionEdges.map((edge) => {
                const targetNode = targetNodesForEdges[edge.id];
                const cond = edge.data?.condition || { field: '', operator: '==', value: '' };
                const hasCondition = !!cond.field;
                const isDropdownOpen = openDropdownEdgeId === edge.id;

                const operatorOptions = [
                  { value: '==', label: '== (Equals)', icon: '==' },
                  { value: '!=', label: '!= (Does Not Equal)', icon: '!=' },
                  { value: '>', label: '> (Numeric Greater Than)', icon: '>' },
                  { value: '<', label: '< (Numeric Less Than)', icon: '<' },
                  { value: 'contains', label: 'Contains (text search)', icon: 'abc' },
                  { value: 'is_empty', label: 'Is Blank / Empty', icon: '∅' },
                  { value: 'is_true', label: 'Is Checked / True', icon: '✓' },
                  { value: 'is_false', label: 'Is Unchecked / False', icon: '✗' },
                  { value: 'is_error', label: '⚠️ On Error Response Exception', icon: '⚠️' },
                ];

                return (
                  <div key={edge.id} className="p-4 bg-amber-50/50 border-2 border-gray-950 rounded-2xl space-y-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-black text-amber-900">
                        To: {targetNode?.data?.label || 'Next Node'}
                      </span>
                    </div>

                    <div className="space-y-3">
                      <label className="flex items-center gap-3 p-2 bg-white border border-gray-205 rounded-xl cursor-pointer hover:bg-gray-50/50">
                        <input 
                          type="checkbox"
                          checked={hasCondition}
                          onChange={(e) => {
                            if (e.target.checked) {
                              const defaultKey = availablePayloadKeys[0] || 'citizen_id';
                              const initialRule = { field: defaultKey, operator: '==', value: 'yes' };
                              const label = `${defaultKey} == "yes"`;
                              updateEdgeRule(edge.id, initialRule, label);
                            } else {
                              updateEdgeRule(edge.id, null, '');
                            }
                          }}
                          className="w-4 h-4 rounded text-amber-600 border-gray-950 focus:ring-0 focus:outline-none cursor-pointer"
                        />
                        <span className="text-[10px] font-black uppercase text-gray-700 tracking-wider">
                          Apply Validation Condition
                        </span>
                      </label>

                      {hasCondition && (
                        <div className="pt-2 border-t border-dashed border-gray-250 space-y-3">
                          {/* Field field */}
                          {cond.operator !== 'is_error' && (
                            <div className="space-y-1">
                              <label className="text-[9px] font-black uppercase text-gray-400">Payload Attribute</label>
                              <div className="relative">
                                <input 
                                  type="text"
                                  list={`keys-${edge.id}`}
                                  value={cond.field}
                                  onChange={(e) => {
                                    const newField = e.target.value;
                                    const label = constructRuleLabel(newField, cond.operator, cond.value);
                                    updateEdgeRule(edge.id, { ...cond, field: newField }, label);
                                  }}
                                  className="w-full px-2 py-1 bg-white border border-gray-300 rounded-lg text-xs font-bold font-mono outline-none focus:border-amber-500"
                                  placeholder="e.g. age"
                                />
                                <datalist id={`keys-${edge.id}`}>
                                  {availablePayloadKeys.map(k => (
                                    <option key={k} value={k} />
                                  ))}
                                </datalist>
                              </div>
                              <span className="text-[8px] font-bold text-gray-400">
                                Define payload key or choose form field/global key.
                              </span>
                            </div>
                          )}
                                          {/* Operator select */}
                          <div className="space-y-1 relative z-30">
                            <label className="text-[9px] font-black uppercase text-gray-400">Comparison</label>
                            <div className="relative">
                              <button
                                type="button"
                                onClick={() => setOpenDropdownEdgeId(isDropdownOpen ? null : edge.id)}
                                className="w-full flex items-center justify-between px-3 py-2 bg-white border-2 border-gray-950 rounded-xl text-xs font-bold shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[-0.5px] hover:translate-y-[-0.5px] hover:shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] active:translate-x-[1px] active:translate-y-[1px] active:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] transition-all cursor-pointer text-gray-800 outline-none"
                              >
                                <span className="flex items-center gap-2">
                                  <span className="font-bold">
                                    {operatorOptions.find(opt => opt.value === cond.operator)?.label || cond.operator}
                                  </span>
                                </span>
                                <ChevronDown size={14} className={cn("text-gray-500 transition-transform", isDropdownOpen && "rotate-180")} />
                              </button>

                              {isDropdownOpen && (
                                <>
                                  {/* Click outside to close backdrop */}
                                  <div 
                                    className="fixed inset-0 z-20" 
                                    onClick={() => setOpenDropdownEdgeId(null)}
                                  />
                                  
                                  {/* Popover Menu */}
                                  <div className="absolute left-0 right-0 mt-1.5 bg-white border-2 border-gray-950 rounded-xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] z-30 max-h-60 overflow-y-auto divide-y-2 divide-gray-100">
                                    {operatorOptions.map((opt) => (
                                      <button
                                        key={opt.value}
                                        type="button"
                                        onClick={() => {
                                          const label = constructRuleLabel(cond.field, opt.value, cond.value);
                                          updateEdgeRule(edge.id, { ...cond, operator: opt.value }, label);
                                          setOpenDropdownEdgeId(null);
                                        }}
                                        className={cn(
                                          "w-full text-left px-3 py-2 text-xs font-bold flex items-center justify-between transition-colors cursor-pointer",
                                          cond.operator === opt.value 
                                            ? "bg-amber-100 text-amber-950 font-black" 
                                            : "hover:bg-amber-50/50 text-gray-700"
                                        )}
                                      >
                                        <span className="flex items-center gap-2">
                                          <span className="w-5 text-center text-xs text-gray-500 font-mono shrink-0 select-none">
                                            {opt.icon}
                                          </span>
                                          <span className="font-mono">
                                            {opt.label}
                                          </span>
                                        </span>
                                        {cond.operator === opt.value && (
                                          <Check size={12} className="text-amber-600 shrink-0" strokeWidth={3} />
                                        )}
                                      </button>
                                    ))}
                                  </div>
                                </>
                              )}
                            </div>
                          </div>

                          {/* Comparison Value (if operator is not binary unary checks) */}
                          {!['is_empty', 'is_true', 'is_false', 'is_error'].includes(cond.operator) && (
                            <div className="space-y-1">
                              <label className="text-[9px] font-black uppercase text-gray-400">Compare To Value</label>
                              <input 
                                type="text"
                                value={cond.value}
                                onChange={(e) => {
                                  const newVal = e.target.value;
                                  const label = constructRuleLabel(cond.field, cond.operator, newVal);
                                  updateEdgeRule(edge.id, { ...cond, value: newVal }, label);
                                }}
                                className="w-full px-2 py-1 bg-white border border-gray-300 rounded-lg text-xs font-bold font-mono outline-none focus:border-amber-500"
                                placeholder="Value, number, or string"
                              />
                            </div>
                          )}

                          {/* Preview computed text */}
                          <div className="p-2 bg-white rounded border border-amber-100 flex items-center justify-between">
                            <span className="text-[8px] font-black text-amber-900 uppercase">Edge Label</span>
                            <span className="text-[10px] font-mono font-black text-amber-700 bg-amber-100/50 px-1.5 py-0.5 rounded border border-amber-250">
                              {constructRuleLabel(cond.field, cond.operator, cond.value)}
                            </span>
                          </div>
                        </div>
                      )}

                      {!hasCondition && (
                        <div className="p-2 bg-white border border-gray-200 rounded-xl flex items-center justify-between text-slate-550 text-[10px] font-bold italic">
                          <span>Acts as "Else / Fallback" path.</span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}

              {outgoingDecisionEdges.length === 0 && (
                <div className="p-6 border-2 border-dashed border-gray-300 rounded-2xl bg-gray-55 text-center text-gray-400 text-xs italic">
                  No connectors drawn from this node. Connect an arrow leading to an intake form, page, or notification to define decision branches.
                </div>
              )}
            </div>
          </div>
        )}

        {connectedTargetNode && (
          <div className="pt-6 border-t border-gray-200 space-y-4">
            <div className="flex items-center gap-2">
              {connectedTargetNode.data.type === 'decision' ? (
                <GitBranch size={14} className="text-amber-600 animate-pulse" />
              ) : (
                <Globe size={14} className="text-emerald-600 animate-pulse" />
              )}
              <h4 className="text-[10px] font-black text-[#0003a4] uppercase tracking-widest">
                {connectedTargetNode.data.type === 'decision' ? 'Connected Logic' : 'Connected API'}
              </h4>
            </div>
            
            <div className={cn(
              "p-4 border-4 border-gray-900 rounded-2xl space-y-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]",
              connectedTargetNode.data.type === 'decision' ? "bg-amber-50/50" : "bg-emerald-50/50"
            )}>
              <div>
                <div className={cn(
                  "text-[11px] font-black",
                  connectedTargetNode.data.type === 'decision' ? "text-amber-900" : "text-emerald-900"
                )}>
                  Destination: <span className="underline">{connectedTargetNode.data.label}</span>
                </div>
                <p className={cn(
                  "text-[9px] font-bold mt-1",
                  connectedTargetNode.data.type === 'decision' ? "text-amber-700" : "text-emerald-700"
                )}>
                  {connectedTargetNode.data.type === 'decision' 
                    ? "This node forwards data properties into down-stream logic rules." 
                    : "This node maps/transmits data to an active upstream API."}
                </p>
              </div>

              <label className="flex items-center gap-3 p-3 bg-white border-2 border-gray-900 rounded-xl cursor-pointer hover:bg-opacity-80 transition-all shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] active:translate-x-[0px] active:translate-y-[0px] active:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                <input 
                  type="checkbox"
                  checked={selectedNode.data.sendPayload !== false}
                  onChange={(e) => updateNodeData(selectedNode.id, { sendPayload: e.target.checked })}
                  className={cn(
                    "w-4 h-4 rounded border-gray-900 focus:ring-0 focus:outline-none cursor-pointer",
                    connectedTargetNode.data.type === 'decision' ? "text-amber-600" : "text-emerald-600"
                  )}
                />
                <span className="text-[11px] font-black uppercase text-gray-800 tracking-wider">
                  {connectedTargetNode.data.type === 'decision' ? 'Forward Payload to Logic Gate' : 'Send Payload to API'}
                </span>
              </label>

              {selectedNode.data.sendPayload !== false && (
                <div className="pt-3 border-t-2 border-dashed border-gray-900 space-y-3">
                  <PayloadFieldsManager 
                    fields={selectedNode.data.payloadFields || []}
                    onAdd={addPayloadField}
                    onRemove={removePayloadField}
                    onUpdate={updatePayloadField}
                  />
                </div>
              )}
            </div>
          </div>
        )}

        {/* Content Blocks for Screen/Page elements */}
        {selectedNode.data.type === 'page' && (
          <div className="pt-6 border-t border-gray-200">
            <ContentBlocksManager 
              blocks={selectedNode.data.contentBlocks || []}
              onAdd={addContentBlock}
              onRemove={removeContentBlock}
              onUpdate={updateContentBlock}
              onTypeChange={updateContentBlockType}
            />
          </div>
        )}

        {/* Intakes Form Fields Customization */}
        {selectedNode.data.type === 'form' && (
          <div className="pt-6 border-t border-gray-200">
            <FormFieldsManager 
              fields={selectedNode.data.formFields || []}
              onAdd={addFormField}
              onRemove={removeFormField}
              onUpdate={updateFormField}
            />
          </div>
        )}

        {/* API Specific Shapes */}
        {selectedNode.data.type === 'api' && (
          <div className="pt-6 border-t border-gray-100 space-y-8">
            <FieldList 
              category="requestFields" 
              title="Request Payload" 
              icon={Code2} 
              fields={selectedNode.data.requestFields || []}
              onAdd={addField}
              onRemove={removeField}
              onUpdate={updateField}
            />
            <FieldList 
              category="responseFields" 
              title="Response Shape" 
              icon={Share2} 
              fields={selectedNode.data.responseFields || []}
              onAdd={addField}
              onRemove={removeField}
              onUpdate={updateField}
            />
          </div>
        )}

        {/* Payment Specific Configuration */}
        {selectedNode.data.type === 'payment' && (
          <div className="pt-6 border-t border-gray-150 space-y-6">
            <div className="flex items-center gap-2">
              <CreditCard size={14} className="text-rose-600 shrink-0" />
              <h4 className="text-[11px] font-black text-gray-900 uppercase tracking-widest">Secure Payment Node</h4>
            </div>

            <div className="bg-rose-50/20 p-4 border-2 border-gray-950 rounded-2xl shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] space-y-4">
              {/* Payment Gateway Provider Selector */}
              <div>
                <label className="block text-[8px] font-black uppercase tracking-wider text-gray-400 mb-1">Gateway Provider</label>
                <select
                  value={selectedNode.data.config?.paymentGateway || 'Stripe GovPay'}
                  onChange={(e) => updateNodeData(selectedNode.id, {
                    config: { ...(selectedNode.data.config || {}), paymentGateway: e.target.value }
                  })}
                  className="w-full text-xs font-bold p-2.5 border-2 border-gray-950 rounded-xl bg-white focus:border-[#0003a4] outline-none transition-all cursor-pointer"
                >
                  <option value="Stripe GovPay">Stripe GovPay Integration</option>
                  <option value="GovPay Public Portal">GovPay Public Portal</option>
                  <option value="FedPay Automated">FedPay Automated Express</option>
                  <option value="PayPal Standard">PayPal Merchant Gateway</option>
                </select>
              </div>

              {/* Charge Amount and Currency */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[8px] font-black uppercase tracking-wider text-gray-400 mb-1">Base Amount</label>
                  <input
                    type="text"
                    value={selectedNode.data.config?.chargeAmount || '100.00'}
                    onChange={(e) => {
                      const val = e.target.value.replace(/[^0-9.]/g, '');
                      updateNodeData(selectedNode.id, {
                        config: { ...(selectedNode.data.config || {}), chargeAmount: val }
                      });
                    }}
                    className="w-full text-xs font-bold p-2.5 border-2 border-gray-950 rounded-xl bg-white focus:border-[#0003a4] outline-none transition-all"
                    placeholder="e.g. 100.00"
                  />
                </div>
                <div>
                  <label className="block text-[8px] font-black uppercase tracking-wider text-gray-400 mb-1">Currency</label>
                  <select
                    value={selectedNode.data.config?.currency || 'USD'}
                    onChange={(e) => updateNodeData(selectedNode.id, {
                      config: { ...(selectedNode.data.config || {}), currency: e.target.value }
                    })}
                    className="w-full text-xs font-bold p-2.5 border-2 border-gray-950 rounded-xl bg-white focus:border-[#0003a4] outline-none transition-all cursor-pointer"
                  >
                    <option value="USD">USD ($)</option>
                    <option value="EUR">EUR (€)</option>
                    <option value="GBP">GBP (£)</option>
                    <option value="CAD">CAD (C$)</option>
                  </select>
                </div>
              </div>

              {/* Surcharge Type and Rate */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[8px] font-black uppercase tracking-wider text-gray-400 mb-1">Surcharge Fee</label>
                  <select
                    value={selectedNode.data.config?.surchargeType || 'percent'}
                    onChange={(e) => updateNodeData(selectedNode.id, {
                      config: { ...(selectedNode.data.config || {}), surchargeType: e.target.value }
                    })}
                    className="w-full text-xs font-bold p-2.5 border-2 border-gray-950 rounded-xl bg-white focus:border-[#0003a4] outline-none transition-all cursor-pointer"
                  >
                    <option value="percent">Percentage (%)</option>
                    <option value="flat">Flat Surcharge</option>
                    <option value="none">No Surcharge</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[8px] font-black uppercase tracking-wider text-gray-400 mb-1">Surcharge Cost</label>
                  <input
                    type="text"
                    disabled={selectedNode.data.config?.surchargeType === 'none'}
                    value={selectedNode.data.config?.surchargeRate || '2.5'}
                    onChange={(e) => {
                      const val = e.target.value.replace(/[^0-9.]/g, '');
                      updateNodeData(selectedNode.id, {
                        config: { ...(selectedNode.data.config || {}), surchargeRate: val }
                      });
                    }}
                    className="w-full text-xs font-bold p-2.5 border-2 border-gray-950 rounded-xl bg-white disabled:bg-gray-100 disabled:text-gray-400 focus:border-[#0003a4] outline-none transition-all"
                    placeholder="e.g. 2.5"
                  />
                </div>
              </div>

              {/* Max Transaction Limit */}
              <div>
                <label className="block text-[8px] font-black uppercase tracking-wider text-gray-400 mb-1">Max Transaction Limit Cap</label>
                <input
                  type="text"
                  value={selectedNode.data.config?.maxTransactionLimit || '10000.00'}
                  onChange={(e) => {
                    const val = e.target.value.replace(/[^0-9.]/g, '');
                    updateNodeData(selectedNode.id, {
                      config: { ...(selectedNode.data.config || {}), maxTransactionLimit: val }
                    });
                  }}
                  className="w-full text-xs font-bold p-2.5 border-2 border-gray-950 rounded-xl bg-white focus:border-[#0003a4] outline-none transition-all"
                  placeholder="e.g. 10000.00"
                />
              </div>

              {/* Gateway SLA Timeout & Max Retries */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[8px] font-black uppercase tracking-wider text-gray-400 mb-1">Gateway SLA (ms)</label>
                  <input
                    type="number"
                    value={selectedNode.data.config?.timeoutLimit ?? 15000}
                    onChange={(e) => updateNodeData(selectedNode.id, {
                      config: { ...(selectedNode.data.config || {}), timeoutLimit: parseInt(e.target.value) || 15000 }
                    })}
                    className="w-full text-xs font-bold p-2.5 border-2 border-gray-950 rounded-xl bg-white focus:border-[#0003a4] outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="block text-[8px] font-black uppercase tracking-wider text-gray-400 mb-1">Auto Retries Limit</label>
                  <input
                    type="number"
                    value={selectedNode.data.config?.maxRetries ?? 3}
                    onChange={(e) => updateNodeData(selectedNode.id, {
                      config: { ...(selectedNode.data.config || {}), maxRetries: parseInt(e.target.value) || 0 }
                    })}
                    className="w-full text-xs font-bold p-2.5 border-2 border-gray-950 rounded-xl bg-white focus:border-[#0003a4] outline-none transition-all"
                  />
                </div>
              </div>

              {/* Idempotency Safe Lock Checkbox */}
              <label className="flex items-start gap-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={selectedNode.data.config?.idempotencyRequired !== false}
                  onChange={(e) => updateNodeData(selectedNode.id, {
                    config: { ...(selectedNode.data.config || {}), idempotencyRequired: e.target.checked }
                  })}
                  className="w-4 h-4 rounded text-rose-600 border-gray-900 focus:ring-0 mt-0.5"
                />
                <div className="flex flex-col">
                  <span className="text-[10px] font-black uppercase text-gray-800 tracking-wider">idempotency protect</span>
                  <span className="text-[8px] font-bold text-gray-405 leading-snug">
                    Verifies hash headers to prevent accidental duplicate transaction submissions.
                  </span>
                </div>
              </label>
            </div>
          </div>
        )}

        {/* Performance Metrics */}
        <div className="pt-6 border-t border-gray-100 space-y-6">
          <div className="flex items-center gap-2 mb-1">
            <Zap size={14} className="text-orange-500" />
            <h4 className="text-[11px] font-black text-gray-900 uppercase tracking-widest">Latency Simulation</h4>
          </div>
          
          <div className="space-y-3">
            <input 
              type="range" 
              min="0" 
              max="5000" 
              step="100"
              value={selectedNode.data.latency ?? 0}
              onChange={(e) => updateNodeData(selectedNode.id, { latency: parseInt(e.target.value) })}
              className="w-full h-2 bg-blue-100 rounded-lg appearance-none cursor-pointer accent-blue-900"
            />
            <div className="flex justify-between items-center px-1">
              <span className="text-[10px] font-mono text-gray-400 italic">0ms</span>
              <span className="px-2 py-0.5 bg-blue-900 text-white rounded text-[10px] font-black font-mono shadow-sm">{selectedNode.data.latency ?? 0}ms</span>
              <span className="text-[10px] font-mono text-gray-400 italic">5s</span>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <label className="text-[10px] font-black text-gray-900 uppercase tracking-widest">Failure Threshold</label>
              <span className="text-[10px] font-black text-red-600 bg-red-50 border border-red-100 px-2 py-0.5 rounded">{((selectedNode.data.failRate ?? 0) * 100).toFixed(0)}%</span>
            </div>
            <div className="flex items-center gap-4">
              <input 
                type="range" 
                min="0" 
                max="1" 
                step="0.05"
                value={selectedNode.data.failRate ?? 0}
                onChange={(e) => updateNodeData(selectedNode.id, { failRate: parseFloat(e.target.value) })}
                className="flex-1 h-2 bg-red-50 rounded-lg appearance-none cursor-pointer accent-red-600"
              />
            </div>
          </div>
        </div>

        {/* Global Context Variables Read-only reference */}
        {globalVariables && globalVariables.length > 0 && (
          <div className="pt-6 border-t border-gray-100 space-y-3 pb-4">
            <div className="flex items-center gap-2">
              <Globe size={14} className="text-[#0003a4]" />
              <h4 className="text-[10px] font-black text-gray-950 uppercase tracking-widest">Global Context Store (Active)</h4>
            </div>
            <div className="p-4 bg-blue-50/25 border-2 border-gray-900 rounded-xl space-y-2 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] text-[11px]">
              {globalVariables.map(v => (
                <div key={v.id} className="flex justify-between items-center bg-white p-1.5 px-2.5 border border-gray-200 rounded-lg">
                  <span className="text-gray-500 font-bold font-mono">🌐 {v.key}</span>
                  <span className="text-[#0003a4] font-black font-mono">{v.value}</span>
                </div>
              ))}
              <p className="text-[8px] font-black text-gray-400 uppercase tracking-wider text-center mt-1">
                💡 Click empty canvas space to edit global variables
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Inspector;
