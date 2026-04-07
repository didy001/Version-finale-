import React, { memo } from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import { Settings, ArrowRight, Activity, Package, Wrench, Target, Zap, TrendingUp, ShieldCheck } from 'lucide-react';
import { motion } from 'motion/react';

export type ModuleType = 'ads' | 'shopify' | 'automation' | 'data' | 'custom';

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
  const levelColor = data.level > 5 ? 'text-yellow-500' : data.level > 2 ? 'text-blue-500' : 'text-gray-400';
  const isEvolved = data.level > 1;

  return (
    <motion.div 
      initial={false}
      animate={{ 
        scale: selected ? 1.05 : 1,
        boxShadow: isEvolved 
          ? `0 0 ${data.level * 5}px rgba(59, 130, 246, ${Math.min(0.5, data.level * 0.1)})` 
          : '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
        borderColor: selected ? '#3b82f6' : isEvolved ? '#93c5fd' : '#e5e7eb'
      }}
      className={`px-4 py-3 rounded-lg bg-white border-2 transition-all relative overflow-hidden ${selected ? 'ring-2 ring-blue-200' : ''}`}
    >
      {isEvolved && (
        <motion.div 
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="absolute top-0 right-0 p-1 bg-blue-500 text-white rounded-bl-lg z-10"
        >
          <Zap size={10} />
        </motion.div>
      )}

      {isEvolved && (
        <motion.div 
          className="absolute inset-0 bg-blue-50/30 pointer-events-none"
          animate={{ opacity: [0, 0.2, 0] }}
          transition={{ duration: 3, repeat: Infinity }}
        />
      )}

      <Handle type="target" position={Position.Left} className="w-3 h-3 bg-blue-500 border-2 border-white" />
      
      <div className="flex items-center justify-between mb-3 pb-2 border-b border-gray-100">
        <div className="flex items-center gap-2">
          <div className={`p-1.5 rounded-md ${isEvolved ? 'bg-blue-100' : 'bg-gray-100'}`}>
            {data.type === 'ads' ? <Target className="w-4 h-4 text-red-500" /> :
             data.type === 'shopify' ? <Package className="w-4 h-4 text-green-500" /> :
             data.type === 'automation' ? <Zap className="w-4 h-4 text-yellow-500" /> :
             <Settings className="w-4 h-4 text-blue-600" />}
          </div>
          <span className="font-bold text-gray-800 text-sm uppercase tracking-wider">{data.name || 'Nouveau Module'}</span>
        </div>
        <div className={`flex items-center gap-1 text-[10px] font-black ${levelColor}`}>
          LVL {data.level || 1}
        </div>
      </div>

      <div className="space-y-2 text-[10px]">
        <div className="flex items-start gap-2">
          <ArrowRight className="w-3 h-3 text-green-500 mt-0.5 shrink-0" />
          <div>
            <span className="text-gray-400 font-semibold uppercase">Input:</span>
            <p className="text-gray-700 line-clamp-1">{data.input || '-'}</p>
          </div>
        </div>
        
        <div className="flex items-start gap-2">
          <Activity className="w-3 h-3 text-orange-500 mt-0.5 shrink-0" />
          <div>
            <span className="text-gray-400 font-semibold uppercase">Process:</span>
            <p className="text-gray-700 line-clamp-1 italic">{data.process || '-'}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 mt-2 pt-2 border-t border-gray-50">
          <div className="flex items-center gap-1">
            <TrendingUp className="w-3 h-3 text-blue-500 shrink-0" />
            <span className="text-gray-600 font-medium truncate">{data.kpi || 'KPI'}</span>
          </div>
          <div className="flex items-center gap-1">
            <ShieldCheck className="w-3 h-3 text-gray-500 shrink-0" />
            <span className="text-gray-600 font-medium truncate">{data.tool || 'Outil'}</span>
          </div>
        </div>
      </div>

      <Handle type="source" position={Position.Right} className="w-3 h-3 bg-blue-500 border-2 border-white" />
    </motion.div>
  );
};

export default memo(CustomNode);
