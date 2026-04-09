import React, { useState, useCallback, useEffect, useRef } from 'react';
import ReactFlow, {
  addEdge,
  Background,
  Controls,
  Connection,
  Edge,
  Node,
  useNodesState,
  useEdgesState,
  Panel,
  MarkerType,
} from 'reactflow';
import 'reactflow/dist/style.css';
import axios from 'axios';
import { Zap, Brain, ShieldCheck, Target, Trash2, Globe, Cpu, Activity } from 'lucide-react';
import { Toaster, toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';

import CustomNode, { ModuleData, ModuleType } from './components/CustomNode';
import CustomEdge from './components/CustomEdge';
import Sidebar from './components/Sidebar';
import { StrategicDashboard } from './components/StrategicDashboard';
import { SovereignCommand } from './components/SovereignCommand';
import { getProactiveStrategy } from './services/geminiService';
import { useSession } from './contexts/SessionContext';

const nodeTypes = {
  custom: CustomNode,
};

const edgeTypes = {
  custom: CustomEdge,
};

const initialNodes: Node[] = [];
const initialEdges: Edge[] = [];

export default function App() {
  const { activeSession } = useSession();
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [selectedEdgeId, setSelectedEdgeId] = useState<string | null>(null);
  const [logs, setLogs] = useState<any[]>([]);
  const [systemStatus, setSystemStatus] = useState<any>(null);
  const [showStrategic, setShowStrategic] = useState(false);
  const [viewMode, setViewMode] = useState<'neural' | 'sovereign'>('sovereign');
  const [strategicPulse, setStrategicPulse] = useState<any>(null);
  const reactFlowWrapper = useRef<HTMLDivElement>(null);

  // Load logs
  const fetchLogs = useCallback(async () => {
    try {
      const res = await axios.get('/api/logs', { params: { session_id: activeSession?.id } });
      setLogs(res.data);
    } catch (error) {
      console.error("Error loading logs:", error);
    }
  }, [activeSession]);

  // Load system status
  const fetchStatus = useCallback(async () => {
    try {
      const res = await axios.get('/api/system/status', { params: { session_id: activeSession?.id } });
      setSystemStatus(res.data);
    } catch (error) {
      console.error("Error loading status:", error);
    }
  }, [activeSession]);

  // Load data from API
  const fetchData = useCallback(async () => {
    try {
      const [modulesRes, connectionsRes] = await Promise.all([
        axios.get('/api/modules', { params: { session_id: activeSession?.id } }),
        axios.get('/api/connections', { params: { session_id: activeSession?.id } })
      ]);
      
      const loadedNodes = modulesRes.data.map((m: any) => ({
        id: m.id,
        type: 'custom',
        position: m.position,
        data: {
          name: m.name,
          type: m.type || 'custom',
          input: m.input,
          process: m.process,
          output: m.output,
          kpi: m.kpi,
          tool: m.tool,
          level: m.level || 1,
          is_autonomous: !!m.is_autonomous,
          data_history: m.data_history || []
        }
      }));

      const loadedEdges = connectionsRes.data.map((c: any) => ({
        ...c,
        type: 'custom',
        animated: true,
        markerEnd: { type: MarkerType.ArrowClosed, color: '#3b82f6' },
      }));

      setNodes(loadedNodes);
      setEdges(loadedEdges);
    } catch (error) {
      console.error("Error loading data:", error);
    }
  }, [setNodes, setEdges]);

  useEffect(() => {
    fetchData();
    fetchLogs();
    fetchStatus();
    
    // Proactive Strategy Pulse every 60 seconds
    const pulseInterval = setInterval(async () => {
      const strategy = await getProactiveStrategy();
      if (strategy && strategy.title) {
        setStrategicPulse(strategy);
        toast.info(`Raphael a identifié un levier : ${strategy.title}`, {
          icon: <Brain className="text-purple-400" />,
          duration: 10000
        });
      }
    }, 60000);

    const interval = setInterval(() => {
      fetchLogs();
      fetchStatus();
    }, 5000);
    return () => {
      clearInterval(interval);
      clearInterval(pulseInterval);
    };
  }, [fetchData, fetchLogs, fetchStatus]);

  const onConnect = useCallback(
    (params: Connection) => setEdges((eds) => addEdge({ 
      ...params, 
      type: 'custom',
      animated: true, 
      markerEnd: { type: MarkerType.ArrowClosed, color: '#3b82f6' },
      data: { trigger: { type: 'webhook', url: '', method: 'POST', payload: {} } }
    }, eds)),
    [setEdges]
  );

  const onNodeClick = useCallback((_: React.MouseEvent, node: Node) => {
    setSelectedNodeId(node.id);
    setSelectedEdgeId(null);
  }, []);

  const onEdgeClick = useCallback((_: React.MouseEvent, edge: Edge) => {
    setSelectedEdgeId(edge.id);
    setSelectedNodeId(null);
  }, []);

  const onPaneClick = useCallback(() => {
    setSelectedNodeId(null);
    setSelectedEdgeId(null);
  }, []);

  const onAddNode = useCallback((type: ModuleType) => {
    const id = Date.now().toString();
    const newNode: Node = {
      id,
      type: 'custom',
      position: { x: Math.random() * 400, y: Math.random() * 400 },
      data: {
        name: type.toUpperCase(),
        type,
        input: '',
        process: 'Initial state',
        output: '',
        kpi: 'Performance',
        tool: 'Standard',
        level: 1,
        is_autonomous: false,
        data_history: []
      },
    };
    setNodes((nds) => nds.concat(newNode));
    setSelectedNodeId(id);
    
    // Persist immediately to avoid 404 on optimization
    axios.post('/api/modules', {
      id,
      position: newNode.position,
      session_id: activeSession?.id || 'default',
      ...newNode.data
    });
  }, [setNodes, activeSession]);

  const onUpdateNode = useCallback((id: string, newData: Partial<ModuleData>) => {
    setNodes((nds) =>
      nds.map((node) => {
        if (node.id === id) {
          return { ...node, data: { ...node.data, ...newData } };
        }
        return node;
      })
    );
  }, [setNodes]);

  const onDeleteNode = useCallback((id: string) => {
    setNodes((nds) => nds.filter((n) => n.id !== id));
    setEdges((eds) => eds.filter((e) => e.source !== id && e.target !== id));
    setSelectedNodeId(null);
    axios.delete(`/api/modules/${id}`);
  }, [setNodes, setEdges]);

  const onDuplicateNode = useCallback((id: string) => {
    const nodeToDuplicate = nodes.find((n) => n.id === id);
    if (!nodeToDuplicate) return;

    const newId = `${Date.now()}`;
    const newNode: Node = {
      ...nodeToDuplicate,
      id: newId,
      position: { x: nodeToDuplicate.position.x + 50, y: nodeToDuplicate.position.y + 50 },
      selected: false,
    };
    setNodes((nds) => nds.concat(newNode));
    setSelectedNodeId(newId);
  }, [nodes, setNodes]);

  const onSave = async () => {
    try {
      const modulesToSave = nodes.map(n => ({
        id: n.id,
        position: n.position,
        session_id: activeSession?.id || 'default',
        ...n.data
      }));
      
      await Promise.all([
        axios.post('/api/connections', { edges, session_id: activeSession?.id || 'default' }),
        ...modulesToSave.map(m => axios.post('/api/modules', m))
      ]);
      
      toast.success("Système synchronisé avec la base de données.");
    } catch (error) {
      console.error("Error saving data:", error);
      toast.error("Erreur lors de la synchronisation.");
    }
  };

  const onOptimize = async (id: string, kpiValue: number) => {
    try {
      const res = await axios.post(`/api/modules/${id}/optimize`, { kpiValue });
      if (res.data.upgraded) {
        toast.success(`ÉVOLUTION ! Le module est passé au niveau ${res.data.level}`, {
          icon: <Brain className="text-blue-500" />,
          description: "La capacité de traitement a été augmentée."
        });
      } else {
        toast.info("Optimisation terminée. Pas d'évolution nécessaire.");
      }
      fetchData();
    } catch (error) {
      console.error("Optimization failed:", error);
      toast.error("Échec de l'optimisation.");
    }
  };

  const onExport = () => {
    const data = {
      modules: nodes.map(n => ({ id: n.id, position: n.position, ...n.data })),
      connections: edges
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `realiter-evo-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
  };

  const onImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const content = JSON.parse(e.target?.result as string);
        if (content.modules && content.connections) {
          await axios.post('/api/system/import', content);
          fetchData();
          alert("Système importé avec succès !");
        }
      } catch (error) {
        console.error("Error importing data:", error);
        alert("Fichier JSON invalide.");
      }
    };
    reader.readAsText(file);
  };

  const onUpdateEdge = useCallback((id: string, data: any) => {
    setEdges((eds) =>
      eds.map((e) => {
        if (e.id === id) {
          return {
            ...e,
            data: {
              ...(e.data || {}),
              ...data,
            },
          };
        }
        return e;
      })
    );
  }, [setEdges]);

  const onTriggerTest = async (edgeId: string) => {
    const edge = edges.find(e => e.id === edgeId);
    if (!edge) return;
    
    toast.promise(
      axios.post('/api/trigger', {
        sourceId: edge.source,
        targetId: edge.target,
        payload: { test: true, timestamp: new Date().toISOString() },
        triggerOverride: edge.data?.trigger // Send current frontend config for instant test
      }),
      {
        loading: 'Envoi du trigger...',
        success: (res) => {
          fetchLogs();
          return `Trigger envoyé ! Statut: ${res.data.status}`;
        },
        error: (err) => `Erreur: ${err.response?.data?.error || err.message}`
      }
    );
  };

  const selectedNode = nodes.find((n) => n.id === selectedNodeId) || null;
  const selectedEdge = edges.find((e) => e.id === selectedEdgeId) || null;

  return (
    <div className="flex h-screen w-screen bg-gray-950 overflow-hidden font-sans text-white selection:bg-blue-500/30">
      {viewMode === 'sovereign' ? (
        <div className="flex-1 relative overflow-y-auto scrollbar-hide">
          <SovereignCommand onBack={() => setViewMode('neural')} />
        </div>
      ) : (
        <div className="flex-1 relative" ref={reactFlowWrapper}>
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onNodeClick={onNodeClick}
            onEdgeClick={onEdgeClick}
            onPaneClick={onPaneClick}
            nodeTypes={nodeTypes}
            edgeTypes={edgeTypes}
            fitView
            className="bg-slate-950"
          >
            <Background color="#1e293b" gap={20} />
            <Controls />
            <Panel position="top-left" className="bg-[#0a0a0a] border border-white/10 p-6 shadow-2xl min-w-[240px]">
              <h1 className="font-display text-xl font-bold text-white tracking-tighter flex items-center gap-3">
                <Zap className="text-blue-500 w-5 h-5" />
                REALITER <span className="text-blue-500">OS</span>
              </h1>
              <p className="mono-label mt-2">Sovereign Intelligence Layer</p>
              
              <div className="flex gap-2 mt-6">
                <button 
                  onClick={() => setViewMode('sovereign')}
                  className="flex-1 py-3 border border-white/10 hover:bg-white/5 text-[10px] font-bold uppercase tracking-widest transition-all flex items-center justify-center gap-2"
                >
                  <Cpu size={12} /> Command Center
                </button>
              </div>

              {systemStatus && (
                <div className="mt-6 pt-6 border-t border-white/5 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-[10px] font-bold text-blue-400 uppercase tracking-widest">
                      <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-pulse" />
                      Raphael: {systemStatus.status}
                    </div>
                  </div>
                  <button 
                    onClick={() => setShowStrategic(true)}
                    className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white text-[10px] font-bold uppercase tracking-widest transition-all flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(59,130,246,0.3)]"
                  >
                    <Target size={12} />
                    Invoke Oracle
                  </button>
                </div>
              )}
            </Panel>

            <Panel position="bottom-left" className="w-80 max-h-48 overflow-y-auto bg-[#0a0a0a] border border-white/10 p-4 shadow-2xl m-6">
              <h3 className="mono-label text-blue-400 mb-3 flex items-center gap-2">
                <Activity size={12} />
                Neural_Logs
              </h3>
              <div className="space-y-2 font-mono text-[9px]">
                {logs.length === 0 && <p className="text-white/20 italic">Awaiting synaptic transmission...</p>}
                {logs.map((log) => (
                  <div key={log.id} className="border-l border-white/10 pl-3 py-1">
                    <span className="text-white/20">[{new Date(log.timestamp).toLocaleTimeString()}]</span>{' '}
                    <span className={`font-bold ${
                      log.type.includes('ERROR') ? 'text-red-500' : 
                      log.type === 'OPTIMIZATION' ? 'text-blue-400' : 'text-green-500'
                    }`}>
                      {log.type}
                    </span> <span className="text-white/60">{log.message}</span>
                  </div>
                ))}
              </div>
            </Panel>
          </ReactFlow>
        </div>
      )}

      {/* Strategic Pulse Overlay */}
      <AnimatePresence>
        {strategicPulse && (
          <motion.div 
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="fixed bottom-12 left-1/2 -translate-x-1/2 z-[1000] w-full max-w-2xl"
          >
            <div className="bg-[#0a0a0a] border border-blue-500/30 p-8 shadow-[0_0_50px_rgba(59,130,246,0.1)] relative overflow-hidden">
              <div className="absolute top-0 right-0 p-6 opacity-5 pointer-events-none">
                <Brain size={100} />
              </div>
              <div className="flex items-center gap-4 mb-6">
                <div className={`px-3 py-1 border text-[9px] font-bold uppercase tracking-[0.2em] ${
                  strategicPulse.urgency === 'P1' ? 'border-red-500 text-red-500 bg-red-500/5' : 
                  strategicPulse.urgency === 'P2' ? 'border-blue-500 text-blue-500 bg-blue-500/5' : 'border-white/20 text-white/40'
                }`}>
                  {strategicPulse.urgency}_PRIORITY
                </div>
                <h4 className="font-display text-xl font-bold uppercase tracking-tighter text-white">
                  {strategicPulse.title}
                </h4>
              </div>
              <p className="text-[11px] text-white/40 mb-8 leading-relaxed font-mono italic border-l border-white/10 pl-4">
                "{strategicPulse.analysis}"
              </p>
              <div className="flex items-center justify-between gap-6">
                <div className="flex-1 p-4 border border-white/5 bg-white/[0.02]">
                  <div className="mono-label !text-[8px] mb-2">Recommended_Action</div>
                  <div className="text-[11px] font-bold text-blue-400 uppercase tracking-tight">{strategicPulse.action}</div>
                </div>
                <div className="flex gap-3">
                  <button 
                    onClick={() => setStrategicPulse(null)}
                    className="px-6 py-3 border border-white/10 hover:bg-white/5 text-[10px] font-bold uppercase tracking-widest transition-all"
                  >
                    Dismiss
                  </button>
                  <button 
                    onClick={() => {
                      setShowStrategic(true);
                      setStrategicPulse(null);
                    }}
                    className="px-8 py-3 bg-blue-600 hover:bg-blue-500 text-white text-[10px] font-bold uppercase tracking-widest transition-all shadow-[0_0_20px_rgba(59,130,246,0.3)]"
                  >
                    Invoke Oracle
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <Sidebar
        selectedNode={selectedNode}
        selectedEdge={selectedEdge}
        onUpdateNode={onUpdateNode}
        onAddNode={onAddNode}
        onDeleteNode={onDeleteNode}
        onDuplicateNode={onDuplicateNode}
        onSave={onSave}
        onExport={onExport}
        onImport={onImport}
        onOptimize={onOptimize}
        onTriggerTest={onTriggerTest}
        onUpdateEdge={onUpdateEdge}
      />
      <Toaster position="top-right" theme="dark" richColors closeButton />
      
      {showStrategic && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-8 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="relative w-full max-w-6xl max-h-[90vh] overflow-y-auto">
            <button 
              onClick={() => setShowStrategic(false)}
              className="absolute top-4 right-4 p-2 bg-white/10 hover:bg-white/20 rounded-full text-white z-10 transition-all"
            >
              <Trash2 size={20} />
            </button>
            <StrategicDashboard />
          </div>
        </div>
      )}
    </div>
  );
}
