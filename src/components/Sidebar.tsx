import React from 'react';
import { 
  Layout, 
  FileText, 
  Globe, 
  GitBranch, 
  Bell, 
  Plus,
  BookOpen,
  Sparkles,
  Trash2,
  Check,
  AlertCircle,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  Folder,
  FolderOpen,
  Tag,
  CreditCard,
  Lock
} from 'lucide-react';
import { NodeType, Pattern } from '../types';
import { cn } from '../lib/utils';

import { useStore } from '../store/useStore';
import { patterns } from '../patterns';

const blueprintNodes: { type: NodeType; label: string; icon: any; color: string }[] = [
  { type: 'page', label: 'Screen/Page', icon: Layout, color: 'text-blue-600' },
  { type: 'form', label: 'Form Input', icon: FileText, color: 'text-indigo-600' },
  { type: 'auth', label: 'Identity Auth', icon: Lock, color: 'text-[#0003a4]' },
  { type: 'payment', label: 'Secure Payment', icon: CreditCard, color: 'text-rose-600' },
  { type: 'api', label: 'API Gateway', icon: Globe, color: 'text-emerald-600' },
  { type: 'decision', label: 'Logic/Route', icon: GitBranch, color: 'text-amber-600' },
  { type: 'notification', label: 'SMS/Email', icon: Bell, color: 'text-purple-600' },
];

const getUnconnectedSubgraphs = (nodes: any[], edges: any[]) => {
  if (nodes.length === 0) return { unconnectedNodes: [], unconnectedEdges: [] };
  
  const startNode = nodes.find(n => n.id === 'start') || nodes[0];
  if (!startNode) return { unconnectedNodes: [], unconnectedEdges: [] };

  const adj = new Map<string, string[]>();
  nodes.forEach(n => adj.set(n.id, []));
  edges.forEach(e => {
    if (adj.has(e.source) && adj.has(e.target)) {
      adj.get(e.source)!.push(e.target);
      adj.get(e.target)!.push(e.source);
    }
  });

  const visited = new Set<string>();
  const queue: string[] = [startNode.id];
  visited.add(startNode.id);

  while (queue.length > 0) {
    const curr = queue.shift()!;
    const neighbors = adj.get(curr) || [];
    neighbors.forEach(neighbor => {
      if (!visited.has(neighbor)) {
        visited.add(neighbor);
        queue.push(neighbor);
      }
    });
  }

  const unconnectedNodes = nodes.filter(n => !visited.has(n.id) && n.type !== 'pattern-root');
  const unconnectedEdges = edges.filter(e => !visited.has(e.source) && !visited.has(e.target));

  return { unconnectedNodes, unconnectedEdges };
};

