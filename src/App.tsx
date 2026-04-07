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
import { Zap, Brain, ShieldCheck, Target, Trash2 } from 'lucide-react';
import { Toaster, toast } from 'sonner';

import CustomNode, { ModuleData, ModuleType } from './components/CustomNode';
import CustomEdge from './components/CustomEdge';
import Sidebar from './components/Sidebar';
import { StrategicDashboard } from './components/StrategicDashboard';

const nodeTypes = {
  custom: CustomNode,
};

const edgeTypes = {
  custom: CustomEdge,
};

const initialNodes: Node[] = [];
const initialEdges: Edge[] = [];

export default function App() {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [selectedEdgeId, setSelectedEdgeId] = useState<string | null>(null);
  const [logs, setLogs] = useState<any[]>([]);
  const [systemStatus, setSystemStatus] = useState<any>(null);
  const [showStrategic, setShowStrategic] = useState(false);
  const reactFlowWrapper = useRef<HTMLDivElement>(null);

  // Load logs
  const fetchLogs = useCallback(async () => {
    try {
      const res = await axios.get('/api/logs');
      setLogs(res.data);
    } catch (error) {
      console.error("Error loading logs:", error);
    }
  }, []);

  // Load system status
  const fetchStatus = useCallback(async () => {
    try {
      const res = await axios.get('/api/system/status');
      setSystemStatus(res.data);
    } catch (error) {
      console.error("Error loading status:", error);
    }
  }, []);

  // Load data from API
  const fetchData = useCallback(async () => {
    try {
      const [modulesRes, connectionsRes] = await Promise.all([
        axios.get('/api/modules'),
        axios.get('/api/connections')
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
    const interval = setInterval(() => {
      fetchLogs();
      fetchStatus();
    }, 5000);
    return () => clearInterval(interval);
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
  }, [setNodes]);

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
        ...n.data
      }));
      
      await Promise.all([
        axios.post('/api/connections', edges),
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
    <div className="flex h-screen w-screen bg-gray-950 overflow-hidden font-sans text-white">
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
          <Panel position="top-left" className="bg-gray-900/80 backdrop-blur-md p-4 rounded-xl border border-white/10 shadow-2xl">
            <h1 className="text-xl font-black text-white tracking-tighter flex items-center gap-2">
              <Zap className="text-yellow-400 w-5 h-5" />
              REALITER <span className="text-blue-500">EVO</span>
            </h1>
            <p className="text-[9px] text-gray-500 font-bold uppercase tracking-widest mt-1">Living System Orchestrator</p>
            
            {systemStatus && (
              <div className="mt-4 pt-4 border-t border-white/5 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-[10px] font-bold text-blue-400">
                    <Brain size={12} className="animate-pulse" />
                    GREAT SAGE: {systemStatus.status}
                  </div>
                  <div className="flex items-center gap-1">
                    <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-ping" />
                    <span className="text-[8px] font-bold text-green-500 uppercase">Heartbeat</span>
                  </div>
                </div>
                <div className="text-[9px] text-gray-400 italic max-w-[180px]">
                  "{systemStatus.last_event}"
                </div>
                
                <button 
                  onClick={() => setShowStrategic(true)}
                  className="w-full mt-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-[10px] font-black uppercase transition-all flex items-center justify-center gap-2 shadow-lg shadow-blue-500/20"
                >
                  <Target size={12} />
                  Ouvrir Oracle Mode
                </button>
              </div>
            )}
          </Panel>

          <Panel position="bottom-left" className="w-80 max-h-48 overflow-y-auto bg-gray-900/90 backdrop-blur-md p-3 rounded-xl border border-white/10 shadow-2xl text-[10px] m-4">
            <h3 className="font-bold text-blue-400 uppercase tracking-widest mb-2 flex items-center gap-2">
              <span className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" />
              System Logs (Real-time)
            </h3>
            <div className="space-y-1">
              {logs.length === 0 && <p className="text-gray-600 italic">No events recorded yet...</p>}
              {logs.map((log) => (
                <div key={log.id} className="border-l-2 border-gray-700 pl-2 py-1">
                  <span className="text-gray-500">[{new Date(log.timestamp).toLocaleTimeString()}]</span>{' '}
                  <span className={`font-bold ${
                    log.type.includes('ERROR') ? 'text-red-400' : 
                    log.type === 'OPTIMIZATION' ? 'text-yellow-400' : 'text-green-400'
                  }`}>
                    {log.type}
                  </span>: {log.message}
                </div>
              ))}
            </div>
          </Panel>
        </ReactFlow>
      </div>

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
