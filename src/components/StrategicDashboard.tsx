import React, { useState, useEffect } from 'react';
import { Target, TrendingUp, DollarSign, Brain, Zap, Play, BarChart3, Download, Upload, History, MessageSquare, Package, FileText, ShieldCheck } from 'lucide-react';
import axios from 'axios';
import { toast } from 'sonner';
import { askRaphael } from '../services/geminiService';

export const StrategicDashboard = () => {
  const [context, setContext] = useState({ goal: '', target_audience: '', main_kpi_target: 0 });
  const [finances, setFinances] = useState({ total_budget: 0, spent: 0, revenue: 0 });
  const [planningAction, setPlanningAction] = useState('');
  const [planningBudget, setPlanningBudget] = useState(1000);
  const [currentPlan, setCurrentPlan] = useState<any>(null);
  const [isPlanning, setIsPlanning] = useState(false);
  const [isExecuting, setIsExecuting] = useState(false);
  const [executionHistory, setExecutionHistory] = useState<any[]>([]);
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiResponse, setAiResponse] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [connectors, setConnectors] = useState<any[]>([]);
  const [showConnectors, setShowConnectors] = useState(false);
  const [newConnector, setNewConnector] = useState({ platform: '', webhook_url: '', api_key: '' });

  useEffect(() => {
    fetchData();
    fetchHistory();
    fetchConnectors();
  }, []);

  const fetchConnectors = async () => {
    try {
      const res = await axios.get('/api/system/connectors');
      setConnectors(res.data);
    } catch (error) {
      console.error("Error fetching connectors:", error);
    }
  };

  const handleSaveConnector = async () => {
    if (!newConnector.platform || !newConnector.webhook_url) return toast.error("Champs requis manquants.");
    try {
      await axios.post('/api/system/connectors', newConnector);
      toast.success(`Connecteur ${newConnector.platform} configuré.`);
      setNewConnector({ platform: '', webhook_url: '', api_key: '' });
      fetchConnectors();
    } catch (error) {
      toast.error("Erreur de configuration.");
    }
  };

  const fetchData = async () => {
    try {
      const [ctxRes, finRes] = await Promise.all([
        axios.get('/api/system/context'),
        axios.get('/api/system/finances')
      ]);
      setContext(ctxRes.data);
      setFinances(finRes.data);
    } catch (error) {
      console.error("Error fetching strategic data:", error);
    }
  };

  const fetchHistory = async () => {
    try {
      const res = await axios.get('/api/action/status');
      setExecutionHistory(res.data);
    } catch (error) {
      console.error("Error fetching history:", error);
    }
  };

  const handleExport = async () => {
    try {
      const res = await axios.get('/api/system/export');
      const blob = new Blob([JSON.stringify(res.data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `realiter_os_export_${new Date().toISOString()}.json`;
      a.click();
      toast.success("Système exporté avec succès.");
    } catch (error) {
      toast.error("Échec de l'exportation.");
    }
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const data = JSON.parse(event.target?.result as string);
        await axios.post('/api/system/import', data);
        toast.success("Système importé avec succès. Rechargement...");
        window.location.reload();
      } catch (error) {
        toast.error("Échec de l'importation.");
      }
    };
    reader.readAsText(file);
  };

  const handleAiAsk = async () => {
    if (!aiPrompt) return;
    setIsAiLoading(true);
    try {
      const response = await askRaphael(aiPrompt);
      setAiResponse(response);
      toast.success("Raphael a répondu.");
    } catch (error) {
      toast.error("Raphael est indisponible.");
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleSaveContext = async () => {
    try {
      await axios.post('/api/system/context', context);
      toast.success("Contexte stratégique mis à jour.");
    } catch (error) {
      toast.error("Erreur lors de la mise à jour du contexte.");
    }
  };

  const handleGeneratePlan = async () => {
    if (!planningAction) return toast.error("Veuillez définir une action.");
    setIsPlanning(true);
    try {
      const res = await axios.post('/api/ai/plan_parallel', { action: planningAction, budget: planningBudget });
      setCurrentPlan(res.data);
      toast.success("Plan stratégique généré par Raphael.");
    } catch (error) {
      toast.error("Erreur lors de la génération du plan.");
    } finally {
      setIsPlanning(false);
    }
  };

  const handleExecutePlan = async () => {
    if (!currentPlan) return;
    setIsExecuting(true);
    try {
      await axios.post('/api/ai/execute_parallel', { 
        actionId: currentPlan.actionId, 
        suggestions: currentPlan.plan 
      });
      toast.success("Plan exécuté avec succès par l'Action Engine.");
      setCurrentPlan(null);
      fetchData();
    } catch (error) {
      toast.error("Erreur lors de l'exécution du plan.");
    } finally {
      setIsExecuting(false);
    }
  };

  const roi = finances.spent > 0 ? ((finances.revenue - finances.spent) / finances.spent * 100).toFixed(1) : 0;

  return (
    <div className="p-6 space-y-6 bg-white/50 backdrop-blur-xl rounded-2xl border border-white/20 shadow-2xl">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-600 rounded-lg text-white">
            <Target size={24} />
          </div>
          <div>
            <h2 className="text-xl font-black text-gray-900 uppercase tracking-tighter">Centre de Commandement Stratégique</h2>
            <p className="text-xs text-gray-500 font-bold uppercase">Realiter OS EVO - Action Engine</p>
          </div>
        </div>
        <div className="flex gap-4">
          <button 
            onClick={() => setShowConnectors(!showConnectors)} 
            className={`flex items-center gap-2 px-3 py-2 rounded-xl text-[10px] font-black uppercase transition-all ${showConnectors ? 'bg-blue-600 text-white' : 'bg-gray-100 hover:bg-gray-200 text-gray-600'}`}
          >
            <Zap size={14} /> Connecteurs Réels
          </button>
          <button onClick={handleExport} className="flex items-center gap-2 px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded-xl text-[10px] font-black uppercase transition-all">
            <Download size={14} /> Export
          </button>
          <label className="flex items-center gap-2 px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded-xl text-[10px] font-black uppercase cursor-pointer transition-all">
            <Upload size={14} /> Import
            <input type="file" className="hidden" onChange={handleImport} accept=".json" />
          </label>
          <div className="px-4 py-2 bg-green-50 border border-green-100 rounded-xl">
            <div className="text-[10px] font-black text-green-600 uppercase">ROI Actuel</div>
            <div className="text-xl font-black text-green-700">+{roi}%</div>
          </div>
        </div>
      </div>

      {showConnectors && (
        <div className="p-4 bg-blue-50 border border-blue-100 rounded-2xl animate-in slide-in-from-top duration-300">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-black uppercase text-blue-700 flex items-center gap-2">
              <ShieldCheck size={18} /> Configuration des Connecteurs Réels (Webhooks)
            </h3>
            <p className="text-[10px] text-blue-500 font-bold">L'Action Engine utilisera ces URLs pour l'exécution réelle.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
            <div>
              <label className="block text-[9px] font-bold text-blue-400 uppercase mb-1">Plateforme</label>
              <select 
                value={newConnector.platform}
                onChange={(e) => setNewConnector({...newConnector, platform: e.target.value})}
                className="w-full px-3 py-2 bg-white border border-blue-200 rounded-xl text-xs outline-none focus:border-blue-500"
              >
                <option value="">Sélectionner...</option>
                <option value="Facebook Ads">Facebook Ads</option>
                <option value="Instagram">Instagram</option>
                <option value="TikTok Ads">TikTok Ads</option>
                <option value="Email Marketing">Email Marketing</option>
                <option value="Shopify">Shopify</option>
                <option value="Google Ads">Google Ads</option>
                <option value="custom">Custom Webhook</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-[9px] font-bold text-blue-400 uppercase mb-1">URL du Webhook (Réception d'Action)</label>
              <input 
                type="text"
                value={newConnector.webhook_url}
                onChange={(e) => setNewConnector({...newConnector, webhook_url: e.target.value})}
                placeholder="https://votre-serveur.com/api/realiter-hook"
                className="w-full px-3 py-2 bg-white border border-blue-200 rounded-xl text-xs outline-none focus:border-blue-500"
              />
            </div>
            <button 
              onClick={handleSaveConnector}
              className="py-2 bg-blue-600 text-white rounded-xl text-[10px] font-black uppercase hover:bg-blue-700 transition-all"
            >
              Enregistrer Connecteur
            </button>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {connectors.map((c) => (
              <div key={c.id} className="flex items-center gap-2 px-3 py-1 bg-white border border-blue-100 rounded-full text-[10px] font-bold text-blue-600 shadow-sm">
                <div className="w-1.5 h-1.5 bg-green-500 rounded-full" />
                {c.platform}
                <span className="text-gray-300">|</span>
                <span className="text-[8px] text-gray-400 truncate max-w-[100px]">{c.webhook_url}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Colonne 1: Ambition & Contexte */}
        <div className="space-y-4 p-4 bg-white rounded-2xl border border-gray-100 shadow-sm">
          <div className="flex items-center gap-2 text-blue-600 font-black text-xs uppercase mb-2">
            <Brain size={16} />
            Ambition Globale
          </div>
          <div className="space-y-3">
            <div>
              <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Objectif Principal</label>
              <textarea 
                value={context.goal}
                onChange={(e) => setContext({...context, goal: e.target.value})}
                placeholder="Ex: Dominer le marché de la mode éco-responsable..."
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm outline-none focus:border-blue-500 transition-all h-20 resize-none"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Audience Cible</label>
              <input 
                type="text"
                value={context.target_audience}
                onChange={(e) => setContext({...context, target_audience: e.target.value})}
                placeholder="Ex: Millenials, Europe, CSP+"
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm outline-none focus:border-blue-500 transition-all"
              />
            </div>
            <button 
              onClick={handleSaveContext}
              className="w-full py-2 bg-gray-900 text-white rounded-xl text-[10px] font-black uppercase hover:bg-blue-600 transition-all"
            >
              Mettre à jour l'Ambition
            </button>
          </div>
        </div>

        {/* Colonne 2: Finances & Capitalisation */}
        <div className="space-y-4 p-4 bg-white rounded-2xl border border-gray-100 shadow-sm">
          <div className="flex items-center gap-2 text-green-600 font-black text-xs uppercase mb-2">
            <DollarSign size={16} />
            Flux Financier
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 bg-gray-50 rounded-xl border border-gray-100">
              <div className="text-[9px] font-bold text-gray-400 uppercase">Budget Total</div>
              <div className="text-lg font-black text-gray-900">{finances.total_budget}€</div>
            </div>
            <div className="p-3 bg-gray-50 rounded-xl border border-gray-100">
              <div className="text-[9px] font-bold text-gray-400 uppercase">Dépensé</div>
              <div className="text-lg font-black text-red-500">{finances.spent}€</div>
            </div>
            <div className="p-3 bg-gray-50 rounded-xl border border-gray-100 col-span-2">
              <div className="text-[9px] font-bold text-gray-400 uppercase">Revenu Généré</div>
              <div className="text-xl font-black text-green-600">{finances.revenue}€</div>
            </div>
          </div>
          <div className="p-3 bg-blue-50 border border-blue-100 rounded-xl">
            <div className="flex items-center gap-2 text-blue-600 font-black text-[10px] uppercase mb-1">
              <Zap size={12} />
              Conseil de Raphael
            </div>
            <p className="text-[10px] text-blue-800 italic">
              "Maître, votre capitalisation est saine. Nous pouvons augmenter l'agressivité sur TikTok Ads."
            </p>
          </div>
        </div>

        {/* Colonne 3: Raphael AI Console */}
        <div className="space-y-4 p-4 bg-white rounded-2xl border border-gray-100 shadow-sm">
          <div className="flex items-center gap-2 text-purple-600 font-black text-xs uppercase mb-2">
            <MessageSquare size={16} />
            Raphael Strategy
          </div>
          <div className="space-y-3">
            <textarea 
              value={aiPrompt}
              onChange={(e) => setAiPrompt(e.target.value)}
              placeholder="Demander une analyse ou une action..."
              className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs outline-none focus:border-purple-500 transition-all h-24 resize-none"
            />
            <button 
              onClick={handleAiAsk}
              disabled={isAiLoading}
              className="w-full py-2 bg-purple-600 text-white rounded-xl text-[10px] font-black uppercase hover:bg-purple-700 transition-all flex items-center justify-center gap-2"
            >
              {isAiLoading ? "Analyse..." : "Demander à Raphael"}
            </button>
            {aiResponse && (
              <div className="p-3 bg-purple-50 border border-purple-100 rounded-xl max-h-32 overflow-y-auto">
                <p className="text-[10px] text-purple-900 leading-relaxed">{aiResponse}</p>
              </div>
            )}
          </div>
        </div>

        {/* Colonne 4: Action Engine (Planning) */}
        <div className="space-y-4 p-4 bg-gray-900 rounded-2xl border border-gray-800 shadow-xl text-white">
          <div className="flex items-center gap-2 text-blue-400 font-black text-xs uppercase mb-2">
            <Play size={16} className="animate-pulse" />
            Action Engine
          </div>
          <div className="space-y-3">
            <input 
              type="text"
              value={planningAction}
              onChange={(e) => setPlanningAction(e.target.value)}
              placeholder="Action à planifier..."
              className="w-full px-3 py-2 bg-white/10 border border-white/10 rounded-xl text-sm outline-none focus:border-blue-500 transition-all text-white"
            />
            <div className="flex items-center gap-2">
              <input 
                type="number"
                value={planningBudget}
                onChange={(e) => setPlanningBudget(Number(e.target.value))}
                className="flex-1 px-3 py-2 bg-white/10 border border-white/10 rounded-xl text-sm outline-none focus:border-blue-500 transition-all text-white"
              />
              <span className="text-xs font-bold">€</span>
            </div>
            <button 
              onClick={handleGeneratePlan}
              disabled={isPlanning}
              className="w-full py-3 bg-blue-600 text-white rounded-xl text-xs font-black uppercase hover:bg-blue-500 transition-all flex items-center justify-center gap-2"
            >
              {isPlanning ? "Orchestration..." : "Générer Plan d'Action"}
            </button>
          </div>
        </div>
      </div>

      {/* Historique d'Exécution */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-4 bg-white rounded-2xl border border-gray-100 shadow-sm">
          <div className="flex items-center gap-2 text-gray-600 font-black text-xs uppercase mb-4">
            <History size={16} />
            Historique d'Exécution Réelle
          </div>
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {executionHistory.length === 0 && <p className="text-[10px] text-gray-400 italic">Aucune exécution enregistrée.</p>}
            {executionHistory.map((h, i) => (
              <div key={i} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg border border-gray-100">
                <div className="flex items-center gap-3">
                  <div className={`w-2 h-2 rounded-full ${h.status === 'success' ? 'bg-green-500' : 'bg-red-500'}`} />
                  <div>
                    <div className="text-[10px] font-black uppercase text-gray-700">{h.platform}</div>
                    <div className="text-[8px] text-gray-400">{new Date(h.timestamp).toLocaleString()}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[10px] font-bold text-blue-600">KPI: {h.kpi_real}%</div>
                  <div className="text-[8px] text-gray-500">Budget: {h.budget_spent}€</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-gray-100 shadow-sm">
          <div className="flex items-center gap-2 text-gray-600 font-black text-xs uppercase mb-4">
            <Package size={16} />
            Modules Vivants (Status)
          </div>
          <div className="grid grid-cols-2 gap-4">
             <div className="p-3 bg-purple-50 border border-purple-100 rounded-xl">
                <div className="flex items-center gap-2 text-purple-600 font-black text-[10px] uppercase mb-1">
                  <Package size={12} /> Produits
                </div>
                <div className="text-xl font-black text-purple-700">Actifs</div>
                <p className="text-[9px] text-purple-500">Auto-Leveling activé</p>
             </div>
             <div className="p-3 bg-blue-50 border border-blue-100 rounded-xl">
                <div className="flex items-center gap-2 text-blue-600 font-black text-[10px] uppercase mb-1">
                  <FileText size={12} /> Contenus
                </div>
                <div className="text-xl font-black text-blue-700">Générés</div>
                <p className="text-[9px] text-blue-500">Templates adaptatifs</p>
             </div>
          </div>
        </div>
      </div>

      {/* Résultats du Plan Stratégique */}
      {currentPlan && (
        <div className="mt-6 p-6 bg-blue-600 rounded-3xl text-white animate-in zoom-in duration-300 shadow-2xl shadow-blue-500/20">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <BarChart3 size={24} />
              <h3 className="text-lg font-black uppercase tracking-tight">Plan d'Orchestration Parallèle</h3>
            </div>
            <div className="px-3 py-1 bg-white/20 rounded-full text-[10px] font-black uppercase">
              Confiance: 94%
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {currentPlan.plan.map((p: any, i: number) => (
              <div key={i} className="p-4 bg-white/10 backdrop-blur-md rounded-2xl border border-white/10">
                <div className="text-[10px] font-black uppercase text-blue-200 mb-1">{p.platform}</div>
                <div className="text-xl font-black mb-1">{p.allocated_budget}€</div>
                <div className="flex items-center gap-1 text-green-300 text-[10px] font-bold">
                  <TrendingUp size={12} />
                  KPI Est: {p.estimated_kpi}
                </div>
              </div>
            ))}
          </div>
          
          <div className="mt-6 flex items-center justify-between gap-4">
            <div className="flex-1 p-4 bg-black/20 rounded-2xl border border-white/5">
              <div className="text-[10px] font-black uppercase text-blue-200 mb-1">Recommandation de Raphael</div>
              <p className="text-sm italic font-medium">"{currentPlan.recommendation}"</p>
            </div>
            <button 
              onClick={handleExecutePlan}
              disabled={isExecuting}
              className="px-8 py-4 bg-white text-blue-600 rounded-2xl font-black uppercase text-sm hover:bg-blue-50 transition-all shadow-xl flex items-center gap-2"
            >
              {isExecuting ? "Exécution en cours..." : "Lancer l'Exécution Réelle"}
              <Zap size={18} fill="currentColor" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
