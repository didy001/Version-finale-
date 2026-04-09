import React, { useState, useEffect } from 'react';
import { ModuleData, ModuleType } from './CustomNode';
import { toast } from 'sonner';
import { askRaphael } from '../services/geminiService';
import axios from 'axios';
import { 
  X, Plus, Copy, Trash2, Download, Upload, Save, 
  Settings, Zap, Play, BarChart2, Brain, 
  Target, Package, Activity, MessageSquare, 
  Share2, Users, ChevronRight, Info, ShoppingCart,
  CheckCircle2, AlertCircle
} from 'lucide-react';

// Platform Skills (The "Spells")
const PLATFORM_SKILLS: Record<ModuleType, { name: string; id: string; icon: any; skills: string[] }> = {
  product: { name: 'Module Produit', id: 'custom', icon: Package, skills: ['Créer Produit', 'Valider ROI', 'Suivre Ventes', 'Auto-Level Performance'] },
  content: { name: 'Module Contenu', id: 'custom', icon: MessageSquare, skills: ['Générer Post', 'Créer Image IA', 'Rédiger Newsletter', 'Optimiser Template'] },
  platform: { name: 'Module Plateforme', id: 'custom', icon: Share2, skills: ['Connecter FB/IG', 'Sync TikTok', 'Config Shopify', 'Ajuster Priorité'] },
  ads: { name: 'Facebook Ads', id: 'facebook', icon: Target, skills: ['Créer Audience', 'Ajuster Budget', 'Lancer Campagne', 'Analyser CTR'] },
  shopify: { name: 'Shopify Store', id: 'shopify', icon: ShoppingCart, skills: ['Créer Produit', 'Appliquer Promo', 'Gérer Stock', 'Suivre Ventes'] },
  automation: { name: 'Automatisation', id: 'email', icon: Zap, skills: ['Envoyer Email', 'Slack Alert', 'Sync Google Sheets', 'Delay 5min'] },
  data: { name: 'Base de Données', id: 'custom', icon: Activity, skills: ['Enrichir Profil', 'Segmenter Clients', 'Calculer LTV', 'Export CSV'] },
  custom: { name: 'Module Custom', id: 'custom', icon: Settings, skills: ['Action Webhook', 'Script JS', 'Log Event'] }
};

type SidebarProps = {
  selectedNode: any | null;
  selectedEdge: any | null;
  onUpdateNode: (id: string, data: Partial<ModuleData>) => void;
  onUpdateEdge: (id: string, data: any) => void;
  onAddNode: (type: ModuleType) => void;
  onDeleteNode: (id: string) => void;
  onDuplicateNode: (id: string) => void;
  onSave: () => void;
  onExport: () => void;
  onImport: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onOptimize: (id: string, kpiValue: number) => void;
  onTriggerTest: (edgeId: string) => void;
};

