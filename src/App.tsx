/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useMemo } from 'react';
import { 
  ReactFlow, 
  Background, 
  Controls, 
  MiniMap, 
  Panel,
  ConnectionMode,
  MarkerType,
  useReactFlow
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { 
  Route, 
  Monitor, 
  Activity, 
  ChevronRight,
  ChevronLeft,
  X,
  Copy,
  Download,
  Check,
  BookOpen,
  Sparkles,
  Loader2,
  UploadCloud,
  FileText,
  Image as ImageIcon
} from 'lucide-react';

import { cn } from './lib/utils';
import { useStore } from './store/useStore';
import ServiceNode from './components/canvas/ServiceNode';
import Sidebar from './components/Sidebar';
import Inspector from './components/Inspector';
import PrototypeViewer from './components/renderer/PrototypeViewer';
import { NodeType } from './types';

const nodeTypes = {
  page: ServiceNode,
  form: ServiceNode,
  auth: ServiceNode,
  api: ServiceNode,
  decision: ServiceNode,
  database: ServiceNode,
  notification: ServiceNode,
  'pattern-root': ServiceNode,
};

const defaultEdgeOptions = {
  animated: true,
  style: {
    stroke: '#0003a4',
    strokeWidth: 3,
  },
  markerEnd: {
    type: MarkerType.ArrowClosed,
    color: '#0003a4',
    width: 16,
    height: 16,
  },
};

export default function App() {
  const { 
    nodes, 
    edges, 
    onNodesChange, 
    onEdgesChange, 
    onConnect,
    addNode,
    selectNode,
    startPreview,
    workflowName,
    workflowDoc,
    globalVariables,
    globalEdgeType,
    leftCollapsed = false,
    rightCollapsed = false,
    setLeftCollapsed,
    setRightCollapsed,
    setNodes,
    setEdges,
    updateWorkflowMetadata
  } = useStore();

  const [isImportOpen, setIsImportOpen] = React.useState(false);

  const edgeOptions = React.useMemo(() => ({
    ...defaultEdgeOptions,
    type: globalEdgeType,
  }), [globalEdgeType]);

  const isValidConnection = React.useCallback((connection: any) => {
    const sourceIsSource = connection.sourceHandle?.endsWith('-source');
    const targetIsTarget = connection.targetHandle?.endsWith('-target');
    const sourceIsTarget = connection.sourceHandle?.endsWith('-target');
    const targetIsSource = connection.targetHandle?.endsWith('-source');
    return (sourceIsSource && targetIsTarget) || (sourceIsTarget && targetIsSource);
  }, []);

  const [isExportOpen, setIsExportOpen] = React.useState(false);
  const [copied, setCopied] = React.useState(false);
  const [activeTab, setActiveTab] = React.useState<'markdown' | 'visual'>('markdown');

  // AI Workflow Builder / Diagram Converter States
  const [isAnalyzing, setIsAnalyzing] = React.useState(false);
  const [analysisError, setAnalysisError] = React.useState<string | null>(null);
  const [analysisStep, setAnalysisStep] = React.useState(0);
  const [analysisResult, setAnalysisResult] = React.useState<any | null>(null);
  const [importMethod, setImportMethod] = React.useState<'text' | 'image'>('text');
  const [inputText, setInputText] = React.useState('');
  const [selectedImage, setSelectedImage] = React.useState<string | null>(null);
  const [selectedImageMime, setSelectedImageMime] = React.useState<string | null>(null);
  const [selectedFileName, setSelectedFileName] = React.useState<string>('');

  const analysisSteps = [
    '🔍 Analyzing diagram structure and BPMN logical segments...',
    '🏗 Extracting citizen landing page layout metadata...',
    '✍ Creating data collection forms & input validation constraints...',
    '🔌 Syncing external integrations, identity checks & REST APIs...',
    '⚡ Formulating routing decision branches & fallback rules...',
    '📐 Finalizing spatial coordinates & arranging nodes on the canvas...'
  ];

  const handleImageFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setAnalysisError('Please choose a valid image file (.png, .jpg, .jpeg)');
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      setAnalysisError('Image file must be under 15MB.');
      return;
    }
    
    setSelectedFileName(file.name);
    setAnalysisError(null);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const base64Data = reader.result.split(',')[1];
        setSelectedImage(base64Data);
        setSelectedImageMime(file.type);
      }
    };
    reader.onerror = () => {
      setAnalysisError('Failed to read image file.');
    };
    reader.readAsDataURL(file);
  };

  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    setAnalysisError(null);
    setAnalysisResult(null);
    setAnalysisStep(0);

    const stepInterval = setInterval(() => {
      setAnalysisStep(prev => {
        if (prev < analysisSteps.length - 1) {
          return prev + 1;
        }
        return prev;
      });
    }, 2800);

    try {
      const response = await fetch('/api/govflow/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          description: importMethod === 'text' ? inputText : '',
          imageBase64: importMethod === 'image' ? selectedImage : '',
          imageMime: importMethod === 'image' ? selectedImageMime : '',
        }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || `Layout generation failed with status code ${response.status}`);
      }

      const generatedData = await response.json();
      setAnalysisResult(generatedData);
    } catch (err: any) {
      console.error(err);
      setAnalysisError(err.message || 'Workflow parsing failed. Please verify your GEMINI_API_KEY parameters.');
    } finally {
      clearInterval(stepInterval);
      setIsAnalyzing(false);
    }
  };

  const handleApplyImportedWorkflow = () => {
    if (!analysisResult) return;
    
    updateWorkflowMetadata({
      name: analysisResult.serviceName || 'Imported GovFlow Service',
      doc: analysisResult.summary || 'Imported via Architect Agent.'
    });

    const updatedNodes = (analysisResult.nodes || []).map((node: any) => {
      const data = {
        label: node.data.label || node.label || 'Node Component',
        type: node.type,
        latency: typeof node.data.latency === 'number' ? node.data.latency : 0,
        failRate: typeof node.data.failRate === 'number' ? node.data.failRate : 0,
        requiresAuth: typeof node.data.requiresAuth === 'boolean' ? node.data.requiresAuth : false,
        documentation: node.data.documentation || node.description || 'Simulated node segment.',
        contentBlocks: node.data.contentBlocks || [],
        formFields: node.data.formFields || [],
        requestFields: node.data.requestFields || [],
        responseFields: node.data.responseFields || [],
        customFields: node.data.customFields || []
      };

      return {
        id: node.id || `node-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        type: node.type,
        position: node.position || { x: 100, y: 100 },
        data: data
      };
    });

    const updatedEdges = (analysisResult.edges || []).map((edge: any) => ({
      id: edge.id || `e-${Date.now()}-${edge.source}-${edge.target}`,
      source: edge.source,
      target: edge.target,
      label: edge.label || '',
      animated: true,
      type: 'smoothstep',
      style: { stroke: '#0003a4', strokeWidth: 3 },
      markerEnd: { type: MarkerType.ArrowClosed, color: '#0003a4', width: 16, height: 16 },
      data: edge.data || {}
    }));

    setNodes(updatedNodes);
    setEdges(updatedEdges);
    setIsImportOpen(false);
    setAnalysisResult(null);
    setInputText('');
    setSelectedImage(null);
  };

  const centerColSpan = useMemo(() => {
    if (leftCollapsed && rightCollapsed) return 'col-span-10';
    if (leftCollapsed) return 'col-span-8';
    if (rightCollapsed) return 'col-span-8';
    return 'col-span-6';
  }, [leftCollapsed, rightCollapsed]);

  const { screenToFlowPosition } = useReactFlow();

  const markdownContent = useMemo(() => {
    let md = `# GovFlow Architecture Design & Specification Handbook\n\n`;
    md += `## 1. System Overview\n\n`;
    md += `**Workflow Title:** ${workflowName || 'Municipal Permit Approval Workflow'}\n`;
    md += `**Date Compiled:** ${new Date().toLocaleDateString()} (Active Simulation Session)\n\n`;
    md += `### Macro System Intent & Objectives\n`;
    md += `${workflowDoc || 'The goal of this digital service is to allow citizens to apply for municipal permits online. Outgoing routing filters authorize, validate, and secure the applicant lifecycle.'}\n\n`;
    
    md += `## 2. Shared Session Context (Global Variables)\n\n`;
    if (globalVariables && globalVariables.length > 0) {
      md += `These parameters represent global environment variables, agency identifiers, or citizen metadata stored at the flow boundary:\n\n`;
      md += `| Attribute Key | Default Value | Description / Scope |\n`;
      md += `|---|---|---|\n`;
      globalVariables.forEach(v => {
        md += `| \`${v.key}\` | \`${v.value}\` | System state parameter |\n`;
      });
      md += `\n`;
    } else {
      md += `*No global state variables defined for this blueprint.*\n\n`;
    }
    
    md += `## 3. Workflow Nodes & Component-Level Intents\n\n`;
    nodes.forEach((node, idx) => {
      md += `### 3.${idx + 1} Node: ${node.data.label || 'Unnamed Node'} (\`${node.type || 'unknown'}\` type)\n\n`;
      
      md += `* **Designer Intent & Context:** ${node.data.documentation || '_No specific intent documented. Use the Node Inspector to add specifications._'}\n`;
      md += `* **Simulated Delay (Latency):** \`${node.data.latency || 0} ms\`\n`;
      md += `* **Expected Fail Rate:** \`${((node.data.failRate || 0) * 100).toFixed(0)}%\`\n`;
      if (node.data.requiresAuth) {
        md += `* **Security Requirement:** ⚠ Requires active session authentication\n`;
      }
      md += `\n`;

      // Specialized properties
      if (node.type === 'page' && node.data.contentBlocks) {
        md += `#### Static Layout Elements:\n`;
        node.data.contentBlocks.forEach((block: any) => {
          md += `* **${block.type.toUpperCase()}:** "${block.text}"\n`;
        });
        md += '\n';
      }

      if (node.type === 'form' && node.data.formFields) {
        md += `#### Form Architecture & User Inputs:\n\n`;
        md += `| Input Label | Payload Key | Input Type | Required? | Placeholder |\n`;
        md += `|---|---|---|---|---|\n`;
        node.data.formFields.forEach((field: any) => {
          const fieldKey = field.key?.trim() || (field.label ? field.label.toLowerCase().trim().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '') : field.id);
          md += `| ${field.label} | \`${fieldKey}\` | \`${field.type}\` | ${field.required ? 'Yes' : 'No'} | ${field.placeholder || '-'} |\n`;
        });
        md += `\n`;
      }

      if (node.type === 'api') {
        md += `#### Service Request Payload Requirements:\n\n`;
        if (node.data.requestFields && node.data.requestFields.length > 0) {
          md += `| Parameter Key | Accepted Type | Position |\n`;
          md += `|---|---|---|\n`;
          node.data.requestFields.forEach((f: any) => {
            md += `| \`${f.key}\` | \`${f.value}\` | JSON Request Body |\n`;
          });
        } else {
          md += `*No request payload fields defined.*\n`;
        }
        md += `\n`;

        md += `#### Service Response Schema:\n\n`;
        if (node.data.responseFields && node.data.responseFields.length > 0) {
          md += `| Schema Key | Simulated Value |\n`;
          md += `|---|---|---|\n`;
          node.data.responseFields.forEach((f: any) => {
            md += `| \`${f.key}\` | \`${f.value}\` | API Response Field |\n`;
          });
        } else {
          md += `*No response body schema defined.*\n`;
        }
        md += `\n`;
      }

      md += `---\n\n`;
    });

    md += `## 4. Routing Table & Flow Connections\n\n`;
    md += `Here is the connection directory mapping logical transitions from source triggers to destination actions:\n\n`;
    md += `| Source Component | Transition / Filter Rule | Target Component |\n`;
    md += `|---|---|---|\n`;
    edges.forEach(e => {
      const sourceNode = nodes.find(n => n.id === e.source);
      const targetNode = nodes.find(n => n.id === e.target);
      const sourceLabel = sourceNode ? `${sourceNode.data.label} (${sourceNode.type})` : e.source;
      const targetLabel = targetNode ? `${targetNode.data.label} (${targetNode.type})` : e.target;
      const ruleLabel = e.label || 'Default Transition (Else)';
      md += `| ${sourceLabel} | **${ruleLabel}** | ${targetLabel} |\n`;
    });
    md += `\n\n`;
    md += `*Generated by GovFlow Architecture Engine.*`;
    return md;
  }, [nodes, edges, globalVariables, workflowName, workflowDoc]);

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(markdownContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [markdownContent]);

  const handleDownload = useCallback(() => {
    const blob = new Blob([markdownContent], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const safeName = (workflowName || 'GovFlow-Architecture').toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9_-]/g, '');
    link.setAttribute('download', `${safeName}-specs.md`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, [markdownContent, workflowName]);

  const onNodeClick = useCallback((_: any, node: any) => {
    selectNode(node.id);
  }, [selectNode]);

  const onPaneClick = useCallback(() => {
    selectNode(null);
  }, [selectNode]);

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback((event: React.DragEvent) => {
    event.preventDefault();

    const type = event.dataTransfer.getData('application/reactflow') as NodeType;
    if (!type) return;

    // Use screenToFlowPosition for accurate drop positioning relative to zoom/pan
    const position = screenToFlowPosition({
      x: event.clientX,
      y: event.clientY,
    });
    
    addNode(type, position);
  }, [addNode, screenToFlowPosition]);

  return (
    <div className="flex flex-col h-screen w-full bg-[#f3f4f6] font-sans overflow-hidden">
      {/* Header Navigation */}
      <header className="px-6 py-4 flex items-center justify-between gap-4 shrink-0 bg-white/50 backdrop-blur-md">
        {/* Logo Section */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-3 bg-white border-2 border-gray-900 px-4 py-2.5 rounded-2xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:shadow-none hover:translate-x-1 hover:translate-y-1 transition-all cursor-default">
            <div className="w-8 h-8 bg-[#0003a4] rounded-lg flex items-center justify-center text-white shadow-inner">
              <Route size={18} strokeWidth={3} />
            </div>
            <div>
              <h1 className="text-xl font-black text-[#0003a4] leading-tight uppercase tracking-[0.15em]">GovFlow</h1>
              <p className="text-[9px] text-gray-400 font-black uppercase tracking-widest -mt-0.5">Architectural Engine</p>
            </div>
          </div>
        </div>

        {/* Navigation / Bento Controls */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1 bg-white border-2 border-gray-900 p-1 rounded-2xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
            <button className="flex items-center gap-2 px-5 py-2 text-[10px] font-black uppercase tracking-widest bg-blue-50 text-blue-900 rounded-xl transition-all">
              <Monitor size={12} strokeWidth={3} />
              Design
            </button>
            <button 
              onClick={startPreview}
              className="flex items-center gap-2 px-5 py-2 text-[10px] font-black uppercase tracking-widest text-gray-400 hover:text-blue-600 transition-all hover:bg-gray-50 rounded-xl"
            >
              <Activity size={12} strokeWidth={3} />
              Simulate
            </button>
          </div>

          <button 
            onClick={() => setIsImportOpen(true)}
            className="group flex items-center gap-2 bg-amber-400 hover:bg-amber-500 text-gray-900 border-2 border-gray-950 px-5 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all hover:-translate-y-0.5 active:translate-y-0 active:shadow-none cursor-pointer"
          >
            <Sparkles size={12} strokeWidth={3} className="text-gray-900" />
            Import Diagram
          </button>

          <button 
            onClick={() => setIsExportOpen(true)}
            className="group relative flex items-center gap-3 bg-[#0003a4] hover:bg-black text-white px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] transition-all hover:-translate-y-0.5 active:translate-y-0 active:shadow-none"
          >
            Export Arch
            <ChevronRight size={14} className="group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </header>

      {/* Main Layout Grid */}
      <main className="flex-1 p-4 grid grid-cols-12 grid-rows-6 gap-4 overflow-hidden relative">
        {/* Pattern Registry (Left) */}
        {leftCollapsed ? (
          <div 
            onClick={() => setLeftCollapsed(false)}
            className="col-span-1 row-span-6 border-2 border-dashed border-gray-300 hover:border-blue-500 hover:bg-blue-50/10 bg-gray-50/50 rounded-2xl flex flex-col items-center justify-center cursor-pointer transition-all duration-200 group gap-4 py-8"
            title="Expand Building Blocks Sidebar"
          >
            <div className="p-2 bg-white border-2 border-gray-900 rounded-xl shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] text-[#0003a4] group-hover:scale-105 transition-transform flex items-center justify-center">
              <ChevronRight size={13} strokeWidth={3} />
            </div>
            <span className="[writing-mode:vertical-lr] rotate-180 text-[10px] font-black uppercase tracking-widest text-gray-400 group-hover:text-blue-700 transition-colors select-none">
              Building Blocks
            </span>
          </div>
        ) : (
          <div className="col-span-3 row-span-6 rounded-2xl flex flex-col overflow-hidden transition-all duration-300">
            <Sidebar />
          </div>
        )}

        {/* Simulation Canvas (Center) */}
        <div className={cn(
          "row-span-6 bg-white border-2 border-gray-900 rounded-2xl relative shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:20px_20px] overflow-hidden transition-all duration-300",
          centerColSpan
        )}>
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            isValidConnection={isValidConnection}
            onNodeClick={onNodeClick}
            onPaneClick={onPaneClick}
            onEdgeClick={useCallback(() => selectNode(null), [selectNode])}
            onDragOver={onDragOver}
            onDrop={onDrop}
            nodeTypes={nodeTypes}
            connectionMode={ConnectionMode.Loose}
            defaultEdgeOptions={edgeOptions}
            fitView
            className="bg-transparent"
          >
            <Controls className="bg-white border-2 border-gray-900 shadow-sm" />
          </ReactFlow>
        </div>

        {/* Node Inspector (Right) */}
        {rightCollapsed ? (
          <div 
            onClick={() => setRightCollapsed(false)}
            className="col-span-1 row-span-6 border-2 border-dashed border-gray-300 hover:border-indigo-500 hover:bg-indigo-50/10 bg-gray-50/50 rounded-2xl flex flex-col items-center justify-center cursor-pointer transition-all duration-200 group gap-4 py-8"
            title="Expand Node Inspector Sidebar"
          >
            <div className="p-2 bg-white border-2 border-gray-900 rounded-xl shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] text-[#0003a4] group-hover:scale-105 transition-transform flex items-center justify-center">
              <ChevronLeft size={13} strokeWidth={3} />
            </div>
            <span className="[writing-mode:vertical-lr] text-[10px] font-black uppercase tracking-widest text-gray-400 group-hover:text-indigo-700 transition-colors select-none">
              Node Inspector
            </span>
          </div>
        ) : (
          <div className="col-span-3 row-span-6 rounded-2xl flex flex-col overflow-hidden shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all duration-300">
            <Inspector />
          </div>
        )}
      </main>

      {/* Full-Screen Prototype UI */}
      <PrototypeViewer />

      {/* Export Architecture Modal Overlay */}
      {isExportOpen && (
        <div className="fixed inset-0 bg-gray-900/50 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white border-4 border-gray-950 rounded-3xl shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] w-full max-w-4xl max-h-[85vh] flex flex-col overflow-hidden animate-scale-up">
            
            {/* Modal Header */}
            <div className="p-6 border-b-4 border-gray-900 bg-blue-50/70 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <div className="p-2 border-2 border-gray-950 bg-white shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] rounded-xl text-[#0003a4]">
                  <BookOpen strokeWidth={3} size={20} />
                </div>
                <div>
                  <h3 className="text-sm font-black uppercase tracking-widest text-gray-900">Architecture Specification Handbook</h3>
                  <p className="text-[10px] text-[#0003a4] font-black uppercase tracking-wider">{workflowName || 'Design Specification'}</p>
                </div>
              </div>
              <button 
                onClick={() => setIsExportOpen(false)}
                className="p-2 border-2 border-gray-950 rounded-xl bg-white hover:bg-red-50 text-gray-700 hover:text-red-500 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-y-0.5 active:shadow-none transition-all cursor-pointer"
              >
                <X size={16} strokeWidth={3} />
              </button>
            </div>

            {/* Modal Tabs */}
            <div className="bg-gray-50 border-b-2 border-gray-900 px-6 py-2 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setActiveTab('markdown')}
                  className={`px-4 py-2 text-[10px] font-black uppercase tracking-wider border-2 border-gray-950 rounded-xl transition-all cursor-pointer ${
                    activeTab === 'markdown' 
                      ? 'bg-[#0003a4] text-white shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]' 
                      : 'bg-white text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  Markdown File
                </button>
                <button
                  onClick={() => setActiveTab('visual')}
                  className={`px-4 py-2 text-[10px] font-black uppercase tracking-wider border-2 border-gray-950 rounded-xl transition-all cursor-pointer ${
                    activeTab === 'visual' 
                      ? 'bg-[#0003a4] text-white shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]' 
                      : 'bg-white text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  Visual Architecture Outline
                </button>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2">
                <button
                  onClick={handleCopy}
                  className="flex items-center gap-1.5 px-3 py-1.5 border-2 border-gray-950 rounded-xl bg-amber-400 text-gray-950 text-[10px] font-black uppercase shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:bg-amber-500 active:translate-x-[1px] active:translate-y-[1px] active:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] transition-all cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check size={12} strokeWidth={3} /> Copied!
                    </>
                  ) : (
                    <>
                      <Copy size={12} strokeWidth={3} /> Copy Specs
                    </>
                  )}
                </button>
                <button
                  onClick={handleDownload}
                  className="flex items-center gap-1.5 px-3 py-1.5 border-2 border-gray-950 rounded-xl bg-emerald-500 text-white text-[10px] font-black uppercase shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:bg-emerald-600 active:translate-x-[1px] active:translate-y-[1px] active:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] transition-all cursor-pointer"
                >
                  <Download size={12} strokeWidth={3} /> Download .md
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-6 bg-slate-900 text-slate-100 font-mono text-xs leading-relaxed selection:bg-amber-500 selection:text-slate-950">
              {activeTab === 'markdown' ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-[10px] text-gray-400 border-b border-slate-800 pb-2">
                    <span>GOVERNMENT SERVICE SPECIFICATION SPEC_INDEX_01</span>
                    <span className="flex items-center gap-1"><Sparkles size={11} className="text-amber-500" /> READY TO COMPILE</span>
                  </div>
                  <pre className="whitespace-pre-wrap font-mono break-all text-slate-300">
                    {markdownContent}
                  </pre>
                </div>
              ) : (
                <div className="space-y-6 font-sans text-gray-900 bg-white p-6 rounded-2xl border-2 border-gray-900 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] text-[13px] leading-relaxed">
                  
                  {/* Macro Header */}
                  <div className="p-4 bg-blue-50 border-2 border-gray-900 rounded-xl space-y-2">
                    <div className="text-xs font-black uppercase text-blue-900 tracking-wider">Workflow Intent Summary</div>
                    <h2 className="text-base font-black uppercase text-gray-900 tracking-wide">{workflowName}</h2>
                    <p className="text-xs text-gray-700 leading-normal">{workflowDoc}</p>
                  </div>

                  {/* Components Overview */}
                  <div className="space-y-4">
                    <div className="text-xs font-black uppercase tracking-wider text-gray-400 border-b pb-1">Designer Mappings ({nodes.length} Components)</div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {nodes.map((node) => {
                        const incoming = edges.filter(e => e.target === node.id);
                        const outgoing = edges.filter(e => e.source === node.id);
                        return (
                          <div key={node.id} className="p-4 border-2 border-gray-900 rounded-xl space-y-2 bg-gray-50 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] relative overflow-hidden flex flex-col justify-between">
                            <div>
                              <div className="flex justify-between items-start gap-2">
                                <span className="text-[10px] font-black uppercase px-2 py-0.5 bg-gray-900 text-white rounded">
                                  {node.type}
                                </span>
                                <span className="text-[9px] font-mono text-gray-400">ID: {node.id}</span>
                              </div>
                              <h4 className="text-sm font-black text-gray-900 uppercase mt-1.5">{node.data.label}</h4>
                              <p className="text-xs text-slate-600 mt-1 italic pr-1 bg-white border border-gray-200 rounded-lg p-2 leading-normal">
                                "{node.data.documentation || 'No intent written yet for this Component.'}"
                              </p>
                            </div>

                            <div className="pt-2 border-t border-gray-200 mt-2 flex flex-col gap-1 text-[10px] font-bold text-gray-500">
                              <div>Latency: <span className="font-mono text-gray-700 bg-gray-100 px-1.5 py-0.5 rounded">{node.data.latency}ms</span></div>
                              <div>Fail Rate: <span className="font-mono text-gray-700 bg-gray-100 px-1.5 py-0.5 rounded">{((node.data.failRate || 0) * 100).toFixed(0)}%</span></div>
                              {node.data.requiresAuth && <div>Auth Required: <span className="text-red-600 font-black">Yes</span></div>}
                              <div className="mt-1 text-[9px] uppercase tracking-wider text-gray-400 flex flex-wrap gap-2">
                                <span>Inbound: {incoming.length} Connection{incoming.length === 1 ? '' : 's'}</span>
                                <span className="text-gray-300">|</span>
                                <span>Outbound: {outgoing.length} Connection{outgoing.length === 1 ? '' : 's'}</span>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Flow Summary */}
                  <div className="space-y-3 pt-2">
                    <div className="text-xs font-black uppercase tracking-wider text-gray-400 border-b pb-1">Logical Transition Directives ({edges.length} Connections)</div>
                    <div className="space-y-1.5 font-mono text-[11px] bg-gray-950 text-emerald-400 p-4 rounded-xl max-h-[160px] overflow-y-auto">
                      {edges.map((e, index) => {
                        const s = nodes.find(n => n.id === e.source)?.data.label || e.source;
                        const t = nodes.find(n => n.id === e.target)?.data.label || e.target;
                        const rule = e.label || 'Default Transition (Else)';
                        return (
                          <div key={e.id} className="flex flex-wrap items-center gap-1 pb-1">
                            <span className="text-amber-400">Step {index + 1}:</span>
                            <span className="text-slate-200 font-bold">[{s}]</span>
                            <span className="text-red-400">-- ({rule}) --&gt;</span>
                            <span className="text-emerald-300 font-bold">[{t}]</span>
                          </div>
                        );
                      })}
                      {edges.length === 0 && <span className="italic text-gray-500">No logical connectors mapped on the design canvas yet.</span>}
                    </div>
                  </div>

                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t-4 border-gray-900 bg-gray-50 flex items-center justify-end gap-3 shrink-0">
              <button 
                onClick={() => setIsExportOpen(false)}
                type="button"
                className="px-6 py-2.5 border-2 border-gray-950 bg-white text-gray-800 text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-gray-100 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] active:translate-x-[1px] active:translate-y-[1px] active:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all cursor-pointer"
              >
                Close Specs
              </button>
            </div>

          </div>
        </div>
      )}

      {/* AI Workflow Import / Document Parsing Modal */}
      {isImportOpen && (
        <div className="fixed inset-0 bg-gray-900/50 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white border-4 border-gray-950 rounded-3xl shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] w-full max-w-4xl max-h-[85vh] flex flex-col overflow-hidden animate-scale-up">
            
            {/* Modal Header */}
            <div className="p-6 border-b-4 border-gray-900 bg-amber-50 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <div className="p-2 border-2 border-gray-950 bg-amber-400 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] rounded-xl text-neutral-900">
                  <Sparkles strokeWidth={3} className="animate-spin-slow" size={20} />
                </div>
                <div>
                  <h3 className="text-sm font-black uppercase tracking-widest text-gray-900">GovFlow AI Architect</h3>
                  <p className="text-[10px] text-[#0003a4] font-black uppercase tracking-wider">Convert Service Blueprints, BPMN, Whiteboards or Processes</p>
                </div>
              </div>
              <button 
                onClick={() => {
                  setIsImportOpen(false);
                  setAnalysisResult(null);
                  setAnalysisError(null);
                }}
                className="p-2 border-2 border-gray-950 rounded-xl bg-white hover:bg-red-50 text-gray-700 hover:text-red-500 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-y-0.5 active:shadow-none transition-all cursor-pointer"
              >
                <X size={16} strokeWidth={3} />
              </button>
            </div>

            {/* Modal Body & Flow Routing */}
            {isAnalyzing ? (
              /* Loading and interactive scanning visualizer */
              <div className="flex-1 flex flex-col items-center justify-center p-12 bg-slate-50 relative selection:bg-amber-300">
                <div className="relative mb-6">
                  <div className="absolute inset-0 bg-amber-300/30 blur-2xl rounded-full scale-110 animate-pulse"></div>
                  <div className="w-20 h-20 bg-white border-4 border-gray-950 rounded-2xl flex items-center justify-center shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] text-[#0003a4]">
                    <Loader2 size={36} strokeWidth={3} className="animate-spin text-[#0003a4]" />
                  </div>
                </div>

                <div className="max-w-lg text-center space-y-4">
                  <h4 className="text-xs font-black uppercase tracking-widest text-gray-400">Compiling Service Blueprint</h4>
                  <div className="p-4 border-2 border-gray-950 bg-white rounded-2xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] min-h-[72px] flex items-center justify-center">
                    <p className="text-sm font-bold text-gray-900 leading-normal animate-pulse text-center">
                      {analysisSteps[analysisStep]}
                    </p>
                  </div>
                  
                  {/* Fake progressing micro bar */}
                  <div className="w-full h-4 bg-gray-200 border-2 border-gray-950 rounded-full overflow-hidden p-0.5 shadow-inner">
                    <div 
                      className="h-full bg-indigo-600 rounded-full transition-all duration-1000 ease-out"
                      style={{ width: `${Math.min(((analysisStep + 1) / analysisSteps.length) * 100, 100)}%` }}
                    />
                  </div>
                  <span className="text-[9px] text-gray-400 font-bold uppercase tracking-widest block">
                    Step {analysisStep + 1} of {analysisSteps.length}
                  </span>
                </div>
              </div>
            ) : analysisResult ? (
              /* Preview Spec & Reviewer before Applying to Canvas */
              <div className="flex-1 overflow-y-auto p-6 bg-slate-50 space-y-6">
                <div className="p-5 bg-emerald-50 border-4 border-emerald-600 rounded-2xl shadow-[4px_4px_0px_0px_rgba(5,150,105,1)]">
                  <div className="flex items-center gap-2 text-emerald-800 mb-2">
                    <Check size={18} strokeWidth={3} />
                    <span className="text-xs font-black uppercase tracking-widest">Blueprint Extracting Perfect!</span>
                  </div>
                  <h4 className="text-xl font-black text-gray-900 uppercase">
                    {analysisResult.serviceName || 'Parsed Service'}
                  </h4>
                  <p className="text-xs text-gray-600 mt-1 uppercase font-bold tracking-wider leading-relaxed">
                    {analysisResult.summary}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-6">
                  {/* Left Specs: Inferred Assumptions */}
                  <div className="border-2 border-gray-900 bg-white rounded-2xl p-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex flex-col">
                    <div className="text-xs font-black uppercase tracking-wider text-gray-400 border-b pb-2 mb-3">
                      💡 Inferred Architect Assumptions ({analysisResult.assumptions?.length || 0})
                    </div>
                    <ul className="space-y-2 flex-1 max-h-[220px] overflow-y-auto pr-2">
                      {analysisResult.assumptions?.map((item: string, idx: number) => (
                        <li key={idx} className="text-xs text-gray-700 bg-slate-50 p-2.5 rounded-xl border border-gray-200 leading-normal font-medium flex items-start gap-2">
                          <span className="text-indigo-600 font-extrabold mt-0.5">•</span>
                          <span>{item}</span>
                        </li>
                      ))}
                      {(!analysisResult.assumptions || analysisResult.assumptions.length === 0) && (
                        <li className="text-xs text-gray-400 italic">No assumptions inferred during parsing.</li>
                      )}
                    </ul>
                  </div>

                  {/* Right Specs: Missing Infrastructure Dependencies */}
                  <div className="border-2 border-gray-900 bg-white rounded-2xl p-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex flex-col">
                    <div className="text-xs font-black uppercase tracking-wider text-gray-400 border-b pb-2 mb-3">
                      ⚠ Identified Infrastructure Gaps ({analysisResult.missingDependencies?.length || 0})
                    </div>
                    <ul className="space-y-2 flex-1 max-h-[220px] overflow-y-auto pr-2">
                      {analysisResult.missingDependencies?.map((item: string, idx: number) => (
                        <li key={idx} className="text-xs text-amber-900 bg-amber-50 p-2.5 rounded-xl border-2 border-dashed border-amber-300 leading-normal font-bold flex items-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-600 shrink-0"></span>
                          <span>{item}</span>
                        </li>
                      ))}
                      {(!analysisResult.missingDependencies || analysisResult.missingDependencies.length === 0) && (
                        <li className="text-xs text-emerald-600 bg-emerald-500/10 p-2 rounded-xl text-center font-bold">
                          🎉 Complete! All essential platform blocks parsed.
                        </li>
                      )}
                    </ul>
                  </div>
                </div>

                {/* Micro statistics */}
                <div className="p-4 border-2 border-gray-900 bg-white rounded-2xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex items-center justify-around">
                  <div className="text-center">
                    <span className="text-[10px] uppercase font-black tracking-widest text-gray-400">Citizen Steps</span>
                    <h5 className="text-2xl font-black text-[#0003a4]">{analysisResult.nodes?.filter((n: any) => n.type === 'page' || n.type === 'form').length || 0} Nodes</h5>
                  </div>
                  <div className="w-px h-8 bg-gray-200" />
                  <div className="text-center">
                    <span className="text-[10px] uppercase font-black tracking-widest text-gray-400">APIs & Database Keys</span>
                    <h5 className="text-2xl font-black text-indigo-600">{analysisResult.nodes?.filter((n: any) => n.type === 'api' || n.type === 'database').length || 0} Integrations</h5>
                  </div>
                  <div className="w-px h-8 bg-gray-200" />
                  <div className="text-center">
                    <span className="text-[10px] uppercase font-black tracking-widest text-gray-400">Automation Deciders</span>
                    <h5 className="text-2xl font-black text-amber-500">{analysisResult.nodes?.filter((n: any) => n.type === 'decision').length || 0} Branches</h5>
                  </div>
                </div>
              </div>
            ) : (
              /* Entry Form / Drag and Drop selectors */
              <div className="flex-1 flex flex-col overflow-hidden bg-slate-50">
                
                {/* Method selector tabs */}
                <div className="bg-white border-b-2 border-gray-900 px-6 py-2 flex items-center justify-start shrink-0">
                  <div className="flex gap-2">
                    <button
                      onClick={() => setImportMethod('text')}
                      className={`flex items-center gap-1.5 px-4 py-2 text-[10px] font-black uppercase tracking-wider border-2 border-gray-950 rounded-xl transition-all cursor-pointer ${
                        importMethod === 'text' 
                          ? 'bg-[#0003a4] text-white shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]' 
                          : 'bg-white text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      <FileText size={12} strokeWidth={3} />
                      Describe Flow Specification
                    </button>
                    <button
                      onClick={() => setImportMethod('image')}
                      className={`flex items-center gap-1.5 px-4 py-2 text-[10px] font-black uppercase tracking-wider border-2 border-gray-950 rounded-xl transition-all cursor-pointer ${
                        importMethod === 'image' 
                          ? 'bg-[#0003a4] text-white shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]' 
                          : 'bg-white text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      <ImageIcon size={12} strokeWidth={3} />
                      Upload Whiteboard JPEG/PNG
                    </button>
                  </div>
                </div>

                {/* Subcontent depending on selecting tabs */}
                <div className="flex-1 p-6 overflow-y-auto space-y-6">
                  {analysisError && (
                    <div className="p-4 bg-red-50 border-2 border-red-600 rounded-2xl text-red-700 text-xs font-bold leading-normal">
                      ⚠ {analysisError}
                    </div>
                  )}

                  {importMethod === 'text' ? (
                    <div className="space-y-4">
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[10px] font-black uppercase tracking-widest text-[#0003a4]">GovFlow Process Description Specifications</label>
                        <textarea
                          placeholder="Type or copy-paste raw specification rules here... e.g. 'We need a service form where resident specifies postcode. Check code via verification api. If valid, trigger payment and save home address details to Database...'"
                          rows={6}
                          value={inputText}
                          onChange={(e) => setInputText(e.target.value)}
                          className="w-full p-4 border-2 border-gray-950 bg-white rounded-2xl text-xs font-medium font-mono shadow-inner focus:outline-none focus:border-indigo-600 leading-normal"
                        />
                      </div>

                      {/* Prefilled Templates */}
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Quick Test Templates</label>
                        <div className="grid grid-cols-2 gap-3">
                          <button
                            type="button"
                            onClick={() => setInputText(`Citizen enters vehicle plate and primary email.
Call license-lookup-api. If vehicle is active electric vehicle, direct citizen to enter local postcode.
Postcode form submits, then call address-permit-database to secure resident record.
Notify citizen via lock-sms scheduler and notify department by lock lockout email.
Else reject EV parking permit citing ineligible car criteria page.`)}
                            className="text-left p-3 bg-white border-2 border-gray-950 rounded-xl hover:bg-amber-50 cursor-pointer shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:shadow-none hover:translate-x-0.5 hover:translate-y-0.5 transition-all"
                          >
                            <h5 className="text-[10px] font-black uppercase text-[#0003a4]">🚙 EV Parking permit lookup</h5>
                            <p className="text-[9px] text-gray-500 font-bold uppercase mt-1 leading-normal line-clamp-2">Validate electric vehicles and register local address permission tags.</p>
                          </button>

                          <button
                            type="button"
                            onClick={() => setInputText(`Citizen applies for a social development grant.
MFA login required using Citizen Identification Portal.
Grant form asks for Annual Household Income and Number of Children.
If Income < £26000 AND Children >= 2 then call grant-eligibility api to calculate award.
On success trigger municipal-payment-api for immediate credit deposit of £400.
Save state info to WelfareDb. Notify citizen with email grant confirmation.`)}
                            className="text-left p-3 bg-white border-2 border-gray-950 rounded-xl hover:bg-amber-50 cursor-pointer shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:shadow-none hover:translate-x-0.5 hover:translate-y-0.5 transition-all"
                          >
                            <h5 className="text-[10px] font-black uppercase text-[#0003a4]">🩺 Welfare Grant Selector</h5>
                            <p className="text-[9px] text-gray-500 font-bold uppercase mt-1 leading-normal line-clamp-2">Filter household income formulas and distribute funding payouts securely.</p>
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    /* Image Upload Mode */
                    <div className="space-y-4">
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[10px] font-black uppercase tracking-widest text-[#0003a4]">Upload Whiteboard Sketch or Flow Diagram Image</label>
                        
                        <div 
                          onDragOver={(e) => e.preventDefault()}
                          onDrop={(e) => {
                            e.preventDefault();
                            if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                              handleImageFile(e.dataTransfer.files[0]);
                            }
                          }}
                          className="w-full border-4 border-dashed border-gray-300 rounded-2xl py-10 px-6 flex flex-col items-center justify-center bg-white hover:bg-indigo-50/15 hover:border-indigo-500 cursor-pointer transition-colors relative"
                        >
                          <input 
                            type="file" 
                            accept="image/*"
                            id="file-upload"
                            onChange={(e) => {
                              if (e.target.files && e.target.files[0]) {
                                handleImageFile(e.target.files[0]);
                              }
                            }}
                            className="absolute inset-0 opacity-0 cursor-pointer"
                          />
                          <UploadCloud size={32} className="text-gray-400 mb-3" />
                          <p className="text-xs font-black uppercase text-gray-700">Drag & Drop Whiteboard Image Here</p>
                          <p className="text-[10px] text-gray-400 font-bold uppercase mt-1">Supports PNG, JPG, JPEG under 15MB</p>
                        </div>
                      </div>

                      {/* Display Selected Image Preview Thumbnail */}
                      {selectedImage && (
                        <div className="p-4 bg-white border-2 border-gray-950 rounded-2xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex items-center gap-4">
                          <img 
                            src={`data:${selectedImageMime};base64,${selectedImage}`} 
                            alt="Selected Workflow diagram" 
                            className="w-14 h-14 object-cover border-2 border-gray-900 rounded-lg shadow-sm"
                          />
                          <div className="flex-1 overflow-hidden">
                            <span className="text-[9px] font-black uppercase tracking-widest text-indigo-600">Selected Blueprint Image</span>
                            <p className="text-xs font-bold text-gray-900 truncate">{selectedFileName}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedImage(null);
                              setSelectedImageMime(null);
                              setSelectedFileName('');
                            }}
                            className="px-3 py-1.5 border-2 border-gray-950 hover:bg-red-50 text-red-600 text-[10px] uppercase font-black tracking-wider rounded-xl transition-colors cursor-pointer"
                          >
                            Remove
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Modal Footer Controls */}
            <div className="p-4 border-t-4 border-gray-900 bg-gray-50 flex items-center justify-between shrink-0">
              <span className="text-[10px] text-gray-400 font-black uppercase tracking-wider italic">
                *Uses Gemini-3.5-flash
              </span>
              
              <div className="flex gap-2">
                <button 
                  onClick={() => {
                    setIsImportOpen(false);
                    setAnalysisResult(null);
                    setAnalysisError(null);
                  }}
                  type="button"
                  className="px-6 py-2.5 border-2 border-slate-950 bg-white text-gray-800 text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-gray-100 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] active:translate-x-[1px] active:translate-y-[1px] active:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all cursor-pointer"
                >
                  Cancel
                </button>

                {analysisResult ? (
                  /* Option to apply parsing details directly to canvas */
                  <button 
                    onClick={handleApplyImportedWorkflow}
                    type="button"
                    className="px-6 py-2.5 border-2 border-slate-950 bg-emerald-500 text-white text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-emerald-600 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] active:translate-x-[1px] active:translate-y-[1px] active:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all cursor-pointer flex items-center gap-1.5"
                  >
                    <Check size={12} strokeWidth={3} />
                    Apply Workflow to Canvas
                  </button>
                ) : (
                  /* Run Gemini Analysis operation */
                  <button 
                    onClick={handleAnalyze}
                    disabled={importMethod === 'text' ? !inputText.trim() : !selectedImage}
                    type="button"
                    className={`px-6 py-2.5 border-2 border-slate-950 text-[10px] font-black uppercase tracking-widest rounded-xl shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] active:translate-x-[1px] active:translate-y-[1px] active:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all flex items-center gap-1.5 ${
                      (importMethod === 'text' ? !inputText.trim() : !selectedImage)
                        ? 'bg-gray-200 text-gray-400 border-gray-400 cursor-not-allowed shadow-none active:translate-y-0'
                        : 'bg-amber-400 text-gray-900 hover:bg-amber-500 cursor-pointer'
                    }`}
                  >
                    <Sparkles size={12} strokeWidth={3} />
                    Interpret & Compile Flow
                  </button>
                )}
              </div>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}

