import React, { memo } from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';
import { 
  FileText, 
  Database, 
  Lock, 
  Globe, 
  Bell, 
  GitBranch, 
  Layout, 
  CheckCircle2, 
  AlertCircle,
  CreditCard
} from 'lucide-react';
import { useStore } from '../../store/useStore';
import { AppNode } from '../../types';
import { cn } from '../../lib/utils';

const iconMap = {
  page: Layout,
  form: FileText,
  auth: Lock,
  payment: CreditCard,
  api: Globe,
  decision: GitBranch,
  database: Database,
  notification: Bell,
  'pattern-root': GitBranch,
};

const colorMap = {
  page: 'border-blue-500 bg-blue-50',
  form: 'border-indigo-500 bg-indigo-50',
  auth: 'border-gray-500 bg-gray-50',
  payment: 'border-rose-500 bg-rose-50',
  api: 'border-emerald-500 bg-emerald-50',
  decision: 'border-amber-500 bg-amber-50',
  database: 'border-slate-500 bg-slate-50',
  notification: 'border-purple-500 bg-purple-50',
  'pattern-root': 'border-pink-500 bg-pink-50',
};

const ServiceNode = ({ data, selected }: NodeProps<AppNode>) => {
  const Icon = iconMap[data.type] || Globe;
  const colors = colorMap[data.type] || 'border-gray-500 bg-gray-50';
  const { globalVariables } = useStore();

  const isDecision = data.type === 'decision';

  if (isDecision) {
    return (
      <div className="relative w-36 h-36 flex items-center justify-center group select-none">
        {/* Top Handles */}
        <Handle 
          type="target" 
          position={Position.Top} 
          id="top-target"
          className="w-2.5 h-2.5 bg-gray-950 border border-white z-20 pointer-events-auto hover:scale-125 transition-transform" 
          style={{ left: '40%' }}
          title="Inbound (Top)"
        />
        <Handle 
          type="source" 
          position={Position.Top} 
          id="top-source"
          className="w-2.5 h-2.5 bg-amber-600 border border-white z-20 pointer-events-auto hover:scale-125 transition-transform" 
          style={{ left: '60%' }}
          title="Outbound (Top)"
        />

        {/* Bottom Handles */}
        <Handle 
          type="target" 
          position={Position.Bottom} 
          id="bottom-target"
          className="w-2.5 h-2.5 bg-gray-950 border border-white z-20 pointer-events-auto hover:scale-125 transition-transform" 
          style={{ left: '40%' }}
          title="Inbound (Bottom)"
        />
        <Handle 
          type="source" 
          position={Position.Bottom} 
          id="bottom-source"
          className="w-2.5 h-2.5 bg-amber-600 border border-white z-20 pointer-events-auto hover:scale-125 transition-transform" 
          style={{ left: '60%' }}
          title="Outbound (Bottom)"
        />

        {/* Left Handles */}
        <Handle 
          type="target" 
          position={Position.Left} 
          id="left-target"
          className="w-2.5 h-2.5 bg-gray-950 border border-white z-20 pointer-events-auto hover:scale-125 transition-transform" 
          style={{ top: '40%' }}
          title="Inbound (Left)"
        />
        <Handle 
          type="source" 
          position={Position.Left} 
          id="left-source"
          className="w-2.5 h-2.5 bg-amber-600 border border-white z-20 pointer-events-auto hover:scale-125 transition-transform" 
          style={{ top: '60%' }}
          title="Outbound (Left)"
        />

        {/* Right Handles */}
        <Handle 
          type="target" 
          position={Position.Right} 
          id="right-target"
          className="w-2.5 h-2.5 bg-gray-950 border border-white z-20 pointer-events-auto hover:scale-125 transition-transform" 
          style={{ top: '40%' }}
          title="Inbound (Right)"
        />
        <Handle 
          type="source" 
          position={Position.Right} 
          id="right-source"
          className="w-2.5 h-2.5 bg-amber-600 border border-white z-20 pointer-events-auto hover:scale-125 transition-transform" 
          style={{ top: '60%' }}
          title="Outbound (Right)"
        />

        {/* Rotated Diamond Base */}
        <div className={cn(
          'absolute inset-2 rotate-45 border-3 border-gray-900 bg-amber-50 rounded-2xl shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] transition-all duration-200',
          selected ? 'ring-4 ring-amber-100 border-[#0003a4] scale-105 shadow-none' : 'group-hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]'
        )} />

        {/* Unrotated Content Overlay */}
        <div className="relative z-10 flex flex-col items-center text-center p-2 mt-0 max-w-[100px]">
          <div className="p-1.5 rounded-lg border-2 border-gray-900 bg-amber-200 text-gray-900 mb-1 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
            <Icon size={14} className="text-gray-900 stroke-[3]" />
          </div>
          <span className="text-[7px] font-black text-amber-700 uppercase tracking-wider mb-0.5">Route</span>
          <span className="text-[10px] font-black text-gray-900 leading-tight truncate w-[90px]" title={data.label}>
            {data.label}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className={cn(
      'px-4 py-3 rounded-2xl border-3 border-gray-900 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all min-w-[170px] bg-white group',
      selected ? 'ring-4 ring-blue-100 border-[#0003a4] scale-105' : 'hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]'
    )}>
      {/* Top handles */}
      <Handle 
        type="target" 
        position={Position.Top} 
        id="top-target"
        className="w-2.5 h-2.5 bg-gray-950 border border-white hover:scale-125 transition-transform" 
        style={{ left: '40%' }}
        title="Inbound (Top)"
      />
      <Handle 
        type="source" 
        position={Position.Top} 
        id="top-source"
        className="w-2.5 h-2.5 bg-blue-900 border border-white hover:scale-125 transition-transform" 
        style={{ left: '60%' }}
        title="Outbound (Top)"
      />

      {/* Bottom handles */}
      <Handle 
        type="target" 
        position={Position.Bottom} 
        id="bottom-target"
        className="w-2.5 h-2.5 bg-gray-950 border border-white hover:scale-125 transition-transform" 
        style={{ left: '40%' }}
        title="Inbound (Bottom)"
      />
      <Handle 
        type="source" 
        position={Position.Bottom} 
        id="bottom-source"
        className="w-2.5 h-2.5 bg-blue-900 border border-white hover:scale-125 transition-transform" 
        style={{ left: '60%' }}
        title="Outbound (Bottom)"
      />

      {/* Left handles */}
      <Handle 
        type="target" 
        position={Position.Left} 
        id="left-target"
        className="w-2.5 h-2.5 bg-gray-950 border border-white hover:scale-125 transition-transform" 
        style={{ top: '40%' }}
        title="Inbound (Left)"
      />
      <Handle 
        type="source" 
        position={Position.Left} 
        id="left-source"
        className="w-2.5 h-2.5 bg-blue-900 border border-white hover:scale-125 transition-transform" 
        style={{ top: '60%' }}
        title="Outbound (Left)"
      />

      {/* Right handles */}
      <Handle 
        type="target" 
        position={Position.Right} 
        id="right-target"
        className="w-2.5 h-2.5 bg-gray-950 border border-white hover:scale-125 transition-transform" 
        style={{ top: '40%' }}
        title="Inbound (Right)"
      />
      <Handle 
        type="source" 
        position={Position.Right} 
        id="right-source"
        className="w-2.5 h-2.5 bg-blue-900 border border-white hover:scale-125 transition-transform" 
        style={{ top: '60%' }}
        title="Outbound (Right)"
      />
      
      <div className="flex items-center gap-3">
        <div className={cn('p-2.5 rounded-xl border-2 border-gray-900 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]', colors.split(' ')[0].replace('border-', 'bg-').replace('500', '100'))}>
          <Icon size={16} className="text-gray-900" />
        </div>
        <div className="flex flex-col">
          <span className="text-[8px] font-black text-gray-400 uppercase tracking-widest">{data.type}</span>
          <span className="text-xs font-black text-gray-900 truncate max-w-[100px]">{data.label}</span>
        </div>
      </div>

      {globalVariables && globalVariables.length > 0 && (
        <div className="mt-2.5 pt-2 border-t border-dashed border-gray-200 flex flex-wrap gap-1 max-w-[140px]">
          {globalVariables.slice(0, 3).map(v => (
            <span key={v.id} className="text-[6.5px] font-mono font-black uppercase bg-slate-50 text-slate-500 px-1 py-0.5 rounded border border-slate-200 whitespace-nowrap">
              🌐 {v.key}
            </span>
          ))}
          {globalVariables.length > 3 && (
            <span className="text-[6.5px] font-mono font-black uppercase bg-slate-50 text-slate-400 px-1 py-0.5 rounded border border-slate-200">
              +{globalVariables.length - 3}
            </span>
          )}
        </div>
      )}
    </div>
  );
};

export default memo(ServiceNode);
