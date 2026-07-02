import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useStore } from '../../store/useStore';
import { 
  X, 
  ArrowRight, 
  ShieldCheck, 
  Globe, 
  CheckCircle, 
  AlertCircle,
  Loader2,
  Database,
  Code2,
  GitBranch,
  Settings,
  Activity,
  Sliders,
  Terminal,
  FileText,
  RotateCcw,
  Check,
  Eye,
  Key,
  Bell,
  Mail,
  MessageSquare,
  CreditCard,
  Lock
} from 'lucide-react';
import { cn } from '../../lib/utils';

const evaluateCondition = (
  payload: Record<string, string>,
  globalVariables: any[],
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

interface SimulationLog {
  id: string;
  timestamp: string;
  nodeName: string;
  nodeType: string;
  status: 'info' | 'success' | 'warn' | 'error';
  message: string;
}

const PrototypeViewer = () => {
  const { 
    isPreviewing, 
    activePreviewNodeId, 
    nodes, 
    edges,
    stopPreview, 
    nextPreviewStep,
    globalVariables,
    updateGlobalVariable,
    savePayloadToGlobal,
    simulationPayload,
    updateSimulationPayload
  } = useStore();

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formInputs, setFormInputs] = useState<Record<string, string>>({});
  const [logs, setLogs] = useState<SimulationLog[]>([]);
  const [lastUserFacingNode, setLastUserFacingNode] = useState<any>(null);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [toastNotifications, setToastNotifications] = useState<{ id: string; label: string; timestamp: string }[]>([]);

  const activeNode = nodes.find(n => n.id === activePreviewNodeId);

  // Automatically clear notification toast after a timeout
  useEffect(() => {
    if (toastNotifications.length > 0) {
      const lastToast = toastNotifications[toastNotifications.length - 1];
      const timer = setTimeout(() => {
        setToastNotifications(prev => prev.filter(t => t.id !== lastToast.id));
      }, 6000);
      return () => clearTimeout(timer);
    }
  }, [toastNotifications]);

  // Track simulation audit logs and keep last user-facing screen
  useEffect(() => {
    if (!isPreviewing) {
      setLogs([]);
      setLastUserFacingNode(null);
      setToastNotifications([]);
      return;
    }

    if (activeNode) {
      // Add trace log
      const timeStr = new Date().toLocaleTimeString();
      const newLog: SimulationLog = {
        id: Math.random().toString(),
        timestamp: timeStr,
        nodeName: activeNode.data.label,
        nodeType: activeNode.data.type,
        status: activeNode.data.type === 'decision' ? 'warn' : 
                activeNode.data.type === 'api' ? 'info' : 
                activeNode.data.type === 'notification' ? 'success' : 'info',
        message: `Entered node "${activeNode.data.label}" (${activeNode.data.type})`
      };
      setLogs(prev => [newLog, ...prev]);

      // Cache last user facing node so that background processes (APIs, Database, Decisions, Notifications) 
      // can run dynamically on top of the last rendered user screen instead of showing a blank screen.
      if (['page', 'form', 'auth', 'payment'].includes(activeNode.data.type)) {
        setLastUserFacingNode(activeNode);
      }
    }
  }, [activePreviewNodeId, isPreviewing]);

  const incomingNode = React.useMemo(() => {
    if (!activeNode || (activeNode.data.type !== 'api' && activeNode.data.type !== 'decision')) return null;
    const incomingEdge = edges.find(e => e.target === activeNode.id);
    if (!incomingEdge) return null;
    return nodes.find(n => n.id === incomingEdge.source);
  }, [activeNode, edges, nodes]);

  // Compute decision route connections and condition successes
  const outgoingDecisionEdges = React.useMemo(() => {
    if (!activeNode || activeNode.data.type !== 'decision') return [];
    return edges.filter(e => e.source === activeNode.id);
  }, [activeNode, edges]);

  const decisionEvaluations = React.useMemo(() => {
    return outgoingDecisionEdges.map(edge => {
      const target = nodes.find(n => n.id === edge.target);
      const cond = edge.data?.condition;
      
      let mathExpr = '';
      let success = false;
      let isDefault = false;
      
      if (!cond || !cond.field) {
        mathExpr = "Fallback / Else Route";
        success = true;
        isDefault = true;
      } else {
        const actualValue = simulationPayload[cond.field] !== undefined 
          ? simulationPayload[cond.field] 
          : (globalVariables.find(v => v.key === cond.field)?.value || 'undefined');
          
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
        const opSymbol = opSymbols[cond.operator] || cond.operator;
        
        if (cond.operator === 'is_error') {
          mathExpr = `On Error / API Mismatch`;
        } else if (['is_empty', 'is_true', 'is_false'].includes(cond.operator)) {
          mathExpr = `${cond.field} ("${actualValue}") ${opSymbol}`;
        } else {
          mathExpr = `${cond.field} ("${actualValue}") ${opSymbol} "${cond.value}"`;
        }
        
        success = evaluateCondition(simulationPayload, globalVariables, cond);
      }
      
      return {
        edgeId: edge.id,
        targetLabel: target?.data.label || 'Next Route',
        mathExpr,
        success,
        isDefault
      };
    });
  }, [outgoingDecisionEdges, simulationPayload, globalVariables, nodes]);

  const resolveVars = React.useCallback((text: string) => {
    if (!text) return text;
    let result = text;
    globalVariables.forEach(v => {
      const escapedKey = v.key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(`\\{\\{\\s*${escapedKey}\\s*\\}\\}`, 'g');
      result = result.replace(regex, v.value);
    });
    // Also resolve variables from the current simulation payload
    Object.entries(simulationPayload || {}).forEach(([key, val]) => {
      const escapedKey = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(`\\{\\{\\s*${escapedKey}\\s*\\}\\}`, 'g');
      result = result.replace(regex, String(val));
    });
    return result;
  }, [globalVariables, simulationPayload]);

  useEffect(() => {
    // Reset local inputs and trace states when node transitions
    setIsLoading(false);
    setError(null);
    setFormInputs({});
  }, [activePreviewNodeId]);

  // Automatically execute and transition through background nodes
  useEffect(() => {
    if (!isPreviewing || !activeNode) return;

    const isBackgroundNode = !['page', 'form', 'auth', 'payment'].includes(activeNode.data.type);
    
    if (isBackgroundNode) {
      setIsLoading(true);
      setError(null);

      // Run simulated background latency
      const latency = activeNode.data.latency || 400;
      const timer = setTimeout(async () => {
        // Run payload key mismatch validation for API node
        if (activeNode.data.type === 'api') {
          const reqFields = activeNode.data.requestFields || [];
          const missingKeys = reqFields
            .map((f: any) => f.key)
            .filter((k: string) => k && (simulationPayload[k] === undefined || simulationPayload[k] === ''));
          
          if (missingKeys.length > 0) {
            setIsLoading(false);
            const errMsg = `Payload mismatch! Missing parameters: [${missingKeys.join(', ')}]`;
            updateSimulationPayload({
              status: 'error',
              is_error: 'true',
              error: errMsg
            });
            
            setLogs(prev => [{
              id: Math.random().toString(),
              timestamp: new Date().toLocaleTimeString(),
              nodeName: activeNode.data.label,
              nodeType: activeNode.data.type,
              status: 'error',
              message: `Payload format mismatch on "${activeNode.data.label}"! Missing keys [${missingKeys.join(', ')}]. Returning API error response.`
            }, ...prev]);
            
            await nextPreviewStep();
            return;
          }
        }

        // Check if failure should be triggered
        if (Math.random() < activeNode.data.failRate) {
          setIsLoading(false);
          setError(`A background connection failure occurred at step "${activeNode.data.label}". Please try again.`);
          setLogs(prev => [{
            id: Math.random().toString(),
            timestamp: new Date().toLocaleTimeString(),
            nodeName: activeNode.data.label,
            nodeType: activeNode.data.type,
            status: 'error',
            message: `Simulated service failure encountered on "${activeNode.data.label}"`
          }, ...prev]);
          return;
        }

        // Keep updating logs for the background step execution
        setLogs(prev => [{
          id: Math.random().toString(),
          timestamp: new Date().toLocaleTimeString(),
          nodeName: activeNode.data.label,
          nodeType: activeNode.data.type,
          status: 'success',
          message: `Successfully executed background task "${activeNode.data.label}"`
        }, ...prev]);

        const computedPayload: Record<string, string> = {};

        // If api, push responseFields to simulation payload so downstream decisions/logics can evaluate branches correctly
        if (activeNode.data.type === 'api') {
          computedPayload.status = 'success';
          computedPayload.is_error = 'false';
          if (activeNode.data.responseFields) {
            activeNode.data.responseFields.forEach((field: any) => {
              if (field.key) {
                computedPayload[field.key] = field.value || '';
              }
            });
          }
          updateSimulationPayload(computedPayload);
        }

        // If decision node, also push custom payloadFields for forwarding option
        if (activeNode.data.type === 'decision' && activeNode.data.sendPayload !== false) {
          if (activeNode.data.payloadFields) {
            activeNode.data.payloadFields.forEach((field: any) => {
              if (field.key) {
                computedPayload[field.key] = field.value || '';
              }
            });
          }
          updateSimulationPayload(computedPayload);
        }

        // Save incoming/output to global variables directly
        if (activeNode.data.globalSaveMappings && activeNode.data.globalSaveMappings.length > 0) {
          const consolidated = { ...simulationPayload, ...computedPayload };
          savePayloadToGlobal(activeNode.data.globalSaveMappings, consolidated);
          
          setLogs(prev => [{
            id: Math.random().toString(),
            timestamp: new Date().toLocaleTimeString(),
            nodeName: activeNode.data.label,
            nodeType: activeNode.data.type,
            status: 'success',
            message: `[Store Sync] Preserved mappings from "${activeNode.data.label}" to Global State`
          }, ...prev]);
        }

        // If notification, trigger a beautiful sliding Toast pop-up
        if (activeNode.data.type === 'notification') {
          setToastNotifications(prev => [
            ...prev,
            {
              id: Math.random().toString(),
              label: activeNode.data.label,
              timestamp: new Date().toLocaleTimeString()
            }
          ]);
        }

        // Otherwise, auto-advance to next step
        await nextPreviewStep();
      }, latency);

      return () => clearTimeout(timer);
    }
  }, [activePreviewNodeId, isPreviewing, activeNode]);

  const handleAction = async () => {
    setIsLoading(true);
    setError(null);

    // Parse form and output payloads and replace the store's simulation payload entirely
    if (activeNode && ['form', 'page', 'auth', 'payment'].includes(activeNode.data.type)) {
      const validationPayload: Record<string, string> = {};
      
      if (activeNode.data.type === 'payment') {
        const requiredFields = ['card_name', 'card_number', 'card_expiry', 'card_cvv'];
        let hasError = false;
        for (const k of requiredFields) {
          if (!formInputs[k]) {
            setError(`Required payment field missing. Please fill out all secure card details.`);
            hasError = true;
            break;
          }
        }
        if (hasError) {
          setIsLoading(false);
          return;
        }

        const amount = parseFloat(activeNode.data.config?.chargeAmount || '100');
        const limit = parseFloat(activeNode.data.config?.maxTransactionLimit || '10000');
        if (amount > limit) {
          setError(`Transaction rejected! The amount ($${amount.toFixed(2)}) exceeds the maximum configured limit of $${limit.toFixed(2)}.`);
          setIsLoading(false);
          return;
        }

        validationPayload['transaction_status'] = 'SETTLED';
        validationPayload['transaction_id'] = `govpay_txn_${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
        validationPayload['authorized_amount'] = amount.toString();
        validationPayload['cardholder_name'] = formInputs['card_name'];
      }

      if (activeNode.data.type === 'form') {
        const fields = activeNode.data.formFields || [];
        let hasError = false;
        fields.forEach(field => {
          const fieldKey = field.key?.trim() || (field.label ? field.label.toLowerCase().trim().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '') : field.id);
          const currentVal = formInputs[fieldKey];
          if (field.required && !currentVal) {
            setError(`Required field missing: "${field.label}"`);
            hasError = true;
          }
          validationPayload[fieldKey] = currentVal || '';
        });

        if (hasError) {
          setIsLoading(false);
          return;
        }
      }

      // Also persist specific payload fields
      if (activeNode.data.payloadFields) {
        activeNode.data.payloadFields.forEach(f => {
          if (f.key) validationPayload[f.key] = f.value;
        });
      }

      updateSimulationPayload(validationPayload);

      // Save incoming/output to global variables directly for user-facing nodes
      if (activeNode.data.globalSaveMappings && activeNode.data.globalSaveMappings.length > 0) {
        const consolidated = { ...simulationPayload, ...validationPayload };
        savePayloadToGlobal(activeNode.data.globalSaveMappings, consolidated);

        setLogs(prev => [{
          id: Math.random().toString(),
          timestamp: new Date().toLocaleTimeString(),
          nodeName: activeNode.data.label,
          nodeType: activeNode.data.type,
          status: 'success',
          message: `[Store Sync] Preserved mappings from "${activeNode.data.label}" to Global State`
        }, ...prev]);
      }
    }
    
    // Simulate latency before processing
    const latency = activeNode?.data.latency || 500;
    await new Promise(resolve => setTimeout(resolve, latency));

    // Check if node has a fail rate
    if (activeNode && Math.random() < activeNode.data.failRate) {
      setIsLoading(false);
      setError("A service failure occurred. Please try again.");
      setLogs(prev => [{
        id: Math.random().toString(),
        timestamp: new Date().toLocaleTimeString(),
        nodeName: activeNode.data.label,
        nodeType: activeNode.data.type,
        status: 'error',
        message: `Service Failure triggered on "${activeNode.data.label}"`
      }, ...prev]);
      return;
    }

    await nextPreviewStep();
    setIsLoading(false);
  };

  if (!isPreviewing) return null;

  return (
    <div className="fixed inset-0 z-[100] bg-slate-900 flex overflow-hidden font-sans">
      
      {/* LEFT: MAIN SIMULATION ARENA (Renders the gorgeous Portal screens cleanly) */}
      <div className="flex-1 overflow-y-auto bg-slate-50 flex flex-col relative h-full">
        
        {/* Floating System Email/SMS Alerts */}
        <div className="absolute top-24 right-6 z-50 pointer-events-none flex flex-col gap-3 max-w-sm w-full">
          <AnimatePresence>
            {toastNotifications.map(toast => {
              const isSMS = toast.label.toLowerCase().includes('sms') || toast.label.toLowerCase().includes('text') || toast.label.toLowerCase().includes('phone');
              const isMail = toast.label.toLowerCase().includes('email') || toast.label.toLowerCase().includes('mail');
              
              return (
                <motion.div
                  key={toast.id}
                  initial={{ opacity: 0, x: 50, y: -20, scale: 0.95 }}
                  animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
                  exit={{ opacity: 0, x: 50, scale: 0.95 }}
                  transition={{ type: 'spring', damping: 18, stiffness: 150 }}
                  className="bg-[#faf5ff] pointer-events-auto border-4 border-purple-950 p-4 rounded-2xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex items-start gap-3 relative overflow-hidden"
                >
                  <div className="absolute top-0 left-0 w-2 h-full bg-purple-600" />
                  <div className="pl-1 shrink-0 p-1.5 bg-purple-150 rounded-xl border border-purple-200">
                    {isSMS ? (
                      <MessageSquare className="text-purple-700 w-5 h-5 stroke-[2.5]" />
                    ) : isMail ? (
                      <Mail className="text-purple-700 w-5 h-5 stroke-[2.5]" />
                    ) : (
                      <Bell className="text-purple-700 w-5 h-5 stroke-[2.5]" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0 pr-4">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-black uppercase text-purple-700 tracking-wider">
                        Transmission Dispatch
                      </span>
                      <span className="text-[8px] font-mono text-gray-500 font-bold ml-auto">{toast.timestamp}</span>
                    </div>
                    <h5 className="text-[11px] font-black uppercase text-gray-950 truncate mt-1">
                      {toast.label}
                    </h5>
                    <p className="text-[10px] text-gray-650 font-bold mt-1 leading-snug">
                      Automated system transmission has been finalized and delivered securely to citizen credentials.
                    </p>
                  </div>
                  <button
                    onClick={() => setToastNotifications(prev => prev.filter(t => t.id !== toast.id))}
                    className="absolute top-4 right-4 p-1 rounded-lg hover:bg-purple-100 text-gray-400 hover:text-gray-800 cursor-pointer transition-colors"
                  >
                    <X size={12} className="stroke-[2.5]" />
                  </button>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        {/* Portal Top Bar branding */}
        <header className="bg-[#0003a4] text-white px-8 py-5 shrink-0 flex items-center justify-between border-b-4 border-gray-950">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-[#0003a4] font-black border-2 border-gray-900 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
              G
            </div>
            <div>
              <h1 className="text-sm font-black uppercase tracking-widest leading-none">MUNICIPAL PORTAL SYSTEM</h1>
              <span className="text-[10px] text-amber-300 font-extrabold uppercase tracking-[0.2em]">DEMOCRACY DIGITAL GATEWAY</span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-3 animate-fade-in">
              <span className="text-[10px] uppercase font-bold tracking-wider text-white/70">English (US)</span>
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-[10px] uppercase font-bold tracking-wider text-emerald-300 mr-2">Portal Secure Session</span>
            </div>

            <button
              onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
              className="px-4 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-700 hover:border-slate-600 text-white rounded-xl text-[10px] font-black uppercase tracking-wider flex items-center gap-2 cursor-pointer shadow-md transition-all active:scale-95"
            >
              {isSidebarCollapsed ? (
                <>
                  <Terminal size={12} className="text-amber-400 animate-pulse" />
                  Show Console
                </>
              ) : (
                <>
                  <Eye size={12} className="text-slate-400" />
                  Hide Console
                </>
              )}
            </button>
          </div>
        </header>

        {/* Dynamic Simulated Screen Area */}
        <div className="flex-1 w-full max-w-4xl mx-auto px-6 py-12 flex flex-col items-stretch justify-start">
          <AnimatePresence mode="wait">
            <motion.div
              key={activePreviewNodeId}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="w-full flex-1 flex flex-col justify-start"
            >
              {!activeNode ? (
                /* Terminal Terminated Card */
                <div className="my-auto text-center py-16 px-8 max-w-md mx-auto bg-white border-4 border-gray-950 rounded-[2rem] shadow-[10px_10px_0px_0px_rgba(0,0,0,1)] flex flex-col items-center">
                  <div className="w-20 h-20 bg-emerald-100 border-4 border-emerald-500 rounded-full flex items-center justify-center text-emerald-600 mb-6 shadow-inner">
                    <CheckCircle size={40} className="stroke-[3]" />
                  </div>
                  <h2 className="text-2xl font-black text-gray-900 uppercase tracking-tight">Flow Completed</h2>
                  <p className="text-gray-500 text-xs mt-3 font-bold leading-relaxed">
                    You have reached the end of the architectural flow. All loops resolved, payloads evaluated, and pages rendered successfully.
                  </p>
                  <button 
                    onClick={stopPreview}
                    className="mt-8 w-full py-4 bg-gray-950 hover:bg-[#0003a4] text-white rounded-2xl font-black uppercase tracking-widest shadow-[6px_6px_0px_0px_rgba(59,130,246,1)] hover:-translate-y-1 active:translate-y-0 transition-all border-2 border-gray-950"
                  >
                    Finish Simulation
                  </button>
                </div>
              ) : (
                <div className="space-y-8 flex-1 flex flex-col">
                  {/* Dynamic Header */}
                  {['page', 'form', 'auth', 'payment'].includes(activeNode.data.type) ? (
                    <div>
                      <span className="text-[10px] font-black uppercase text-[#0003a4] bg-blue-100 px-3 py-1.5 rounded-full tracking-wider">
                        Active Screen: {activeNode.data.type}
                      </span>
                      <h2 className="text-5xl font-black text-gray-900 leading-none tracking-tight mt-4">
                        {resolveVars(activeNode.data.label)}
                      </h2>
                    </div>
                  ) : null}

                  {/* Render simulated page content if active user step */}
                  {activeNode.data.type === 'page' && (
                    <div className="p-10 bg-white border-4 border-gray-950 rounded-[2rem] shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] space-y-8 flex-1 flex flex-col justify-between min-h-[400px]">
                      {activeNode.data.contentBlocks && activeNode.data.contentBlocks.length > 0 ? (
                        <div className="space-y-6 text-left flex-1">
                          {activeNode.data.contentBlocks.map((block) => {
                            if (block.type === 'h1') {
                              return (
                                <h1 key={block.id} className="text-3xl font-black text-gray-955 leading-tight tracking-tight border-b-2 border-gray-100 pb-3">
                                  {resolveVars(block.text)}
                                </h1>
                              );
                            }
                            if (block.type === 'h2') {
                              return (
                                <h2 key={block.id} className="text-xl font-extrabold text-gray-800 leading-snug">
                                  {resolveVars(block.text)}
                                </h2>
                              );
                            }
                            return (
                              <p key={block.id} className="text-sm text-gray-655 leading-relaxed font-bold">
                                {resolveVars(block.text)}
                              </p>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="py-20 text-center text-gray-400 border-4 border-dashed border-gray-200 rounded-3xl bg-gray-50 flex flex-col items-center justify-center my-auto flex-grow">
                          <FileText size={48} className="text-gray-300 stroke-[1.5]" />
                          <p className="text-sm font-black uppercase tracking-wider text-gray-700 mt-4">Pristine Screen Canvas</p>
                          <p className="text-[11px] mt-1 text-gray-450 max-w-sm px-6">
                            Construct H1 headers, paragraph descriptors, and visual variables directly inside the node editor.
                          </p>
                        </div>
                      )}

                      {/* Interactive Next Page Trigger Button inside screen */}
                      <div className="pt-6 border-t border-gray-100 flex justify-end shrink-0">
                        <button
                          disabled={isLoading}
                          onClick={handleAction}
                          className={cn(
                            "group px-8 h-14 bg-[#0003a4] hover:bg-blue-800 text-white rounded-2xl border-2 border-gray-950 font-black text-xs uppercase tracking-widest flex items-center gap-2.5 transition-all",
                            "shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-0.5 active:translate-y-0 active:shadow-none disabled:opacity-50 cursor-pointer"
                          )}
                        >
                          {isLoading ? (
                            <>
                              <Loader2 className="animate-spin" size={16} />
                              PROCEEDING...
                            </>
                          ) : (
                            <>
                              Next Page
                              <ArrowRight size={16} className="group-hover:translate-x-1.5 transition-transform stroke-[3]" />
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  )}

                  {activeNode.data.type === 'form' && (
                    <div className="p-10 bg-white border-4 border-gray-950 rounded-[2rem] shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] space-y-8 flex-1 flex flex-col justify-between">
                      <div className="space-y-8 flex-1">
                        <div className="border-b border-gray-100 pb-4">
                          <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Interactive Intake Form</p>
                          <p className="text-gray-600 font-bold text-xs mt-1">Please provide the requested data fields. These fields dynamically populate the flowchart payload variables.</p>
                        </div>

                        <div className="grid grid-cols-1 gap-6">
                          {activeNode.data.formFields && activeNode.data.formFields.length > 0 ? (
                            activeNode.data.formFields.map(field => {
                              const fieldKey = field.key?.trim() || (field.label ? field.label.toLowerCase().trim().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '') : field.id);
                              
                              return (
                                <div key={field.id} className="space-y-2">
                                  <label className="text-[10px] font-black uppercase text-gray-500 tracking-wider flex items-center justify-between">
                                    <span>{resolveVars(field.label)}</span>
                                    {field.required && <span className="text-red-500 text-[10px] font-black">* Required</span>}
                                  </label>
                                  {field.type === 'checkbox' ? (
                                    <label className="flex items-start gap-3 p-4 bg-gray-50 border-2 border-gray-900 rounded-2xl cursor-pointer hover:bg-white transition-colors">
                                      <input 
                                        type="checkbox" 
                                        className="w-5 h-5 rounded text-[#0003a4] border-gray-900 focus:ring-4 focus:ring-blue-100 shrink-0 mt-0.5 cursor-pointer" 
                                        required={field.required}
                                        checked={formInputs[fieldKey] === 'true'}
                                        onChange={(e) => setFormInputs(prev => ({ ...prev, [fieldKey]: e.target.checked ? 'true' : 'false' }))}
                                      />
                                      <span className="text-xs font-bold text-gray-700">{resolveVars(field.placeholder) || "Verify checklist compliance statement."}</span>
                                    </label>
                                  ) : field.type === 'textarea' ? (
                                    <textarea
                                      className="w-full bg-white border-2 border-gray-900 rounded-2xl p-4 outline-none focus:ring-4 focus:ring-blue-100 font-bold text-sm resize-none"
                                      placeholder={resolveVars(field.placeholder) || `Enter value...`}
                                      required={field.required}
                                      rows={3}
                                      value={formInputs[fieldKey] || ''}
                                      onChange={(e) => setFormInputs(prev => ({ ...prev, [fieldKey]: e.target.value }))}
                                    />
                                  ) : (
                                    <input 
                                      type={field.type} 
                                      className="w-full h-14 bg-white border-2 border-gray-900 rounded-2xl px-6 outline-none focus:ring-4 focus:ring-blue-100 font-semibold text-sm shadow-inner" 
                                      placeholder={resolveVars(field.placeholder) || `Enter value...`}
                                      required={field.required}
                                      value={formInputs[fieldKey] || ''}
                                      onChange={(e) => setFormInputs(prev => ({ ...prev, [fieldKey]: e.target.value }))}
                                    />
                                  )}
                                </div>
                              );
                            })
                          ) : (
                            <div className="space-y-6">
                              <div className="space-y-2">
                                <label className="text-xs font-black uppercase text-gray-400">Full Legal Name</label>
                                <input 
                                  type="text" 
                                  className="w-full h-14 bg-white border-2 border-gray-900 rounded-2xl px-6 outline-none font-bold text-sm" 
                                  value={formInputs['full_legal_name'] || ''}
                                  onChange={(e) => setFormInputs(prev => ({ ...prev, ['full_legal_name']: e.target.value }))}
                                />
                              </div>
                              <div className="space-y-2">
                                <label className="text-xs font-black uppercase text-gray-400">Primary Contact Email</label>
                                <input 
                                  type="email" 
                                  className="w-full h-14 bg-white border-2 border-gray-900 rounded-2xl px-6 outline-none font-bold text-sm" 
                                  value={formInputs['primary_contact_email'] || ''}
                                  onChange={(e) => setFormInputs(prev => ({ ...prev, ['primary_contact_email']: e.target.value }))}
                                />
                              </div>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Explicit Interactive Form Submit Button inside screen */}
                      <div className="pt-6 border-t border-gray-100 flex justify-end shrink-0">
                        <button
                          disabled={isLoading}
                          onClick={handleAction}
                          className={cn(
                            "group px-8 h-14 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl border-2 border-gray-950 font-black text-xs uppercase tracking-widest flex items-center gap-2.5 transition-all cursor-pointer",
                            "shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-0.5 active:translate-y-0 active:shadow-none disabled:opacity-50"
                          )}
                        >
                          {isLoading ? (
                            <>
                              <Loader2 className="animate-spin" size={16} />
                              SUBMITTING...
                            </>
                          ) : (
                            <>
                              Submit Application
                              <Check className="group-hover:scale-110 transition-transform stroke-[4]" size={16} />
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  )}

                  {activeNode.data.type === 'auth' && (
                    <div className="p-10 bg-white border-4 border-gray-950 rounded-[2rem] shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] space-y-6 flex-1 flex flex-col justify-center">
                      <div className="max-w-md mx-auto text-center space-y-6">
                        <div className="w-20 h-20 bg-blue-100 border-4 border-[#0003a4] text-[#0003a4] rounded-full flex items-center justify-center mx-auto shadow-inner">
                          <ShieldCheck size={40} className="stroke-[2.5]" />
                        </div>
                        <div>
                          <h3 className="text-2xl font-black text-gray-950 uppercase tracking-tight">Security Gateway</h3>
                          <p className="text-xs text-gray-505 font-bold mt-2">
                            A secure JWT context layer is active. Verification handles incoming tokens to proceed past security boundaries.
                          </p>
                        </div>
                        <div className="h-14 bg-slate-50 border-2 border-gray-200 rounded-2xl flex items-center justify-center px-6 border-dashed animate-pulse">
                          <span className="text-[10px] font-mono font-black text-slate-400 uppercase tracking-widest">VERIFYING TOKEN PARAMS...</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {activeNode.data.type === 'payment' && (
                    <div className="p-10 bg-white border-4 border-gray-950 rounded-[2rem] shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] space-y-6 flex-1 flex flex-col justify-between">
                      <div className="space-y-6 flex-1">
                        <div className="border-b border-gray-100 pb-4">
                          <p className="text-xs font-bold text-rose-600 uppercase tracking-widest flex items-center gap-1.5 leading-none">
                            <CreditCard size={14} className="stroke-[2.5]" /> Secure Government Payment Gateway
                          </p>
                          <p className="text-gray-400 font-bold text-xs mt-1.5">
                            Gateway: <span className="text-gray-800 font-black">{activeNode.data.config?.paymentGateway || 'Stripe GovPay'}</span> | 
                            Timeout SLA: <span className="text-gray-800 font-black">{activeNode.data.config?.timeoutLimit || 15000}ms</span>
                          </p>
                        </div>

                        <div className="bg-slate-50 border-2 border-gray-950 rounded-2xl p-5 space-y-2">
                          <div className="flex justify-between text-xs text-gray-400 font-bold uppercase tracking-wider">
                            <span>Base Amount</span>
                            <span>Transaction Surcharge</span>
                          </div>
                          <div className="flex justify-between items-baseline">
                            <span className="text-3xl font-black text-gray-950">
                              {activeNode.data.config?.currency === 'EUR' ? '€' : activeNode.data.config?.currency === 'GBP' ? '£' : activeNode.data.config?.currency === 'CAD' ? 'C$' : '$'}
                              {parseFloat(activeNode.data.config?.chargeAmount || '100.00').toFixed(2)}
                            </span>
                            <span className="text-xs font-mono font-black text-rose-600">
                              +{activeNode.data.config?.surchargeType === 'percent' 
                                ? `${activeNode.data.config?.surchargeRate || 2.5}%` 
                                : activeNode.data.config?.surchargeType === 'flat' 
                                  ? `${activeNode.data.config?.currency === 'EUR' ? '€' : activeNode.data.config?.currency === 'GBP' ? '£' : activeNode.data.config?.currency === 'CAD' ? 'C$' : '$'}${parseFloat(activeNode.data.config?.surchargeRate || '2.50').toFixed(2)}`
                                  : 'No fee'
                              }
                            </span>
                          </div>
                          <div className="pt-2.5 border-t border-dashed border-gray-200 flex justify-between items-center text-xs font-black uppercase text-gray-900 tracking-wide">
                            <span>Total Authorized Charge:</span>
                            <span className="text-lg text-emerald-600">
                              {activeNode.data.config?.currency === 'EUR' ? '€' : activeNode.data.config?.currency === 'GBP' ? '£' : activeNode.data.config?.currency === 'CAD' ? 'C$' : '$'}
                              {(
                                parseFloat(activeNode.data.config?.chargeAmount || '100.00') + 
                                (activeNode.data.config?.surchargeType === 'percent'
                                  ? parseFloat(activeNode.data.config?.chargeAmount || '100.00') * (parseFloat(activeNode.data.config?.surchargeRate || '2.5') / 100)
                                  : activeNode.data.config?.surchargeType === 'flat'
                                    ? parseFloat(activeNode.data.config?.surchargeRate || '2.50')
                                    : 0
                                )
                              ).toFixed(2)}
                            </span>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 gap-4">
                          <div className="space-y-1">
                            <label className="text-[10px] font-black uppercase text-gray-500 tracking-wider">Cardholder Full Name</label>
                            <input 
                              type="text" 
                              placeholder="e.g. Martha G. Washington"
                              className="w-full h-12 bg-white border-2 border-gray-950 rounded-xl px-4 outline-none focus:ring-4 focus:ring-rose-100 font-bold text-sm"
                              value={formInputs['card_name'] || ''}
                              onChange={(e) => setFormInputs(prev => ({ ...prev, 'card_name': e.target.value }))}
                              required
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="text-[10px] font-black uppercase text-gray-500 tracking-wider">Credit Card Number</label>
                            <div className="relative">
                              <input 
                                type="text" 
                                placeholder="4111 2222 3333 4444"
                                maxLength={19}
                                className="w-full h-12 bg-white border-2 border-gray-950 rounded-xl px-4 outline-none focus:ring-4 focus:ring-rose-100 font-mono font-bold text-sm"
                                value={formInputs['card_number'] || ''}
                                onChange={(e) => {
                                  const val = e.target.value.replace(/\D/g, '');
                                  const matches = val.match(/\d{1,4}/g);
                                  const formatted = matches ? matches.join(' ') : val;
                                  setFormInputs(prev => ({ ...prev, 'card_number': formatted }));
                                }}
                                required
                              />
                              <span className="absolute right-3 top-3.5 text-[9px] bg-slate-100 px-2 py-0.5 rounded font-black text-slate-400 font-mono uppercase font-semibold">Secure</span>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-1">
                              <label className="text-[10px] font-black uppercase text-gray-500 tracking-wider">Expiration Date</label>
                              <input 
                                type="text" 
                                placeholder="MM/YY"
                                maxLength={5}
                                className="w-full h-12 bg-white border-2 border-gray-950 rounded-xl px-4 outline-none focus:ring-4 focus:ring-rose-100 font-mono font-bold text-sm"
                                value={formInputs['card_expiry'] || ''}
                                onChange={(e) => {
                                  let val = e.target.value.replace(/\D/g, '');
                                  if (val.length > 2) {
                                    val = val.substring(0, 2) + '/' + val.substring(2, 4);
                                  }
                                  setFormInputs(prev => ({ ...prev, 'card_expiry': val }));
                                }}
                                required
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="text-[10px] font-black uppercase text-gray-500 tracking-wider">Security CVV</label>
                              <input 
                                type="password" 
                                placeholder="•••"
                                maxLength={4}
                                className="w-full h-12 bg-white border-2 border-gray-950 rounded-xl px-4 outline-none focus:ring-4 focus:ring-rose-100 font-mono font-bold text-sm animate-none"
                                value={formInputs['card_cvv'] || ''}
                                onChange={(e) => setFormInputs(prev => ({ ...prev, 'card_cvv': e.target.value.replace(/\D/g, '') }))}
                                required
                              />
                            </div>
                          </div>

                          {activeNode.data.config?.idempotencyRequired !== false && (
                            <div className="flex items-center gap-2 text-[9px] font-bold text-emerald-800 bg-emerald-50 px-3 py-2 rounded-lg border border-emerald-250 leading-none">
                              <ShieldCheck size={12} className="stroke-[3] shrink-0" />
                              <span>DUPLICATE CHARGE PROTECTION ACTIVE (Idempotency Key headers enforced)</span>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="pt-4 border-t border-gray-100 flex justify-between items-center shrink-0">
                        <div className="text-[9px] font-black uppercase text-gray-400 font-mono flex items-center gap-1 select-none">
                          <Lock size={10} className="text-gray-400" /> PCI-DSS compliance certified
                        </div>
                        <button
                          disabled={isLoading}
                          onClick={handleAction}
                          className={cn(
                            "group px-8 h-12 bg-rose-600 hover:bg-rose-700 text-white rounded-xl border-2 border-gray-950 font-black text-xs uppercase tracking-widest flex items-center gap-2 transition-all cursor-pointer",
                            "shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-0.5 active:translate-y-0 active:shadow-none disabled:opacity-50"
                          )}
                        >
                          {isLoading ? (
                            <>
                              <Loader2 className="animate-spin" size={14} />
                              AUTHORIZING...
                            </>
                          ) : (
                            <>
                              Complete Payment
                              <Check size={14} className="stroke-[3]" />
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  )}



                  {/* BACKGROUND OPERATIONS (api, database, decision, notification): If rendering a background operation, 
                      keep the previous visual frontend screen page on screen as background "Displays as usual", 
                      but show a sleek HUD indicator panel at the top explaining processing state. 
                      If no last screen, show a neat technical dashboard. */}
                  {!['auth', 'page', 'form', 'payment'].includes(activeNode.data.type) && (
                    <div className="flex-grow flex flex-col justify-start relative min-h-[500px]">
                      {lastUserFacingNode ? (
                        <div className="flex-grow flex flex-col space-y-8 opacity-55 blur-[0.5px] pointer-events-none select-none">
                          {/* Render the header of the last user-facing screen */}
                          <div>
                            <span className="text-[10px] font-black uppercase text-[#0003a4] bg-blue-100 px-3 py-1.5 rounded-full tracking-wider">
                              Active Screen: {lastUserFacingNode.data.type}
                            </span>
                            <h2 className="text-5xl font-black text-gray-900 leading-none tracking-tight mt-4">
                              {resolveVars(lastUserFacingNode.data.label)}
                            </h2>
                          </div>

                          {/* Last screen content box */}
                          {lastUserFacingNode.data.type === 'page' && (
                            <div className="p-10 bg-white border-4 border-gray-950 rounded-[2rem] shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] space-y-8 flex-grow flex flex-col justify-between min-h-[400px]">
                              {lastUserFacingNode.data.contentBlocks && lastUserFacingNode.data.contentBlocks.length > 0 ? (
                                <div className="space-y-6 text-left flex-1">
                                  {lastUserFacingNode.data.contentBlocks.map((block: any) => {
                                    if (block.type === 'h1') return <h3 key={block.id} className="text-2xl font-black text-gray-955 tracking-tight uppercase">{resolveVars(block.text)}</h3>;
                                    if (block.type === 'h2') return <h4 key={block.id} className="text-xl font-bold text-gray-800 tracking-tight uppercase">{resolveVars(block.text)}</h4>;
                                    return <p key={block.id} className="text-xs font-bold text-gray-600 leading-relaxed max-w-2xl">{resolveVars(block.text)}</p>;
                                  })}
                                </div>
                              ) : (
                                <div className="py-20 text-center text-gray-300 border-4 border-dashed border-gray-100 rounded-3xl bg-gray-50 flex flex-col items-center justify-center flex-grow">
                                  <FileText size={48} className="text-gray-200 stroke-[1.5]" />
                                  <p className="text-sm font-black uppercase tracking-wider text-gray-400 mt-4">Pristine Screen Canvas</p>
                                </div>
                              )}
                            </div>
                          )}

                          {lastUserFacingNode.data.type === 'form' && (
                            <div className="p-10 bg-white border-4 border-gray-950 rounded-[2rem] shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] space-y-8 flex-grow flex flex-col justify-between">
                              <div className="border-b border-gray-100 pb-4">
                                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Interactive Intake Form</p>
                              </div>
                              <p className="text-xs font-bold text-gray-400">Loading form content...</p>
                            </div>
                          )}

                          {lastUserFacingNode.data.type === 'auth' && (
                            <div className="p-10 bg-white border-4 border-gray-950 rounded-[2rem] shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] space-y-6 flex-grow flex flex-col justify-center">
                              <p className="text-xs text-center font-bold text-gray-400">Redirecting through security credentials...</p>
                            </div>
                          )}


                        </div>
                      ) : (
                        /* Standard Service Center view if no previous UI is cached */
                        <div className="p-12 bg-white border-4 border-gray-950 rounded-[2.5rem] shadow-[10px_10px_0px_0px_rgba(0,0,0,1)] flex-grow flex flex-col items-center justify-center text-center space-y-6">
                          <div className="w-20 h-20 bg-blue-50 rounded-2xl border-2 border-gray-950 flex items-center justify-center text-white shadow-md">
                            <Loader2 size={36} className="text-[#0003a4] animate-spin" />
                          </div>
                          <div className="space-y-2">
                            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-[#0003a4] bg-blue-50 px-3 py-1.5 rounded-full">Background Process Initiated</span>
                            <h3 className="text-2xl font-black text-gray-955 leading-none mt-2">Connecting to Portal...</h3>
                            <p className="text-xs text-gray-500 font-bold max-w-md mx-auto leading-relaxed">
                              Evaluating starting flowchart nodes. System is establishing database links and security variables.
                            </p>
                          </div>
                        </div>
                      )}

                      {/* Display full screen Citizen themed error or a beautiful background processing spinner overlay */}
                      {error ? (
                        <div className="absolute inset-0 bg-red-50 border-4 border-red-500 z-50 flex flex-col items-center justify-center p-10 text-center rounded-[2rem] shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] animate-fade-in animate-duration-300">
                          <div className="w-20 h-20 bg-red-105 border-4 border-red-500 text-red-655 rounded-full flex items-center justify-center mb-6">
                            <AlertCircle size={40} className="stroke-[2.5]" />
                          </div>
                          <h4 className="text-2xl font-black text-red-950 uppercase tracking-tight">System Connection Outage</h4>
                          <p className="text-xs text-red-700/90 font-bold mt-2 max-w-md leading-relaxed font-sans">
                            {error}
                          </p>
                          <div className="flex gap-4 mt-8">
                            <button
                              onClick={() => {
                                setError(null);
                              }}
                              className="px-6 h-12 bg-[#0003a4] hover:bg-blue-800 text-white font-black text-xs uppercase tracking-wider rounded-xl border-2 border-gray-950 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:translate-y-0.5 active:shadow-none transition-all cursor-pointer"
                            >
                              Retry Action
                            </button>
                            <button
                              onClick={() => {
                                setError(null);
                                nextPreviewStep();
                              }}
                              className="px-6 h-12 bg-white hover:bg-gray-50 text-gray-800 font-black text-xs uppercase tracking-wider rounded-xl border-2 border-gray-950 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:translate-y-0.5 active:shadow-none transition-all cursor-pointer"
                            >
                              Bypass Failure
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="absolute inset-0 bg-white/70 backdrop-blur-[1.5px] z-50 flex flex-col items-center justify-center p-10 text-center rounded-[2rem]">
                          <div className="p-5 bg-white border-4 border-gray-950 rounded-[2rem] shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] flex items-center justify-center mb-6">
                            <Loader2 className="animate-spin text-[#0003a4]" size={36} strokeWidth={3} />
                          </div>
                          <h4 className="text-2xl font-black text-gray-900 uppercase tracking-tight font-sans">Processing Request</h4>
                          <p className="text-xs text-gray-500 font-bold mt-2 max-w-md leading-relaxed font-sans mt-2">
                            Securing municipal handshake, evaluating validations, and synchronizing datastores. Please stand by.
                          </p>
                          
                          {/* Dynamic transaction monitor */}
                          <div className="mt-8 px-5 py-2.5 bg-blue-50 border-2 border-blue-150 rounded-2xl text-[10px] font-mono text-[#0003a4] font-black uppercase tracking-widest flex items-center gap-2 shadow-sm">
                            <span className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-ping" />
                            Running Task: {activeNode.data.label}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* RIGHT: DEDICATED DEV & PAYLOAD CONSOLE SIDEBAR (Compact, packed, sleek, developer cockpit) */}
      <motion.div 
        animate={{ width: isSidebarCollapsed ? 0 : 440 }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        className="border-l-4 border-gray-950 bg-slate-900 text-slate-100 flex flex-col h-full shrink-0 shadow-[-10px_0px_30px_rgba(0,0,0,0.3)] overflow-hidden"
      >
        <div className="w-[440px] h-full flex flex-col">
          {/* Sidebar Header Console */}
          <div className="p-6 border-b-2 border-slate-800 bg-slate-950 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded bg-amber-500 flex items-center justify-center text-slate-950">
                <Terminal size={18} className="stroke-[3]" />
              </div>
              <div>
                <h3 className="text-xs font-black uppercase tracking-widest text-slate-100 leading-none">Simulation Console</h3>
                <p className="text-[8px] font-bold text-amber-400 uppercase tracking-widest mt-1">LOGIC RUNTIME & VARIABLE INSPECTOR</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsSidebarCollapsed(true)}
                title="Collapse Console"
                className="p-2 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white rounded-xl transition-all cursor-pointer"
              >
                <Eye size={16} className="stroke-[3]" />
              </button>
              <button 
                onClick={stopPreview}
                title="Stop Simulator"
                className="p-2 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white rounded-xl transition-all cursor-pointer"
              >
                <X size={16} className="stroke-[3]" />
              </button>
            </div>
          </div>

        {/* Sidebar Body Content (Scrollable Area) */}
        <div className="flex-grow overflow-y-auto p-6 space-y-6">

          {/* SIMULATION TRACE PATH STATUS METRICS */}
          <div className="grid grid-cols-2 gap-3 shrink-0">
            <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl space-y-1">
              <span className="text-[8px] font-black uppercase text-slate-500 tracking-wider">Trace Target</span>
              <div className="text-xs font-mono font-black text-amber-400 truncate">
                {activeNode ? `#${activeNode.id}` : 'Flow Ended'}
              </div>
            </div>
            <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl space-y-1">
              <span className="text-[8px] font-black uppercase text-slate-500 tracking-wider">Execution Class</span>
              <div className="text-xs font-mono font-black text-blue-400 uppercase">
                {activeNode ? activeNode.data.type : 'N/A'}
              </div>
            </div>
          </div>

          {/* ACTIVE TRIGGER CONTROL ENGINE (Sticky/Prominent step executor) */}
          {activeNode && (
            <div className="p-5 bg-slate-950 border border-slate-800 rounded-2xl space-y-4 shadow-inner">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Active Step Trigger</span>
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-pulse border-2 border-slate-900" />
              </div>

              <div>
                <span className="text-[9px] font-semibold text-slate-500 uppercase">Interactive State</span>
                <h4 className="text-sm font-black text-slate-100 font-sans tracking-tight">
                  {activeNode.data.label}
                </h4>
              </div>

              {/* Progress CTA Button */}
              <button 
                disabled={isLoading}
                onClick={handleAction}
                className={cn(
                  "w-full h-14 flex items-center justify-center gap-3 rounded-2xl font-black uppercase tracking-wider text-xs transition-all border-2 border-slate-950",
                  isLoading 
                    ? "bg-slate-800 text-slate-500 cursor-not-allowed border-slate-850" 
                    : "bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-[4px_4px_0px_0px_rgba(255,255,255,0.15)] active:translate-x-0.5 active:translate-y-0.5"
                )}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="animate-spin" size={20} />
                    Processing...
                  </>
                ) : (
                  <>
                    Trigger Next Step
                    <ArrowRight size={18} className="stroke-[3]" />
                  </>
                )}
              </button>

              {/* Specific failure limits error trigger */}
              {error && (
                <div className="p-3 bg-red-950/50 border border-red-850 rounded-xl text-red-200 text-[11px] font-bold flex gap-2 items-start">
                  <AlertCircle size={14} className="text-red-400 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}
            </div>
          )}

          {/* PIPELINE ROUTE LOGS AND DECISION EVALUATIONS */}
          {activeNode && activeNode.data.type === 'decision' && (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <GitBranch size={16} className="text-amber-500" />
                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Branch Route Validation Trail</h4>
              </div>
              <p className="text-[10px] text-slate-400 leading-normal">
                Real-time flowchart decisions evaluate current simulation input parameters. Edit values below to swap destinations instantly.
              </p>

              <div className="space-y-3">
                {decisionEvaluations.map((evalObj, idx) => (
                  <div 
                    key={evalObj.edgeId} 
                    className={cn(
                      "p-3.5 border-2 rounded-2xl flex flex-col gap-2 transition-all",
                      evalObj.success 
                        ? "bg-white text-slate-950 border-amber-500 ring-2 ring-amber-500/20" 
                        : "bg-slate-950/70 text-slate-400 border-slate-800"
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <span className={cn(
                        "text-[9px] font-black uppercase tracking-wider",
                        evalObj.success ? "text-amber-950" : "text-slate-500"
                      )}>
                        Destination: <span className="underline">{evalObj.targetLabel}</span>
                      </span>
                      <span className={cn(
                        "text-[8px] font-black uppercase px-1.5 py-0.5 rounded border border-dashed",
                        evalObj.success 
                          ? "bg-emerald-100 border-emerald-500 text-emerald-800 animate-pulse" 
                          : "bg-slate-900 border-slate-700 text-slate-500"
                      )}>
                        {evalObj.success ? "Active Path" : "Rejected"}
                      </span>
                    </div>

                    <div className={cn(
                      "font-mono text-[10px] px-2 py-1.5 rounded tracking-tight",
                      evalObj.success ? "bg-amber-100/50 border border-amber-300 text-amber-900" : "bg-slate-905 border border-slate-800 text-slate-500"
                    )}>
                      {evalObj.mathExpr}
                    </div>
                    {evalObj.isDefault && (
                      <span className="text-[8px] font-bold text-slate-500 italic">
                        Acts as "Else" fallback route.
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ACTIVE SIMULATION PLAYLOAD DICTIONARY (Captures Intake Form Inputs) */}
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <div className="flex items-center gap-2">
                <Sliders size={15} className="text-amber-500" />
                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Captured Form Payloads</h4>
              </div>
              <button 
                onClick={() => {
                  useStore.getState().clearSimulationPayload();
                  setLogs((prev) => [{
                    id: Math.random().toString(),
                    timestamp: new Date().toLocaleTimeString(),
                    nodeName: 'Payload Console',
                    nodeType: 'system',
                    status: 'warn',
                    message: "Purged all active session payload attributes."
                  }, ...prev]);
                }}
                disabled={Object.keys(simulationPayload).length === 0}
                className="text-[9px] font-bold text-slate-500 hover:text-red-400 hover:underline transition-all disabled:opacity-30 disabled:no-underline"
              >
                Clear Payloads
              </button>
            </div>
            <p className="text-[10px] text-slate-450 leading-normal">
              These inputs map active client credentials during trace steps. Live-edit values to enforce loop validation blocks or reroutes:
            </p>

            <div className="space-y-3 bg-slate-950 border border-slate-800 p-4 rounded-2xl">
              {Object.keys(simulationPayload).length > 0 ? (
                Object.entries(simulationPayload).map(([key, value]) => (
                  <div key={key} className="flex flex-col gap-1.5 border-b border-slate-900 pb-3 last:border-0 last:pb-0">
                    <span className="text-[9px] font-black font-mono text-amber-400">"{key}"</span>
                    <input
                      type="text"
                      value={value}
                      onChange={(e) => updateSimulationPayload({ [key]: e.target.value })}
                      className="w-full px-3 py-1.5 bg-slate-900 border border-slate-850 hover:border-slate-700 focus:border-amber-500 rounded font-black font-mono text-xs text-slate-200 outline-none transition-colors"
                      placeholder="Enter value..."
                    />
                  </div>
                ))
              ) : (
                <div className="text-[10px] text-slate-500 italic text-center py-6">
                  No active payload properties stored. Submit interactive intake form fields inside portal pages to capture attributes.
                </div>
              )}
            </div>
          </div>

          {/* GLOBAL VARIABLE CONTEXT STORE (Session database state) */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
              <Key size={14} className="text-blue-400" />
              <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Global Session Context</h4>
            </div>
            <p className="text-[10px] text-slate-450 leading-normal font-sans">
              Global system values used in text syntax variables (like <span className="font-mono text-emerald-400">{"{{department_id}}"}</span>) or route gates:
            </p>

            <div className="space-y-3">
              {globalVariables.map(v => (
                <div key={v.id} className="p-3.5 bg-slate-950 border border-slate-850 hover:border-slate-800 rounded-xl space-y-2 transition-all">
                  <div className="flex items-center justify-between">
                    <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400 font-mono">🔑 {v.key}</span>
                  </div>
                  <input 
                    type="text"
                    value={v.value}
                    onChange={(e) => updateGlobalVariable(v.id, { value: e.target.value })}
                    className="w-full px-3 py-1.5 bg-slate-900 border border-slate-850 hover:border-slate-700 text-xs font-bold text-blue-300 font-mono focus:border-blue-500 rounded outline-none"
                  />
                </div>
              ))}

              {globalVariables.length === 0 && (
                <div className="text-[10px] text-slate-500 italic text-center py-6 bg-slate-950 rounded-xl">
                  No global session parameters mapped.
                </div>
              )}
            </div>
          </div>

          {/* SIMULATION TELEMETRY ACTIVITY LOG (Incremental trace audit history) */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
              <Activity size={14} className="text-slate-400" />
              <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Audit Tracer Log</h4>
            </div>
            <div className="space-y-1.5 font-mono text-[10px] text-slate-400 max-h-[160px] overflow-y-auto pr-1 bg-slate-950 p-3 rounded-xl border border-slate-850">
              {logs.map((log) => (
                <div key={log.id} className="py-1 border-b border-slate-900 last:border-0 leading-normal flex gap-1 items-start">
                  <span className="text-slate-650 shrink-0 font-light">[{log.timestamp}]</span>
                  <span className={cn(
                    "font-bold shrink-0",
                    log.status === 'success' ? 'text-emerald-500' :
                    log.status === 'error' ? 'text-red-400' :
                    log.status === 'warn' ? 'text-amber-400' : 'text-blue-400'
                  )}>
                    [{log.nodeType.toUpperCase()}]
                  </span>
                  <span>{log.message}</span>
                </div>
              ))}
              {logs.length === 0 && (
                <div className="text-center py-4 text-slate-600 italic">
                  Awaiting simulation execution...
                </div>
              )}
            </div>
          </div>

        </div>

        {/* Sidebar Status Info Footer */}
        <div className="p-4 bg-slate-950 border-t-2 border-slate-800 flex items-center justify-between text-[9px] text-slate-500 uppercase tracking-widest font-mono shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
            <span>Trace Client active</span>
          </div>
          <span>Mode: Sandbox API</span>
        </div>

        </div>
      </motion.div>

    </div>
  );
};

export default PrototypeViewer;
