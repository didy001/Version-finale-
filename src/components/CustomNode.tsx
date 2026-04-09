import React, { memo } from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import { Settings, ArrowRight, Activity, Package, Wrench, Target, Zap, TrendingUp, ShieldCheck, MessageSquare, Share2, Brain } from 'lucide-react';
import { motion } from 'motion/react';

export type ModuleType = 'product' | 'content' | 'platform' | 'ads' | 'shopify' | 'automation' | 'data' | 'custom';

export type ModuleData = {
  name: string;
  type: ModuleType;
  input: string;
  process: string;
  output: string;
  kpi: string;
  tool: string;
  level: number;
  is_autonomous?: boolean;
  data_history: { timestamp: string; value: number }[];
};

const CustomNode = ({ data, selected }: NodeProps<ModuleData>) => {
  const isEvolved = data.level > 1;
  const levelColor = data.level > 5 ? 'text-yellow-400' : data.level > 2 ? 'text-blue-400' : 'text-white/40';

  return (
    <motion.div 
      initial={false}
      animate={{ 
        scale: selected ? 1.02 : 1,
        borderColor: selected ? '#3b82f6' : 'rgba(255, 255, 255, 0.1)',
        backgroundColor: selected ? 'rgba(59, 130, 246, 0.05)' : 'rgba(10, 10, 10, 0.8)'
      }}
      className={`px-5 py-4 border-2 backdrop-blur-md transition-all relative overflow-hidden min-w-[200px] ${selected ? 'shadow-[0_0_20px_rgba(59,130,246,0.2)]' : ''}`}
    >
      {/* Hardware Tag Style */}
      <div className="absolute top-0 left-0 w-1 h-full bg-white/5" />
      {selected && <div className="absolute top-0 left-0 w-1 h-full bg-blue-500 shadow-[0_0_10px_#3b82f6]" />}

      {isEvolved && (
        <motion.div 
          animate={{ opacity: [0.3, 0.6, 0.3] }}
          transition={{ duration: 3, repeat: Infinity }}
          className="absolute inset-0 bg-blue-500/[0.02] pointer-events-none"
        />
      )}

      <Handle 
        type="target" 
        position={Position.Left} 
        className="!w-2 !h-2 !bg-blue-500 !border-none !left-[-5px] shadow-[0_0_5px_#3b82f6]" 
      />
      
      <div className="flex items-center justify-between mb-4 pb-3 border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className={`p-1.5 border border-white/10 ${isEvolved ? 'text-blue-400' : 'text-white/20'}`}>
            {data.type === 'product' ? <Package size={14} /> :
             data.type === 'content' ? <MessageSquare size={14} /> :
             data.type === 'platform' ? <Share2 size={14} /> :
             data.type === 'ads' ? <Target size={14} /> :
             data.type === 'shopify' ? <Package size={14} /> :
             data.type === 'automation' ? <Zap size={14} /> :
             <Settings size={14} />}
          </div>
          <span className="font-display text-[11px] font-bold uppercase tracking-tight text-white">{data.name || 'UNNAMED_NODE'}</span>
        </div>
        <div className={`font-mono text-[9px] font-bold ${levelColor}`}>
          LVL_{data.level || 1}
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex flex-col gap-1">
          <span className="mono-label !text-[8px]">Input_Stream</span>
          <p className="text-[10px] text-white/60 font-sans line-clamp-1">{data.input || 'NULL'}</p>
        </div>
        
        <div className="flex flex-col gap-1">
          <span className="mono-label !text-[8px]">Neural_Process</span>
          <p className="text-[10px] text-blue-400/80 font-mono line-clamp-1 italic">{data.process || 'IDLE'}</p>
        </div>

        <div className="grid grid-cols-2 gap-4 mt-4 pt-3 border-t border-white/5">
          <div className="flex flex-col gap-1">
            <span className="mono-label !text-[7px]">KPI_Metric</span>
            <span className="text-[9px] font-bold text-white/40 truncate">{data.kpi || 'N/A'}</span>
          </div>
          <div className="flex flex-col gap-1">
            <span className="mono-label !text-[7px]">Bridge_Tool</span>
            <span className="text-[9px] font-bold text-white/40 truncate">{data.tool || 'N/A'}</span>
          </div>
        </div>
      </div>

      <Handle 
        type="source" 
        position={Position.Right} 
        className="!w-2 !h-2 !bg-blue-500 !border-none !right-[-5px] shadow-[0_0_5px_#3b82f6]" 
      />
    </motion.div>
  );
};

export default memo(CustomNode);