const Sidebar = ({
  selectedNode,
  selectedEdge,
  onUpdateNode,
  onUpdateEdge,
  onAddNode,
  onDeleteNode,
  onDuplicateNode,
  onSave,
  onExport,
  onImport,
  onOptimize,
  onTriggerTest
}: SidebarProps) => {
  const [kpiInput, setKpiInput] = useState(85);
  const [connectors, setConnectors] = useState<any[]>([]);
  const [executingAction, setExecutingAction] = useState<string | null>(null);
  const [executionSteps, setExecutionSteps] = useState<any[]>([]);

  React.useEffect(() => {
    if (selectedNode) {
      axios.get('/api/system/connectors').then(res => setConnectors(res.data));
    }
  }, [selectedNode]);

  return (
    <div className="w-80 bg-[#0a0a0a] border-l border-white/10 h-full flex flex-col z-10 relative">
      {/* Sidebar Header */}
      <div className="h-14 border-b border-white/10 flex items-center justify-between px-4 bg-black/40">
        <div className="flex items-center gap-2">
          <Zap size={14} className="text-blue-500 animate-pulse" />
          <h2 className="font-display text-xs font-bold uppercase tracking-widest">
            Module <span className="text-blue-500">Config</span>
          </h2>
        </div>
        <div className="flex gap-2">
          <button onClick={onSave} className="p-1.5 hover:bg-white/5 text-white/40 hover:text-white transition-colors">
            <Save size={14} />
          </button>
          <button onClick={onExport} className="p-1.5 hover:bg-white/5 text-white/40 hover:text-white transition-colors">
            <Download size={14} />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-8 scrollbar-hide">
        {/* Quick Actions - Grid Style */}
        <div className="space-y-4">
          <span className="mono-label">Synthesize Organism</span>
          <div className="grid grid-cols-2 gap-2">
            {(['product', 'content', 'platform', 'ads', 'shopify', 'automation', 'data', 'custom'] as ModuleType[]).map((type) => (
              <button
                key={type}
                onClick={() => onAddNode(type)}
                className="flex items-center justify-center gap-2 px-3 py-2 border border-white/5 bg-white/[0.02] hover:bg-white/[0.05] hover:border-blue-500/50 text-[9px] font-bold text-white/60 hover:text-white transition-all uppercase tracking-wider"
              >
                <Plus size={10} />
                {type}
              </button>
            ))}
          </div>
        </div>

        {/* Raphael AI Console - Terminal Style */}
        <div className="p-4 bg-black border border-white/10 space-y-4">
          <div className="flex items-center gap-2 text-blue-400 font-bold text-[9px] uppercase tracking-widest">
            <Brain size={12} className="animate-pulse" />
            Neural Interface
          </div>
          <div className="relative">
            <input 
              type="text"
              placeholder="COMMAND_INPUT >"
              onKeyDown={async (e) => {
                if (e.key === 'Enter') {
                  const prompt = (e.target as HTMLInputElement).value;
                  (e.target as HTMLInputElement).value = '';
                  try {
                    const response = await askRaphael(prompt);
                    toast.info(`Raphael: ${response}`);
                  } catch (err) {
                    console.error(err);
                  }
                }
              }}
              className="w-full px-3 py-2 bg-white/[0.02] border border-white/10 text-[10px] font-mono text-white placeholder-white/10 outline-none focus:border-blue-500 transition-all"
            />
          </div>
          <p className="text-[8px] text-white/20 italic font-serif">"Awaiting strategic directives, Master."</p>
        </div>

        {/* Node Editor */}
        {selectedNode ? (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
            {/* Raphael's Guidance - Hardware Tag */}
            <div className="p-4 border-l-2 border-blue-500 bg-blue-500/5">
              <div className="flex items-center gap-2 text-blue-400 font-bold text-[9px] uppercase tracking-widest mb-2">
                <Activity size={10} />
                Strategic Analysis
              </div>
              <p className="text-[10px] text-white/60 italic leading-relaxed font-serif">
                {selectedNode.data.level === 1 
                  ? `Module ${selectedNode.data.name} is in embryonic state. Establish data-flow to initiate evolution.`
                  : `Module ${selectedNode.data.name} (LVL ${selectedNode.data.level}) is optimized for complex orchestration.`}
              </p>
            </div>

            <div className="flex items-center justify-between p-3 border border-white/5 bg-white/[0.01]">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 border border-blue-500/30 text-blue-400 flex items-center justify-center font-mono text-xs font-bold">
                  {selectedNode.data.level}
                </div>
                <div>
                  <span className="mono-label block">Level</span>
                  <span className="text-[9px] font-bold text-white/40 uppercase">Evolutionary Stage</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => onUpdateNode(selectedNode.id, { is_autonomous: !selectedNode.data.is_autonomous })}
                  className={`px-2 py-0.5 text-[8px] font-bold uppercase border transition-all ${
                    selectedNode.data.is_autonomous ? 'bg-green-500/20 border-green-500 text-green-400' : 'bg-white/5 border-white/10 text-white/20'
                  }`}
                >
                  {selectedNode.data.is_autonomous ? 'Autonomous' : 'Manual'}
                </button>
                <div className="flex gap-1">
                  <button onClick={() => onDuplicateNode(selectedNode.id)} className="p-1.5 hover:bg-white/5 text-white/20 hover:text-white transition-colors"><Copy size={12} /></button>
                  <button onClick={() => onDeleteNode(selectedNode.id)} className="p-1.5 hover:bg-red-500/10 text-white/20 hover:text-red-400 transition-colors"><Trash2 size={12} /></button>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <span className="mono-label mb-2 block">Identity & Class</span>
                <div className="flex flex-col gap-2">
                  <input
                    type="text"
                    value={selectedNode.data.name}
                    onChange={(e) => onUpdateNode(selectedNode.id, { name: e.target.value })}
                    className="w-full px-3 py-2 bg-white/[0.02] border border-white/10 text-[11px] font-display text-white outline-none focus:border-blue-500 transition-all"
                  />
                  <select 
                    value={selectedNode.data.type}
                    onChange={(e) => onUpdateNode(selectedNode.id, { type: e.target.value as ModuleType })}
                    className="w-full px-3 py-2 bg-white/[0.02] border border-white/10 text-[10px] font-bold uppercase text-white outline-none"
                  >
                    {Object.keys(PLATFORM_SKILLS).map(t => (
                      <option key={t} value={t} className="bg-[#0a0a0a]">{t.toUpperCase()}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="mono-label">Neural Skills</span>
                  <span className="text-[8px] font-bold text-blue-400 px-1.5 py-0.5 border border-blue-500/30">DIRECT_LINK</span>
                </div>
                
                <div className="space-y-2">
                  {PLATFORM_SKILLS[selectedNode.data.type || 'custom'].skills.map((skill) => (
                    <div key={skill} className="space-y-2">
                      <button
                        onClick={() => onUpdateNode(selectedNode.id, { process: skill })}
                        className={`w-full flex items-center justify-between px-4 py-2 border text-[10px] font-bold tracking-wider transition-all ${
                          selectedNode.data.process === skill 
                          ? 'bg-blue-600/10 border-blue-500 text-blue-400' 
                          : 'bg-white/[0.01] border-white/5 text-white/40 hover:border-white/20 hover:text-white'
                        }`}
                      >
                        <div className="flex items-center gap-2 uppercase">
                          {selectedNode.data.process === skill ? <Zap size={10} /> : <ChevronRight size={10} className="text-white/10" />}
                          {skill}
                        </div>
                      </button>
                      
                      {selectedNode.data.process === skill && (
                        <div className="space-y-2 pl-4 border-l border-blue-500/30">
                          <button 
                            disabled={executingAction === skill}
                            onClick={async () => {
                              const platform = PLATFORM_SKILLS[selectedNode.data.type];
                              const hasConnector = connectors.some(c => c.platform === platform.id);
                              
                              if (!hasConnector) {
                                toast.error(`Connector not configured for ${platform.name}.`);
                                return;
                              }

                              setExecutingAction(skill);
                              setExecutionSteps([
                                { task: "Initializing...", status: "running" },
                                { task: "Platform handshake...", status: "pending" },
                                { task: "Strategic execution...", status: "pending" }
                              ]);

                              try {
                                const res = await fetch('/api/action/execute', {
                                  method: 'POST',
                                  headers: { 'Content-Type': 'application/json' },
                                  body: JSON.stringify({ 
                                    moduleId: selectedNode.id, 
                                    action: skill, 
                                    platform: platform.id,
                                    budget: 50 
                                  })
                                });
                                const data = await res.json();
                                if (data.success) {
                                  setExecutionSteps(data.todos);
                                  toast.success(`Action "${skill}" completed. KPI: ${data.kpiReal}%`);
                                  setTimeout(() => {
                                    setExecutingAction(null);
                                    setExecutionSteps([]);
                                  }, 5000);
                                } else {
                                  toast.error(`Failed: ${data.error || "Unknown error"}`);
                                  setExecutingAction(null);
                                }
                              } catch (err) {
                                toast.error("Execution error.");
                                setExecutingAction(null);
                              }
                            }}
                            className="w-full py-2 bg-blue-600 hover:bg-blue-500 text-white text-[9px] font-bold uppercase tracking-[0.2em] transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                          >
                            {executingAction === skill ? <Activity size={10} className="animate-spin" /> : <Play size={10} fill="currentColor" />}
                            Execute Reality Bridge
                          </button>

                          {executingAction === skill && (
                            <div className="p-3 bg-black border border-white/10 space-y-2">
                              {executionSteps.map((step, idx) => (
                                <div key={idx} className="flex items-center gap-2 text-[8px] font-mono">
                                  {step.status === 'completed' ? <CheckCircle2 size={8} className="text-green-500" /> :
                                   step.status === 'running' ? <Activity size={8} className="text-blue-500 animate-spin" /> :
                                   step.status === 'failed' ? <AlertCircle size={8} className="text-red-500" /> :
                                   <div className="w-1.5 h-1.5 rounded-full border border-white/10" />}
                                  <span className={step.status === 'completed' ? 'text-white/40' : 'text-white'}>{step.task}</span>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-4 border border-blue-500/20 bg-blue-500/[0.02] space-y-4">
                <span className="mono-label text-blue-400">Feedback Loop</span>
                <div className="flex items-center gap-4">
                  <input 
                    type="range" 
                    min="0" max="100" 
                    value={kpiInput} 
                    onChange={(e) => setKpiInput(parseInt(e.target.value))}
                    className="flex-1 accent-blue-500"
                  />
                  <span className="text-[10px] font-mono font-bold text-blue-400">{kpiInput}%</span>
                </div>
                <button 
                  onClick={() => onOptimize(selectedNode.id, kpiInput)}
                  className="w-full py-2 border border-blue-500/50 text-blue-400 hover:bg-blue-500/10 text-[9px] font-bold uppercase tracking-widest transition-all flex items-center justify-center gap-2"
                >
                  <Play size={10} /> Optimize Neural Path
                </button>
              </div>

              <div className="pt-4 border-t border-white/10">
                <span className="mono-label mb-3 block">KPI Telemetry</span>
                <div className="space-y-2">
                  {(selectedNode.data.data_history || []).slice(-3).reverse().map((h: any, i: number) => (
                    <div key={i} className="flex justify-between text-[9px] font-mono bg-white/[0.02] p-2 border border-white/5">
                      <span className="text-white/20">[{new Date(h.timestamp).toLocaleTimeString()}]</span>
                      <span className="font-bold text-blue-400">{h.value}%</span>
                    </div>
                  ))}
                  {(!selectedNode.data.data_history || selectedNode.data.data_history.length === 0) && (
                    <p className="text-[9px] text-white/10 italic">No telemetry data available.</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        ) : selectedEdge ? (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
            <div className="p-4 border border-blue-500/20 bg-blue-500/5">
              <span className="mono-label text-blue-400 mb-2 block">Synaptic Link</span>
              <p className="text-[10px] text-white/60 font-serif italic">Configuring data-flow between neural nodes.</p>
            </div>

            <div className="space-y-4">
              <div>
                <span className="mono-label mb-2 block">Trigger Protocol</span>
                <select 
                  value={selectedEdge.data?.trigger?.type || 'webhook'}
                  onChange={(e) => onUpdateEdge(selectedEdge.id, { trigger: { ...(selectedEdge.data?.trigger || {}), type: e.target.value } })}
                  className="w-full px-3 py-2 bg-white/[0.02] border border-white/10 text-[11px] font-display text-white outline-none"
                >
                  <option value="webhook" className="bg-[#0a0a0a]">REALITY_BRIDGE (WEBHOOK)</option>
                  <option value="none" className="bg-[#0a0a0a]">INTERNAL_FLOW</option>
                </select>
              </div>

              {selectedEdge.data?.trigger?.type === 'webhook' && (
                <div className="space-y-4">
                  <div>
                    <span className="mono-label mb-2 block">Endpoint Identity</span>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="TARGET_URL_OR_ID"
                        value={selectedEdge.data?.trigger?.url || ''}
                        onChange={(e) => onUpdateEdge(selectedEdge.id, { trigger: { ...(selectedEdge.data?.trigger || {}), url: e.target.value } })}
                        className="flex-1 px-3 py-2 bg-white/[0.02] border border-white/10 text-[10px] font-mono text-white outline-none focus:border-blue-500"
                      />
                      <button 
                        onClick={() => onTriggerTest(selectedEdge.id)}
                        disabled={!selectedEdge.data?.trigger?.url}
                        className="p-2 border border-blue-500 text-blue-400 hover:bg-blue-500/10 transition-all disabled:opacity-30"
                      >
                        <Play size={12} fill="currentColor" />
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="h-64 flex flex-col items-center justify-center text-center p-8 border border-dashed border-white/5">
            <Settings className="w-8 h-8 text-white/5 mb-4" />
            <p className="text-[10px] font-bold uppercase tracking-widest text-white/20">Select Neural Node to Configure</p>
          </div>
        )}
      </div>

      <div className="h-10 bg-black border-t border-white/10 flex items-center justify-between px-4">
        <span className="mono-label">System: Online</span>
        <span className="mono-label">Core: Raphael-v3</span>
      </div>
    </div>
  );
};

export default Sidebar;