const Sidebar = () => {
  const { 
    nodes, 
    edges, 
    customPatterns = [], 
    addCustomPattern, 
    deleteCustomPattern, 
    applyPattern,
    customBlueprints = [],
    addCustomBlueprint,
    deleteCustomBlueprint,
    globalVariables,
    setLeftCollapsed
  } = useStore();

  const [blockName, setBlockName] = React.useState('');
  const [blockDesc, setBlockDesc] = React.useState('');
  const [saveSuccess, setSaveSuccess] = React.useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = React.useState<string | null>(null);

  // Categories system state - Custom Blocks
  const [selectedCategory, setSelectedCategory] = React.useState('General');
  const [newCategory, setNewCategory] = React.useState('');
  const [isAddingNewCategory, setIsAddingNewCategory] = React.useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = React.useState(false);

  // Categories system state - System Blueprints
  const [selectedSystemCategory, setSelectedSystemCategory] = React.useState('Citizen Portal');
  const [newSystemCategory, setNewSystemCategory] = React.useState('');
  const [isAddingNewSystemCategory, setIsAddingNewSystemCategory] = React.useState(false);
  const [isSystemDropdownOpen, setIsSystemDropdownOpen] = React.useState(false);

  const onDragStart = (event: React.DragEvent, nodeType: NodeType) => {
    event.dataTransfer.setData('application/reactflow', nodeType);
    event.dataTransfer.effectAllowed = 'move';
  };

  const { unconnectedNodes, unconnectedEdges } = React.useMemo(() => {
    return getUnconnectedSubgraphs(nodes, edges);
  }, [nodes, edges]);

  const totalCanvasComponents = React.useMemo(() => {
    return nodes.filter(n => n.type !== 'pattern-root').length;
  }, [nodes]);

  const saveTarget = React.useMemo<'custom' | 'system'>(() => {
    return totalCanvasComponents === 1 ? 'custom' : 'system';
  }, [totalCanvasComponents]);

  const isValidComponentSave = saveTarget === 'custom' && totalCanvasComponents === 1;
  const isValidBlueprintSave = saveTarget === 'system' && unconnectedNodes.length === 0;
  
  const isFormDisabled = saveTarget === 'custom' ? !isValidComponentSave : !isValidBlueprintSave;

  // Compute what actually goes into the compiling routine
  const nodesToSave = React.useMemo(() => {
    return nodes.filter(n => n.type !== 'pattern-root');
  }, [nodes]);

  const edgesToSave = React.useMemo(() => {
    const nodeIds = new Set(nodesToSave.map(n => n.id));
    return edges.filter(e => nodeIds.has(e.source) && nodeIds.has(e.target));
  }, [edges, nodesToSave]);

  // Extract all existing unique categories
  const existingCategories = React.useMemo(() => {
    const cats = new Set<string>();
    customPatterns.forEach(p => {
      if (p.category) cats.add(p.category);
    });
    cats.add('General');
    return Array.from(cats);
  }, [customPatterns]);

  // Group custom patterns by category explicitly typed as Record<string, Pattern[]>
  const groupedCustomPatterns = React.useMemo(() => {
    const groups: Record<string, Pattern[]> = {};
    customPatterns.forEach(p => {
      const cat = p.category || 'General';
      if (!groups[cat]) {
        groups[cat] = [];
      }
      groups[cat].push(p);
    });
    return groups;
  }, [customPatterns]);

  // Merge static blueprints and custom system blueprints
  const allSystemBlueprints = React.useMemo(() => {
    return [...patterns, ...customBlueprints];
  }, [customBlueprints]);

  // Extract all existing unique categories for system blueprints
  const existingSystemCategories = React.useMemo(() => {
    const cats = new Set<string>();
    allSystemBlueprints.forEach(p => {
      if (p.category) cats.add(p.category);
    });
    cats.add('Citizen Portal');
    cats.add('Security & Auth');
    return Array.from(cats);
  }, [allSystemBlueprints]);

  // Group system blueprints by category explicitly typed as Record<string, Pattern[]>
  const groupedSystemBlueprints = React.useMemo(() => {
    const groups: Record<string, Pattern[]> = {};
    allSystemBlueprints.forEach(p => {
      const cat = p.category || 'Citizen Portal';
      if (!groups[cat]) {
        groups[cat] = [];
      }
      groups[cat].push(p);
    });
    return groups;
  }, [allSystemBlueprints]);

  // Collapsed categories state tracker
  const [collapsedCategories, setCollapsedCategories] = React.useState<Record<string, boolean>>({});

  const toggleCategoryCollapse = (cat: string) => {
    setCollapsedCategories(prev => ({
      ...prev,
      [cat]: !prev[cat]
    }));
  };

  const handleSavePattern = (e: React.FormEvent) => {
    e.preventDefault();
    if (nodesToSave.length === 0) return;

    const totalCanvasComponents = nodes.filter(n => n.type !== 'pattern-root').length;
    if (saveTarget === 'custom' && totalCanvasComponents !== 1) {
      return;
    }
    if (saveTarget === 'system' && unconnectedNodes.length > 0) {
      return;
    }

    const name = blockName.trim() || `${saveTarget === 'custom' ? 'Custom Component' : 'System Blueprint'} (${new Date().toLocaleDateString()})`;
    const description = blockDesc.trim() || `Assembly of ${nodesToSave.length} customized step(s).`;

    let categoryToSave = 'General';
    if (saveTarget === 'custom') {
      categoryToSave = isAddingNewCategory 
        ? (newCategory.trim() || 'General') 
        : selectedCategory;
    } else {
      categoryToSave = isAddingNewSystemCategory 
        ? (newSystemCategory.trim() || 'Citizen Portal') 
        : selectedSystemCategory;
    }

    const newPatternId = `${saveTarget === 'custom' ? 'custom' : 'system'}-${Date.now()}`;

    const newPattern: Pattern = {
      id: newPatternId,
      name,
      description,
      category: categoryToSave,
      nodes: nodesToSave.map(n => ({
        id: n.id,
        type: n.type,
        position: { x: n.position.x, y: n.position.y },
        data: JSON.parse(JSON.stringify(n.data))
      })),
      edges: edgesToSave.map(e => ({
        id: e.id,
        source: e.source,
        target: e.target,
        label: e.label,
        data: e.data ? JSON.parse(JSON.stringify(e.data)) : undefined
      })),
      globalVariables: globalVariables ? JSON.parse(JSON.stringify(globalVariables)) : undefined
    };

    if (saveTarget === 'custom') {
      if (!addCustomPattern) return;
      addCustomPattern(newPattern);
      setBlockName('');
      setBlockDesc('');
      if (isAddingNewCategory) {
        setNewCategory('');
        setIsAddingNewCategory(false);
        setSelectedCategory(categoryToSave);
      }
    } else {
      if (!addCustomBlueprint) return;
      addCustomBlueprint(newPattern);
      setBlockName('');
      setBlockDesc('');
      if (isAddingNewSystemCategory) {
        setNewSystemCategory('');
        setIsAddingNewSystemCategory(false);
        setSelectedSystemCategory(categoryToSave);
      }
    }

    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3500);
  };

  return (
    <div className="w-full bg-white border-2 border-gray-900 rounded-2xl flex flex-col h-full shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] overflow-hidden">
      {/* Blueprint Picker */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-black uppercase tracking-widest text-[#0003a4]">Building Blocks</h2>
            {setLeftCollapsed && (
              <button
                type="button"
                onClick={() => setLeftCollapsed(true)}
                className="p-1.5 hover:bg-blue-50 text-gray-500 hover:text-blue-700 rounded-lg transition-colors border border-gray-150 hover:border-blue-200 cursor-pointer flex items-center justify-center bg-gray-50/50"
                title="Collapse Sidebar"
              >
                <ChevronLeft size={13} className="stroke-[3]" />
              </button>
            )}
          </div>
          <div className="grid grid-cols-1 gap-2">
            {blueprintNodes.map((node) => (
              <div
                key={node.type}
                draggable
                onDragStart={(e) => onDragStart(e, node.type)}
                className="group flex items-center gap-3 p-3 rounded-xl border border-gray-200 bg-white hover:border-blue-400 hover:bg-blue-50/30 transition-all cursor-grab active:cursor-grabbing"
              >
                <div className={cn("p-2 rounded-lg bg-gray-50 group-hover:bg-blue-100 transition-colors")}>
                  <node.icon size={18} className={node.color} />
                </div>
                <span className="text-xs font-bold text-gray-700 group-hover:text-gray-900 uppercase tracking-tight">{node.label}</span>
                <Plus size={14} className="ml-auto text-gray-300 opacity-0 group-hover:opacity-100" />
              </div>
            ))}
          </div>
        </div>

        {/* Dynamic Components Saver (Now works on single components too!) */}
        {nodes.filter(n => n.type !== 'pattern-root').length > 0 && (
          <div className="p-5 border-t border-gray-150 bg-amber-50/20">
            <div className="flex items-start gap-2.5 mb-3">
              <Sparkles size={16} className="text-amber-500 shrink-0 mt-0.5" />
              <div>
                <h3 className="text-xs font-black uppercase tracking-wider text-amber-900">Dynamic Library Builder</h3>
                <p className="text-[10px] font-bold text-gray-500 mt-0.5 leading-snug">
                  Convert the components on your active designer playground into a reusable building block.
                </p>
              </div>
            </div>

            <form onSubmit={handleSavePattern} className="space-y-4 bg-white p-4 border-2 border-gray-950 rounded-2xl shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
              
              {/* Validation Warning Callouts */}
              {saveTarget === 'custom' && totalCanvasComponents !== 1 && (
                <div className="p-3 bg-red-50 border-2 border-gray-950 rounded-xl text-[10px] font-bold text-red-950 space-y-1 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                  <div className="font-black uppercase flex items-center gap-1 text-red-600">
                    ⚠ Component Save Restriction
                  </div>
                  <div className="leading-normal">
                    You can only compile to the <b>Component Library</b> when there is exactly <b>one component</b> on the canvas. 
                  </div>
                  <div className="pt-1 text-[9px] text-gray-500 font-mono">
                    Currently: {totalCanvasComponents} component{totalCanvasComponents === 1 ? '' : 's'} on canvas.
                  </div>
                </div>
              )}

              {saveTarget === 'system' && unconnectedNodes.length > 0 && (
                <div className="p-3 bg-red-50 border-2 border-gray-950 rounded-xl text-[10px] font-bold text-red-950 space-y-1 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                  <div className="font-black uppercase flex items-center gap-1 text-red-600">
                    ⚠ Connected Flow Requirement
                  </div>
                  <div className="leading-normal">
                    You can only compile a <b>System Blueprint</b> if all present components are connected to each other.
                  </div>
                  <div className="pt-1 text-[9px] text-gray-500 font-mono">
                    Currently: {unconnectedNodes.length} unconnected component{unconnectedNodes.length === 1 ? '' : 's'} remaining.
                  </div>
                </div>
              )}

              {/* Display items which are being packed */}
              <div className="space-y-1">
                <span className="block text-[8px] font-black uppercase tracking-wider text-gray-400">
                  Compiling {nodesToSave.length} Step{nodesToSave.length === 1 ? '' : 's'}
                </span>
                <div className="flex flex-wrap gap-1 pb-1.5 border-b border-gray-100 max-h-24 overflow-y-auto w-full">
                  {nodesToSave.map(node => (
                    <span key={node.id} className="text-[8px] font-black uppercase bg-gray-50 border border-gray-200 px-1.5 py-0.5 rounded text-gray-600">
                      {node.data?.label || node.type}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[8px] font-black uppercase tracking-wider text-gray-400 mb-1">Block / Service Name</label>
                <input 
                  type="text" 
                  placeholder={saveTarget === 'custom' ? "e.g. Audit Dispatcher" : "e.g. Licensing Flow"} 
                  value={blockName}
                  onChange={(e) => setBlockName(e.target.value)}
                  className="w-full text-xs font-bold p-2.5 border-2 border-gray-950 rounded-xl outline-none focus:border-[#0003a4] bg-white shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] focus:shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] transition-all"
                  required
                  disabled={isFormDisabled}
                />
              </div>

              {/* Categorization support with PREMIUM NEUBRUTALIST CUSTOM DROPDOWN */}
              <div className="relative">
                <label className="block text-[8px] font-black uppercase tracking-wider text-gray-400 mb-1">Category Group</label>
                {saveTarget === 'custom' ? (
                  !isAddingNewCategory ? (
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => !isFormDisabled && setIsDropdownOpen(!isDropdownOpen)}
                        className={cn(
                          "w-full flex items-center justify-between text-xs font-bold p-2.5 border-2 border-gray-950 rounded-xl bg-white outline-none hover:bg-gray-50 focus:border-[#0003a4] shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] active:translate-y-[1px] active:translate-x-[1px] active:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] transition-all text-left",
                          isFormDisabled && "opacity-55 cursor-not-allowed"
                        )}
                        disabled={isFormDisabled}
                      >
                        <span className="truncate">{selectedCategory}</span>
                        <ChevronDown size={14} className="text-gray-900 ml-1 shrink-0" />
                      </button>
                      
                      {isDropdownOpen && (
                        <>
                          <div 
                            className="fixed inset-0 z-40" 
                            onClick={() => setIsDropdownOpen(false)} 
                          />
                          <div className="absolute left-0 right-0 mt-1.5 bg-white border-2 border-gray-950 rounded-xl shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] z-50 max-h-48 overflow-y-auto overflow-x-hidden">
                            {existingCategories.map(cat => (
                              <button
                                key={cat}
                                type="button"
                                onClick={() => {
                                  setSelectedCategory(cat);
                                  setIsDropdownOpen(false);
                                }}
                                className={cn(
                                  "w-full text-left px-3 py-2 text-xs font-bold uppercase tracking-wide hover:bg-[#0003a4] hover:text-white transition-colors cursor-pointer border-b border-gray-150 last:border-b-0",
                                  selectedCategory === cat ? "bg-amber-100 text-[#0003a4]" : "text-gray-800"
                                )}
                              >
                                {cat}
                              </button>
                            ))}
                            <button
                              type="button"
                              onClick={() => {
                                setIsAddingNewCategory(true);
                                setIsDropdownOpen(false);
                              }}
                              className="w-full text-left px-3 py-2 text-xs font-black uppercase text-amber-600 bg-amber-50/40 hover:bg-[#0003a4] hover:text-white transition-colors cursor-pointer border-t-2 border-dashed border-gray-250"
                            >
                              + Create New Category...
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      <div className="flex gap-1.5">
                        <input
                           type="text"
                           placeholder="New category label, e.g. Billing"
                           value={newCategory}
                           onChange={(e) => setNewCategory(e.target.value)}
                           className="flex-1 text-xs font-bold p-2 border-2 border-gray-950 rounded-xl outline-none focus:border-[#0003a4] bg-white shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all"
                           required
                           autoFocus
                           disabled={isFormDisabled}
                        />
                        <button
                          type="button"
                          onClick={() => setIsAddingNewCategory(false)}
                          className="px-2.5 text-xs font-black uppercase text-gray-700 bg-white border-2 border-gray-950 rounded-xl hover:bg-gray-50 active:translate-y-[1px] active:translate-x-[1px] shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all cursor-pointer border-l-0"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )
                ) : (
                  !isAddingNewSystemCategory ? (
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => !isFormDisabled && setIsSystemDropdownOpen(!isSystemDropdownOpen)}
                        className={cn(
                          "w-full flex items-center justify-between text-xs font-bold p-2.5 border-2 border-gray-950 rounded-xl bg-white outline-none hover:bg-gray-50 focus:border-[#0003a4] shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] active:translate-y-[1px] active:translate-x-[1px] active:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] transition-all text-left",
                          isFormDisabled && "opacity-55 cursor-not-allowed"
                        )}
                        disabled={isFormDisabled}
                      >
                        <span className="truncate">{selectedSystemCategory}</span>
                        <ChevronDown size={14} className="text-gray-900 ml-1 shrink-0" />
                      </button>
                      
                      {isSystemDropdownOpen && (
                        <>
                          <div 
                            className="fixed inset-0 z-40" 
                            onClick={() => setIsSystemDropdownOpen(false)} 
                          />
                          <div className="absolute left-0 right-0 mt-1.5 bg-white border-2 border-gray-950 rounded-xl shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] z-50 max-h-48 overflow-y-auto overflow-x-hidden">
                            {existingSystemCategories.map(cat => (
                              <button
                                key={cat}
                                type="button"
                                onClick={() => {
                                  setSelectedSystemCategory(cat);
                                  setIsSystemDropdownOpen(false);
                                }}
                                className={cn(
                                  "w-full text-left px-3 py-2 text-xs font-bold uppercase tracking-wide hover:bg-[#0003a4] hover:text-white transition-colors cursor-pointer border-b border-gray-150 last:border-b-0",
                                  selectedSystemCategory === cat ? "bg-purple-100 text-[#0003a4]" : "text-gray-800"
                                )}
                              >
                                {cat}
                              </button>
                            ))}
                            <button
                              type="button"
                              onClick={() => {
                                setIsAddingNewSystemCategory(true);
                                setIsSystemDropdownOpen(false);
                              }}
                              className="w-full text-left px-3 py-2 text-xs font-black uppercase text-[#0003a4] bg-purple-50/40 hover:bg-[#0003a4] hover:text-white transition-colors cursor-pointer border-t-2 border-dashed border-gray-255"
                            >
                              + Create New Category...
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      <div className="flex gap-1.5">
                        <input
                          type="text"
                          placeholder="New category, e.g. Healthcare"
                          value={newSystemCategory}
                          onChange={(e) => setNewSystemCategory(e.target.value)}
                          className="flex-1 text-xs font-bold p-2 border-2 border-gray-950 rounded-xl outline-none focus:border-[#0003a4] bg-white shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all"
                          required
                          autoFocus
                          disabled={isFormDisabled}
                        />
                        <button
                          type="button"
                          onClick={() => setIsAddingNewSystemCategory(false)}
                          className="px-2.5 text-xs font-black uppercase text-gray-700 bg-white border-2 border-gray-950 rounded-xl hover:bg-gray-50 active:translate-y-[1px] active:translate-x-[1px] shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all cursor-pointer border-l-0"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )
                )}
              </div>

              <div>
                <label className="block text-[8px] font-black uppercase tracking-wider text-gray-400 mb-1">Description / Help Text</label>
                <textarea 
                  placeholder={saveTarget === 'custom' ? "What does this custom component achieve?" : "Describe this entire workflow system blueprint..."} 
                  value={blockDesc}
                  onChange={(e) => setBlockDesc(e.target.value)}
                  rows={2}
                  className="w-full text-xs font-bold p-2.5 border-2 border-gray-950 rounded-xl outline-none focus:border-[#0003a4] bg-white shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] focus:shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] transition-all resize-none"
                  disabled={isFormDisabled}
                />
              </div>

              <button
                type="submit"
                disabled={isFormDisabled}
                className={cn(
                  "w-full h-11 border-2 border-gray-950 text-slate-950 font-black text-[10px] uppercase tracking-widest rounded-xl transition-all flex items-center justify-center gap-1.5 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] select-none",
                  isFormDisabled 
                    ? "bg-gray-200 text-gray-400 border-gray-300 shadow-none cursor-not-allowed opacity-60" 
                    : "bg-amber-500 hover:bg-amber-600 active:translate-y-0.5 active:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] active:translate-x-0.5 cursor-pointer"
                )}
              >
                <Sparkles size={12} className="stroke-[2.5]" />
                {saveTarget === 'custom' ? "Compile Custom Component" : "Compile System Blueprint"}
              </button>

              {saveSuccess && (
                <div className="text-[9px] font-black text-emerald-600 uppercase tracking-widest flex items-center justify-center gap-1.5 pt-1 animate-pulse">
                  <Check size={12} className="stroke-[3]" /> Saved to {saveTarget === 'custom' ? 'Premium Component Library!' : 'System Blueprints!'}
                </div>
              )}
            </form>
          </div>
        )}

        {/* Custom Saved Library (Categorized!) */}
        {customPatterns.length > 0 && (
          <div className="p-5 border-t border-gray-100 bg-emerald-50/10">
            <h2 className="text-sm font-black uppercase mb-4 tracking-widest text-[#0003a4] flex items-center gap-1.5">
              <Sparkles size={14} className="text-amber-500 animate-pulse" />
              Component Library ({customPatterns.length})
            </h2>
            
            <div className="space-y-4">
              {(Object.entries(groupedCustomPatterns) as [string, Pattern[]][]).map(([categoryName, patternsInGroup]) => {
                const isCollapsed = collapsedCategories[categoryName];
                return (
                  <div key={categoryName} className="border border-gray-150 rounded-xl overflow-hidden bg-white shadow-sm">
                    {/* Category Folder Header */}
                    <button
                      type="button"
                      onClick={() => toggleCategoryCollapse(categoryName)}
                      className="w-full flex items-center justify-between p-3 bg-gray-50/90 hover:bg-gray-100/95 transition-colors text-left text-[10px] font-black uppercase text-gray-700 tracking-wider cursor-pointer border-b border-gray-100"
                    >
                      <div className="flex items-center gap-1.5">
                        {isCollapsed ? <ChevronRight size={13} className="text-gray-400" /> : <ChevronDown size={13} className="text-gray-400" />}
                        {isCollapsed ? (
                          <Folder size={13} className="text-amber-500 fill-amber-100 stroke-[2]" />
                        ) : (
                          <FolderOpen size={13} className="text-amber-500 fill-amber-300 stroke-[2]" />
                        )}
                        <span>{categoryName}</span>
                        <span className="text-[9px] font-black text-gray-400 bg-gray-200/55 px-1.5 py-0.5 rounded-full lowercase">
                          ({patternsInGroup.length})
                        </span>
                      </div>
                    </button>

                    {/* Patterns inside this Category */}
                    {!isCollapsed && (
                      <div className="p-3 bg-white space-y-3">
                        {patternsInGroup.map((pattern: Pattern) => (
                          <div 
                            key={pattern.id}
                            className="group relative p-3 bg-gray-50/30 hover:bg-amber-50/10 border border-gray-250/60 rounded-xl hover:border-amber-500 hover:ring-2 hover:ring-amber-50 transition-all shadow-sm"
                          >
                            <div className="pr-6 cursor-pointer" onClick={() => applyPattern(pattern)}>
                              <div className="flex items-center gap-2 mb-1">
                                <Sparkles size={11} className="text-amber-500 shrink-0" />
                                <span className="text-xs font-black text-gray-900 group-hover:text-amber-600 transition-colors uppercase leading-tight line-clamp-1">{pattern.name}</span>
                              </div>
                              <p className="text-[10px] text-gray-500 leading-snug line-clamp-2">{pattern.description}</p>
                              <div className="mt-2 flex items-center justify-between">
                                <span className="px-1.5 py-0.5 rounded bg-amber-55 text-[8px] font-black text-amber-700 uppercase border border-amber-100 scale-95 origin-left">
                                  {pattern.nodes ? pattern.nodes.length : 0} Components
                                </span>
                                <Plus size={11} className="text-amber-500 opacity-0 group-hover:opacity-100 transform translate-x-2 group-hover:translate-x-0 transition-all stroke-[2.5]" />
                              </div>
                            </div>
                            
                            {/* Delete Button / Inline Confirmation */}
                            {confirmDeleteId === pattern.id ? (
                              <div className="absolute top-2 right-2 flex items-center gap-1.5 bg-red-50 border-2 border-gray-900 px-2 py-1 rounded-xl shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] z-10 animate-fade-in shrink-0">
                                <span className="text-[9px] font-black uppercase text-red-700 select-none">Sure?</span>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    deleteCustomPattern?.(pattern.id);
                                    setConfirmDeleteId(null);
                                  }}
                                  className="px-2 py-0.5 bg-red-600 text-white text-[8px] font-black uppercase rounded-lg hover:bg-red-700 cursor-pointer border border-gray-900 transition-colors"
                                >
                                  Yes
                                </button>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setConfirmDeleteId(null);
                                  }}
                                  className="px-2 py-0.5 bg-white text-gray-800 text-[8px] font-black uppercase rounded-lg hover:bg-gray-100 cursor-pointer border border-gray-950 transition-colors"
                                >
                                  No
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setConfirmDeleteId(pattern.id);
                                }}
                                className="absolute top-2.5 right-2.5 p-1 text-gray-450 hover:text-red-500 hover:bg-red-50 rounded transition-colors cursor-pointer"
                                title="Delete custom block"
                              >
                                <Trash2 size={11} />
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Pattern Registry Section (System Blueprints categorized) */}
        <div className="p-5 border-t border-gray-100 bg-purple-50/10">
          <h2 className="text-sm font-black uppercase mb-4 tracking-widest text-[#0003a4] flex items-center gap-1.5">
            <BookOpen size={14} className="text-purple-600 shrink-0" />
            System Blueprints ({allSystemBlueprints.length})
          </h2>
          
          <div className="space-y-4">
            {(Object.entries(groupedSystemBlueprints) as [string, Pattern[]][]).map(([categoryName, patternsInGroup]) => {
              const isCollapsed = collapsedCategories[categoryName];
              return (
                <div key={categoryName} className="border border-gray-150 rounded-xl overflow-hidden bg-white shadow-sm">
                  {/* Category Folder Header */}
                  <button
                    type="button"
                    onClick={() => toggleCategoryCollapse(categoryName)}
                    className="w-full flex items-center justify-between p-3 bg-gray-50/90 hover:bg-gray-100/95 transition-colors text-left text-[10px] font-black uppercase text-gray-700 tracking-wider cursor-pointer border-b border-gray-100"
                  >
                    <div className="flex items-center gap-1.5">
                      {isCollapsed ? <ChevronRight size={13} className="text-gray-400" /> : <ChevronDown size={13} className="text-gray-400" />}
                      {isCollapsed ? (
                        <Folder size={13} className="text-purple-500 fill-purple-100 stroke-[2]" />
                      ) : (
                        <FolderOpen size={13} className="text-purple-500 fill-purple-300 stroke-[2]" />
                      )}
                      <span>{categoryName}</span>
                      <span className="text-[9px] font-black text-gray-400 bg-gray-200/55 px-1.5 py-0.5 rounded-full lowercase">
                        ({patternsInGroup.length})
                      </span>
                    </div>
                  </button>

                  {/* Patterns inside this Category */}
                  {!isCollapsed && (
                    <div className="p-3 bg-white space-y-3">
                      {patternsInGroup.map((pattern: Pattern) => {
                        const isCustomBlueprint = customBlueprints.some(cb => cb.id === pattern.id);
                        return (
                          <div 
                            key={pattern.id}
                            className={cn(
                              "group relative p-3 border border-gray-250/60 rounded-xl transition-all shadow-sm",
                              isCustomBlueprint 
                                ? "bg-purple-50/10 hover:bg-purple-100/10 hover:border-purple-500 hover:ring-2 hover:ring-purple-50"
                                : "bg-gray-50/30 hover:bg-blue-50/10 hover:border-blue-600 hover:ring-2 hover:ring-blue-50"
                            )}
                          >
                            <div className="pr-6 cursor-pointer" onClick={() => applyPattern(pattern)}>
                              <div className="flex items-center gap-2 mb-1">
                                {isCustomBlueprint ? (
                                  <Sparkles size={11} className="text-purple-500 shrink-0" />
                                ) : (
                                  <BookOpen size={12} className="text-blue-700 shrink-0" />
                                )}
                                <span className={cn(
                                  "text-xs font-black transition-colors uppercase leading-tight line-clamp-1",
                                  isCustomBlueprint ? "text-purple-950 group-hover:text-purple-700" : "text-gray-900 group-hover:text-blue-700"
                                )}>
                                  {pattern.name}
                                </span>
                              </div>
                              <p className="text-[10px] text-gray-500 leading-snug line-clamp-2">{pattern.description}</p>
                              
                              <div className="mt-2 flex items-center justify-between">
                                <span className={cn(
                                  "px-1.5 py-0.5 rounded text-[8px] font-black uppercase border scale-95 origin-left",
                                  isCustomBlueprint 
                                    ? "bg-purple-50 text-purple-700 border-purple-100/80"
                                    : "bg-blue-50 text-blue-700 border-blue-100"
                                )}>
                                  {pattern.nodes ? pattern.nodes.length : 0} Components
                                </span>
                                {isCustomBlueprint ? (
                                  <Plus size={11} className="text-purple-500 opacity-0 group-hover:opacity-100 transform translate-x-2 group-hover:translate-x-0 transition-all stroke-[2.5]" />
                                ) : (
                                  <Plus size={11} className="text-blue-500 opacity-0 group-hover:opacity-100 transform translate-x-2 group-hover:translate-x-0 transition-all stroke-[2.5]" />
                                )}
                              </div>
                            </div>
                            
                            {/* Delete Button - ONLY for custom user-saved system blueprints */}
                            {isCustomBlueprint && (
                              confirmDeleteId === pattern.id ? (
                                <div className="absolute top-2 right-2 flex items-center gap-1.5 bg-red-50 border-2 border-gray-900 px-2 py-1 rounded-xl shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] z-10 animate-fade-in shrink-0">
                                  <span className="text-[9px] font-black uppercase text-red-700 select-none">Sure?</span>
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      deleteCustomBlueprint?.(pattern.id);
                                      setConfirmDeleteId(null);
                                    }}
                                    className="px-2 py-0.5 bg-red-600 text-white text-[8px] font-black uppercase rounded-lg hover:bg-red-700 cursor-pointer border border-gray-900 transition-colors"
                                  >
                                    Yes
                                  </button>
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setConfirmDeleteId(null);
                                    }}
                                    className="px-2 py-0.5 bg-white text-gray-800 text-[8px] font-black uppercase rounded-lg hover:bg-gray-100 cursor-pointer border border-gray-950 transition-colors"
                                  >
                                    No
                                  </button>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setConfirmDeleteId(pattern.id);
                                  }}
                                  className="absolute top-2.5 right-2.5 p-1 text-gray-450 hover:text-red-500 hover:bg-red-50 rounded transition-colors cursor-pointer"
                                  title="Delete custom blueprint"
                                >
                                  <Trash2 size={11} />
                                </button>
                              )
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

    </div>
  );
};

export default Sidebar;
