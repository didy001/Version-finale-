import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Zap, Brain, Target, TrendingUp, DollarSign, 
  Activity, ShieldCheck, Cpu, Globe, ArrowUpRight,
  Terminal, BarChart3, Layers, Power, Search,
  Package, FileText, MessageSquare, Lightbulb,
  Settings, X, ListTodo, LayoutGrid, Briefcase
} from 'lucide-react';
import axios from 'axios';
import { 
  askRaphael, 
  getProactiveStrategy, 
  analyzeMarket, 
  designProduct, 
  generateMarketingContent,
  generateLaunchPlan
} from '../services/geminiService';
import { toast } from 'sonner';

import { PlatformManager } from './PlatformManager';
import { useSession } from '../contexts/SessionContext';
import { SessionManager } from './SessionManager';
import { TodoManager } from './TodoManager';

export const SovereignCommand = ({ onBack }: { onBack: () => void }) => {
  const { activeSession } = useSession();
  const [finances, setFinances] = useState({ total_budget: 0, spent: 0, revenue: 0 });
  const [status, setStatus] = useState<any>(null);
  const [logs, setLogs] = useState<any[]>([]);
  const [levers, setLevers] = useState<any[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showPlatformManager, setShowPlatformManager] = useState(false);
  const [showSessionManager, setShowSessionManager] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'market' | 'product' | 'content' | 'crm' | 'innovation' | 'todos'>('overview');
  const [todoView, setTodoView] = useState<'session' | 'global'>('session');

  // Log Action State
  const [selectedLog, setSelectedLog] = useState<any>(null);
  const [launchPlan, setLaunchPlan] = useState<any>(null);
  const [isGeneratingPlan, setIsGeneratingPlan] = useState(false);

  // Phase 1: Market Analysis State
  const [marketAnalysis, setMarketAnalysis] = useState<any[]>([]);
  const [nicheInput, setNicheInput] = useState('');

  // Phase 2: Product State
  const [products, setProducts] = useState<any[]>([]);

  // Phase 6: CRM State
  const [feedback, setFeedback] = useState<any[]>([]);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, [activeSession]);

  const fetchData = async () => {
    try {
      const params = { session_id: activeSession?.id };
      const [finRes, statRes, logRes, marketRes, prodRes, feedRes] = await Promise.all([
        axios.get('/api/system/finances', { params }),
        axios.get('/api/system/status', { params }),
        axios.get('/api/logs', { params }),
        axios.get('/api/market/analysis', { params }),
        axios.get('/api/modules', { params }),
        axios.get('/api/crm/feedback', { params })
      ]);
      setFinances(finRes.data);
      setStatus(statRes.data);
      setLogs(logRes.data.slice(0, 10));
      setMarketAnalysis(marketRes.data);
      setProducts(prodRes.data.filter((m: any) => m.type === 'product'));
      setFeedback(feedRes.data);
    } catch (error) {
      console.error("Data fetch error:", error);
    }
  };

  const handleMarketScan = async () => {
    if (!nicheInput) return;
    setIsAnalyzing(true);
    try {
      const analysis = await analyzeMarket(nicheInput);
      if (analysis) {
        await axios.post('/api/market/scan', { niche: nicheInput, ...analysis });
        toast.success(`Analyse terminée pour ${nicheInput}`);
        fetchData();
      }
    } catch (error) {
      toast.error("Erreur lors de l'analyse marché");
    }
    setIsAnalyzing(false);
  };

  const handleScanLevers = async () => {
    setIsAnalyzing(true);
    const strategy = await getProactiveStrategy();
    if (strategy) {
      setLevers(prev => [strategy, ...prev].slice(0, 3));
      toast.success(`Levier ${strategy.urgency} identifié.`);
      
      if (strategy.reallocation) {
        toast.info(`Proposition de réallocation: ${strategy.reallocation.amount}€`, {
          description: strategy.reallocation.reason,
          action: {
            label: "Exécuter",
            onClick: () => handleReallocate(strategy.reallocation)
          }
        });
      }
    }
    setIsAnalyzing(false);
  };

  const handleReallocate = async (data: any) => {
    try {
      await axios.post('/api/system/reallocate', data);
      toast.success("Réallocation effectuée.");
      fetchData();
    } catch (error) {
      toast.error("Échec de la réallocation.");
    }
  };

  const handleLogClick = async (log: any) => {
    setSelectedLog(log);
    setLaunchPlan(null);
  };

  const handleGeneratePlanFromLog = async () => {
    if (!selectedLog) return;
    setIsGeneratingPlan(true);
    try {
      const plan = await generateLaunchPlan(`${selectedLog.type}: ${selectedLog.message}`);
      setLaunchPlan(plan);
      
      // Save generated todos to database
      if (plan && plan.todos) {
        await Promise.all(plan.todos.map((todo: any) => 
          axios.post('/api/todos', {
            ...todo,
            session_id: activeSession?.id || 'default'
          })
        ));
        toast.success("Plan et To-Do List générés.");
      } else {
        toast.success("Plan de lancement généré.");
      }
    } catch (error) {
      console.error("Plan generation error:", error);
      toast.error("Erreur lors de la génération du plan.");
    }
    setIsGeneratingPlan(false);
  };

  const roi = finances.spent > 0 ? ((finances.revenue - finances.spent) / finances.spent * 100).toFixed(1) : 0;

  return (
    <div className="min-h-screen bg-[#050505] text-white bg-grid-sovereign relative overflow-hidden font-sans flex flex-col">
      {/* Top Bar - Status & Global Meta */}
      <div className="h-14 border-b border-white/10 flex items-center justify-between px-6 bg-black/50 backdrop-blur-md relative z-20">
        <div className="flex items-center gap-8">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-600 flex items-center justify-center">
              <Zap size={18} className="text-white" />
            </div>
            <h1 className="font-display text-xl font-bold tracking-tighter uppercase">
              Realiter <span className="text-blue-500">OS</span>
            </h1>
          </div>
          <div className="h-4 w-px bg-white/10" />
          <div className="flex gap-6">
            <div 
              onClick={() => setShowSessionManager(true)}
              className="flex flex-col cursor-pointer group"
            >
              <span className="mono-label group-hover:text-blue-400 transition-colors flex items-center gap-1">
                <Briefcase size={8} /> Active Session
              </span>
              <span className="text-[10px] font-bold flex items-center gap-2 group-hover:text-white">
                <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-pulse" />
                {activeSession?.name || 'INITIALIZING...'}
              </span>
            </div>
            <div className="flex flex-col">
              <span className="mono-label">System Status</span>
              <span className="text-[10px] font-bold flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-green-500 rounded-full" />
                NOMINAL / RAPHAEL V3.0
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button 
            onClick={() => setShowPlatformManager(true)}
            className="h-8 px-4 border border-white/10 hover:bg-white/5 text-[9px] font-bold uppercase tracking-widest transition-all flex items-center gap-2"
          >
            <Globe size={12} className="text-blue-400" />
            Connectors
          </button>
          <div className="h-8 w-px bg-white/10 mx-2" />
          <div className="flex flex-col items-end">
            <span className="mono-label">Uptime</span>
            <span className="text-[10px] font-mono font-bold">99.998%</span>
          </div>
        </div>
      </div>

      {/* Main Navigation Rail */}
      <div className="flex-1 flex overflow-hidden">
        <div className="w-14 border-r border-white/10 flex flex-col items-center py-6 gap-8 bg-black/20">
          {[
            { id: 'overview', icon: Zap },
            { id: 'market', icon: Search },
            { id: 'product', icon: Package },
            { id: 'content', icon: FileText },
            { id: 'crm', icon: MessageSquare },
            { id: 'innovation', icon: Lightbulb },
            { id: 'todos', icon: ListTodo },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`p-3 transition-all relative group ${
                activeTab === tab.id ? 'text-blue-400' : 'text-white/30 hover:text-white'
              }`}
            >
              <tab.icon size={20} />
              {activeTab === tab.id && (
                <motion.div 
                  layoutId="activeRail"
                  className="absolute left-0 top-0 bottom-0 w-0.5 bg-blue-500"
                />
              )}
              <div className="absolute left-16 px-2 py-1 bg-blue-600 text-[8px] font-bold uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
                {tab.id}
              </div>
            </button>
          ))}
          <div className="mt-auto">
            <button className="p-3 text-white/30 hover:text-white transition-all">
              <Settings size={20} />
            </button>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto scrollbar-hide p-8">
          <div className="max-w-7xl mx-auto">
            
            {activeTab === 'overview' && (
              <div className="grid grid-cols-12 gap-8">
                {/* Economic Engine - Hardware Style */}
                <div className="col-span-12 lg:col-span-4 sovereign-panel p-8 relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-8 opacity-5">
                    <DollarSign size={140} />
                  </div>
                  <div className="flex items-center justify-between mb-10">
                    <span className="mono-label">Economic Engine</span>
                    <span className="serif-tag">Strategic Flow</span>
                  </div>
                  
                  <div className="space-y-8">
                    <div>
                      <div className="text-[10px] font-bold text-white/40 uppercase tracking-widest mb-2">Total Revenue</div>
                      <div className="text-6xl font-display font-bold tracking-tighter text-green-500">
                        {finances.revenue.toLocaleString()}
                        <span className="text-2xl ml-1 text-green-500/50">€</span>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-8 pt-8 border-t border-white/5">
                      <div>
                        <div className="mono-label mb-2">Spent</div>
                        <div className="text-2xl font-display font-bold text-red-400">-{finances.spent.toLocaleString()}€</div>
                      </div>
                      <div>
                        <div className="mono-label mb-2">ROI</div>
                        <div className="text-2xl font-display font-bold text-blue-400">+{roi}%</div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Strategic Levers - Mission Control Style */}
                <div className="col-span-12 lg:col-span-5 sovereign-panel p-8">
                  <div className="flex items-center justify-between mb-10">
                    <span className="mono-label">Strategic Levers</span>
                    <button 
                      onClick={handleScanLevers}
                      disabled={isAnalyzing}
                      className="px-4 py-1.5 border border-purple-500/30 hover:bg-purple-500/10 text-[9px] font-bold uppercase tracking-widest transition-all flex items-center gap-2 text-purple-400"
                    >
                      {isAnalyzing ? <Activity size={12} className="animate-spin" /> : <Brain size={12} />}
                      Scan Intelligence
                    </button>
                  </div>

                  <div className="space-y-4">
                    <AnimatePresence mode="popLayout">
                      {levers.length === 0 && (
                        <div className="flex flex-col items-center justify-center py-20 text-white/10">
                          <Brain size={64} className="mb-4" />
                          <p className="mono-label">Waiting for Neural Scan...</p>
                        </div>
                      )}
                      {levers.map((lever, i) => (
                        <motion.div 
                          key={i}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="p-5 border border-white/5 bg-white/[0.01] hover:bg-white/[0.03] transition-all group cursor-pointer"
                        >
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-3">
                              <span className={`text-[8px] font-bold px-2 py-0.5 ${
                                lever.urgency === 'P1' ? 'bg-red-500 text-white' : 
                                lever.urgency === 'P2' ? 'bg-purple-500 text-white' : 'bg-blue-500 text-white'
                              }`}>
                                {lever.urgency}
                              </span>
                              <h4 className="font-display text-sm font-bold uppercase tracking-tight">{lever.title}</h4>
                            </div>
                            <ArrowUpRight size={14} className="text-white/20 group-hover:text-white transition-all" />
                          </div>
                          <p className="text-[11px] text-white/50 leading-relaxed mb-4 font-sans">{lever.analysis}</p>
                          <div className="flex items-center gap-6">
                            <div className="flex flex-col">
                              <span className="text-[8px] text-white/30 uppercase font-bold">Impact</span>
                              <span className="text-[10px] font-mono text-blue-400">{lever.impact}</span>
                            </div>
                            <div className="flex flex-col">
                              <span className="text-[8px] text-white/30 uppercase font-bold">ROI Est.</span>
                              <span className="text-[10px] font-mono text-purple-400">+24.8%</span>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>
                </div>

                {/* Reality Bridge - Terminal Style */}
                <div className="col-span-12 lg:col-span-3 space-y-8">
                  <div className="sovereign-panel p-6 h-48 relative overflow-hidden">
                    <span className="mono-label mb-4 block">Neural Topology</span>
                    <div className="absolute inset-0 flex items-center justify-center opacity-20 pointer-events-none">
                      <svg width="100%" height="100%" viewBox="0 0 200 120" preserveAspectRatio="xMidYMid meet">
                        <circle cx="40" cy="60" r="2" fill="#3b82f6" />
                        <circle cx="100" cy="30" r="2" fill="#3b82f6" />
                        <circle cx="100" cy="90" r="2" fill="#3b82f6" />
                        <circle cx="160" cy="60" r="2" fill="#3b82f6" />
                        <path d="M40 60 L100 30 M40 60 L100 90 M100 30 L160 60 M100 90 L160 60" stroke="#3b82f6" strokeWidth="0.5" fill="none" />
                        <motion.circle 
                          cx="40" cy="60" r="1.5" fill="white"
                          animate={{ cx: [40, 100, 160], cy: [60, 30, 60] }}
                          transition={{ repeat: Infinity, duration: 4, ease: "linear" }}
                        />
                      </svg>
                    </div>
                    <div className="relative z-10 font-mono text-[9px] text-blue-400/60 leading-relaxed">
                      NODES: 12 ACTIVE<br/>
                      LOAD: 42.1%<br/>
                      STABILITY: NOMINAL
                    </div>
                  </div>

                  <div className="sovereign-panel p-6 bg-black flex-1 flex flex-col min-h-[300px]">
                    <span className="mono-label mb-6 block">Reality Bridge</span>
                    <div className="flex-1 font-mono text-[9px] space-y-3 overflow-y-auto scrollbar-hide">
                      {logs.map((log, i) => (
                        <div 
                          key={i} 
                          onClick={() => handleLogClick(log)}
                          className="flex gap-3 border-l border-white/5 pl-3 cursor-pointer hover:bg-white/5 transition-colors py-1 group"
                        >
                          <span className="text-white/20">[{new Date(log.timestamp).toLocaleTimeString()}]</span>
                          <span className={log.type.includes('ERROR') ? 'text-red-500' : 'text-blue-400'}>{log.type}</span>
                          <span className="text-white/60 group-hover:text-white transition-colors">{log.message}</span>
                        </div>
                      ))}
                      <div className="animate-pulse text-blue-500">_</div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'market' && (
              <div className="grid grid-cols-12 gap-8">
                <div className="col-span-12 lg:col-span-4 sovereign-panel p-8">
                  <span className="mono-label mb-8 block">Niche Scanner</span>
                  <div className="space-y-6">
                    <div className="relative">
                      <input 
                        type="text" 
                        value={nicheInput}
                        onChange={(e) => setNicheInput(e.target.value)}
                        placeholder="TARGET NICHE (e.g. AI SaaS)"
                        className="w-full bg-white/[0.02] border border-white/10 p-4 text-sm font-display focus:border-blue-500 outline-none transition-all placeholder:text-white/10"
                      />
                    </div>
                    <button 
                      onClick={handleMarketScan}
                      disabled={isAnalyzing}
                      className="w-full py-4 bg-blue-600 hover:bg-blue-500 text-[10px] font-bold uppercase tracking-[0.2em] transition-all flex items-center justify-center gap-3"
                    >
                      {isAnalyzing ? <Activity size={16} className="animate-spin" /> : <Search size={16} />}
                      Execute Scan
                    </button>
                  </div>
                </div>
                
                <div className="col-span-12 lg:col-span-8 sovereign-panel p-8">
                  <span className="mono-label mb-8 block">Market Intelligence</span>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {marketAnalysis.map((item, i) => (
                      <div key={i} className="p-6 border border-white/5 bg-white/[0.01] hover:bg-white/[0.03] transition-all">
                        <div className="flex justify-between items-start mb-4">
                          <h4 className="font-display text-lg font-bold tracking-tight text-blue-400 uppercase">{item.niche}</h4>
                          <span className="text-[9px] font-bold bg-blue-500/10 text-blue-400 px-2 py-1 border border-blue-500/20">LEVERAGE: {item.kpi_leverage}</span>
                        </div>
                        <p className="text-[11px] text-white/40 mb-4 leading-relaxed">{item.trends}</p>
                        <div className="flex items-center justify-between pt-4 border-t border-white/5">
                          <span className="mono-label">Competition</span>
                          <span className="text-[10px] font-bold uppercase">{item.competition_level}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'crm' && (
              <div className="sovereign-panel p-8">
                <span className="mono-label mb-8 block">Customer Reality Loop</span>
                <div className="space-y-4">
                  {feedback.map((f, i) => (
                    <div key={i} className="p-5 border border-white/5 bg-white/[0.01] flex items-center justify-between group hover:bg-white/[0.03] transition-all">
                      <div className="flex gap-6 items-center">
                        <div className={`w-1 h-10 ${f.sentiment === 'Positive' ? 'bg-green-500' : 'bg-red-500'}`} />
                        <div>
                          <div className="flex items-center gap-3 mb-1">
                            <span className="mono-label text-blue-400">{f.customer_id}</span>
                            <span className="text-[9px] font-bold text-white/20 uppercase tracking-widest">[{f.category}]</span>
                          </div>
                          <p className="text-sm text-white/70 font-sans">{f.message}</p>
                        </div>
                      </div>
                      <div className="text-[9px] font-mono text-white/20">
                        {new Date(f.timestamp).toLocaleString()}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'todos' && (
              <div className="grid grid-cols-12 gap-8">
                <div className="col-span-12 lg:col-span-8 sovereign-panel p-8">
                  <div className="flex items-center justify-between mb-8">
                    <span className="mono-label">Neural Action Directives</span>
                    <div className="flex border border-white/10 p-1">
                      <button 
                        onClick={() => setTodoView('session')}
                        className={`px-3 py-1 text-[8px] font-bold uppercase tracking-widest transition-all ${todoView === 'session' ? 'bg-blue-600 text-white' : 'text-white/40 hover:text-white'}`}
                      >
                        Session
                      </button>
                      <button 
                        onClick={() => setTodoView('global')}
                        className={`px-3 py-1 text-[8px] font-bold uppercase tracking-widest transition-all ${todoView === 'global' ? 'bg-blue-600 text-white' : 'text-white/40 hover:text-white'}`}
                      >
                        Global
                      </button>
                    </div>
                  </div>
                  <TodoManager global={todoView === 'global'} />
                </div>
                <div className="col-span-12 lg:col-span-4 space-y-8">
                  <div className="sovereign-panel p-8 bg-blue-600/5 border-blue-500/20">
                    <h3 className="font-display text-lg font-bold text-white mb-4 uppercase tracking-tight">Raphael Guidance</h3>
                    <p className="text-[11px] text-white/60 leading-relaxed font-mono">
                      "Les tâches automatisées sont prêtes pour l'Action Engine. Les tâches manuelles requièrent votre validation souveraine pour maintenir l'alignement stratégique."
                    </p>
                    <button className="mt-6 w-full py-3 bg-white/5 hover:bg-white/10 text-[9px] font-bold uppercase tracking-widest transition-all">
                      Expand Strategy
                    </button>
                  </div>
                  <div className="sovereign-panel p-8">
                    <h3 className="mono-label mb-4">Global Progress</h3>
                    <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                      <div className="h-full bg-blue-500 w-1/3" />
                    </div>
                    <div className="mt-2 text-[9px] font-mono text-white/20">33% OF SESSION OBJECTIVES MET</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Quick Actions */}
      <div className="h-16 border-t border-white/10 bg-black/50 backdrop-blur-md flex items-center justify-between px-6 relative z-20">
        <div className="flex gap-4">
          <button 
            onClick={onBack}
            className="flex items-center gap-2 px-4 py-2 hover:bg-white/5 transition-all group"
          >
            <Layers size={14} className="text-blue-400 group-hover:scale-110 transition-transform" />
            <span className="mono-label group-hover:text-white transition-colors">Neural Map</span>
          </button>
          <div className="w-px h-4 bg-white/10 self-center" />
          <div className="flex gap-8 ml-4">
            {[
              { label: 'Action Engine', icon: Power, color: 'text-red-400' },
              { label: 'Market Intel', icon: BarChart3, color: 'text-green-400' },
              { label: 'Resource Mgmt', icon: Cpu, color: 'text-yellow-400' },
            ].map((item, i) => (
              <button key={i} className="flex items-center gap-2 group">
                <item.icon size={14} className={`${item.color} group-hover:scale-110 transition-transform`} />
                <span className="mono-label group-hover:text-white transition-colors">{item.label}</span>
              </button>
            ))}
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <span className="mono-label">Raphael v3.0.42</span>
          <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(59,130,246,0.5)]" />
        </div>
      </div>

      {/* Platform Manager Modal */}
      <AnimatePresence>
        {showPlatformManager && (
          <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowPlatformManager(false)}
              className="absolute inset-0 bg-black/90 backdrop-blur-md"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.98, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98, y: 10 }}
              className="relative z-10 w-full max-w-4xl sovereign-panel shadow-2xl"
            >
              <PlatformManager onClose={() => setShowPlatformManager(false)} />
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Session Manager Modal */}
      <AnimatePresence>
        {showSessionManager && (
          <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowSessionManager(false)}
              className="absolute inset-0 bg-black/90 backdrop-blur-md"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.98, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98, y: 10 }}
              className="relative z-10 w-full max-w-4xl"
            >
              <SessionManager onClose={() => setShowSessionManager(false)} />
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Selected Log Action Modal */}
      <AnimatePresence>
        {selectedLog && (
          <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedLog(null)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="relative z-10 w-full max-w-2xl bg-[#0a0a0a] border border-white/10 p-8 shadow-2xl"
            >
              <div className="flex justify-between items-start mb-6">
                <div>
                  <span className="mono-label text-blue-400 mb-2 block">Neural_Log_Analysis</span>
                  <h3 className="font-display text-xl font-bold uppercase tracking-tight text-white">{selectedLog.type}</h3>
                </div>
                <button onClick={() => setSelectedLog(null)} className="text-white/20 hover:text-white transition-colors">
                  <X size={20} />
                </button>
              </div>

              <div className="p-4 bg-white/[0.02] border border-white/5 font-mono text-xs text-white/60 mb-8 italic">
                "{selectedLog.message}"
              </div>

              {!launchPlan ? (
                <button 
                  onClick={handleGeneratePlanFromLog}
                  disabled={isGeneratingPlan}
                  className="w-full py-4 bg-blue-600 hover:bg-blue-500 text-[10px] font-bold uppercase tracking-[0.2em] transition-all flex items-center justify-center gap-3"
                >
                  {isGeneratingPlan ? <Activity size={16} className="animate-spin" /> : <Brain size={16} />}
                  Convert to Launch Plan
                </button>
              ) : (
                <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                  <div className="border-l-2 border-blue-500 pl-4">
                    <h4 className="text-blue-400 font-display font-bold uppercase tracking-tighter text-lg">{launchPlan.product_name}</h4>
                    <p className="text-[11px] text-white/40 italic mt-1">{launchPlan.vision}</p>
                  </div>
                  
                  <div className="space-y-3">
                    {launchPlan.steps.map((step: any, i: number) => (
                      <div key={i} className="flex gap-4 p-3 bg-white/[0.01] border border-white/5 hover:bg-white/[0.03] transition-all">
                        <div className="w-6 h-6 bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-[10px] font-bold text-blue-400 shrink-0">
                          {step.step}
                        </div>
                        <div className="flex-1">
                          <div className="text-[11px] font-bold text-white uppercase tracking-tight mb-1">{step.task}</div>
                          <div className="flex gap-4">
                            <span className="text-[9px] text-white/20 uppercase font-bold">Tool: <span className="text-blue-400/60">{step.tool}</span></span>
                            <span className="text-[9px] text-white/20 uppercase font-bold">Target: <span className="text-green-400/60">{step.kpi_target}</span></span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <button 
                    onClick={() => {
                      toast.success("Plan d'action synchronisé avec l'Action Engine.");
                      setSelectedLog(null);
                    }}
                    className="w-full py-4 border border-blue-500/30 hover:bg-blue-500/10 text-blue-400 text-[10px] font-bold uppercase tracking-[0.2em] transition-all"
                  >
                    Deploy to Action Engine
                  </button>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
