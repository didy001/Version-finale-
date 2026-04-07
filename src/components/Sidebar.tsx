import React, { useState } from 'react';
import { ModuleData, ModuleType } from './CustomNode';
import { 
  X, Plus, Copy, Trash2, Download, Upload, Save, 
  Settings, Zap, Play, BarChart2, Brain, 
  Target, Package, Activity, MessageSquare, 
  Share2, Users, ChevronRight, Info 
} from 'lucide-react';

// Platform Skills (The "Spells")
const PLATFORM_SKILLS: Record<ModuleType, { name: string; icon: any; skills: string[] }> = {
  ads: { name: 'Facebook Ads', icon: Target, skills: ['Créer Audience', 'Ajuster Budget', 'Lancer Campagne', 'Analyser CTR'] },
  shopify: { name: 'Shopify Store', icon: Package, skills: ['Créer Produit', 'Appliquer Promo', 'Gérer Stock', 'Suivre Ventes'] },
  automation: { name: 'Automatisation', icon: Zap, skills: ['Envoyer Email', 'Slack Alert', 'Sync Google Sheets', 'Delay 5min'] },
  data: { name: 'Base de Données', icon: Activity, skills: ['Enrichir Profil', 'Segmenter Clients', 'Calculer LTV', 'Export CSV'] },
  custom: { name: 'Module Custom', icon: Settings, skills: ['Action Webhook', 'Script JS', 'Log Event'] }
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

  return (
    <div className="w-80 bg-white border-l border-gray-200 h-full flex flex-col shadow-2xl z-10">
      <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-gray-900 text-white">
        <h2 className="font-bold flex items-center gap-2">
          <Zap className="text-yellow-400 w-4 h-4 animate-pulse" />
          REALITER OS <span className="text-[10px] bg-blue-600 px-1 rounded">EVO</span>
        </h2>
        <div className="flex gap-1">
           <button onClick={onSave} title="Sauvegarder" className="p-1.5 hover:bg-white/10 rounded transition-colors">
            <Save size={16} />
          </button>
          <button onClick={onExport} title="Exporter" className="p-1.5 hover:bg-white/10 rounded transition-colors">
            <Download size={16} />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {/* Actions Rapides */}
        <div className="space-y-3">
          <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Générer Organisme</h3>
          <div className="grid grid-cols-2 gap-2">
            {(['ads', 'shopify', 'automation', 'data', 'custom'] as ModuleType[]).map((type) => (
              <button
                key={type}
                onClick={() => onAddNode(type)}
                className="flex items-center justify-center gap-2 px-3 py-2 bg-white border border-gray-200 rounded-lg text-[10px] font-bold text-gray-700 hover:border-blue-500 hover:text-blue-600 transition-all shadow-sm uppercase"
              >
                <Plus size={12} />
                {type}
              </button>
            ))}
          </div>
        </div>

        {/* Édition de Node */}
        {selectedNode ? (
          <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-200">
            {/* Section: Raphael's Guidance */}
            <div className="p-3 bg-blue-50 border border-blue-100 rounded-lg">
              <div className="flex items-center gap-2 text-blue-600 font-black text-[10px] uppercase tracking-wider mb-2">
                <Brain size={12} className="animate-pulse" />
                CONSEIL DU GREAT SAGE (RAPHAEL)
              </div>
              <p className="text-[10px] text-blue-800 italic leading-relaxed">
                {selectedNode.data.level === 1 
                  ? `Maître, ce module ${selectedNode.data.name} est au stade embryonnaire. Connectez-le à une source de données pour initier son évolution.`
                  : `Analyse : Le module ${selectedNode.data.name} (LVL ${selectedNode.data.level}) est prêt pour une orchestration complexe. Optimisez le KPI pour débloquer de nouvelles compétences.`}
              </p>
            </div>

            <div className="flex items-center justify-between bg-gray-50 p-2 rounded-lg border border-gray-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-black text-xs">
                  {selectedNode.data.level}
                </div>
                <div>
                  <h3 className="text-[10px] font-black text-blue-600 uppercase">Module Level</h3>
                  <p className="text-[9px] text-blue-400">Progression active</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex flex-col items-end mr-2">
                  <span className="text-[8px] font-bold text-gray-400 uppercase">Autonome</span>
                  <button 
                    onClick={() => onUpdateNode(selectedNode.id, { is_autonomous: !selectedNode.data.is_autonomous })}
                    className={`w-8 h-4 rounded-full transition-colors relative ${selectedNode.data.is_autonomous ? 'bg-green-500' : 'bg-gray-300'}`}
                  >
                    <div className={`absolute top-0.5 w-3 h-3 bg-white rounded-full transition-all ${selectedNode.data.is_autonomous ? 'left-4.5' : 'left-0.5'}`} />
                  </button>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => onDuplicateNode(selectedNode.id)} className="p-1.5 hover:bg-blue-100 text-blue-600 rounded"><Copy size={14} /></button>
                  <button onClick={() => onDeleteNode(selectedNode.id)} className="p-1.5 hover:bg-red-100 text-red-500 rounded"><Trash2 size={14} /></button>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Nom & Type</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={selectedNode.data.name}
                    onChange={(e) => onUpdateNode(selectedNode.id, { name: e.target.value })}
                    className="flex-1 px-3 py-2 bg-gray-50 border border-gray-200 rounded-md text-sm outline-none"
                  />
                  <select 
                    value={selectedNode.data.type}
                    onChange={(e) => onUpdateNode(selectedNode.id, { type: e.target.value as ModuleType })}
                    className="px-2 py-2 bg-gray-50 border border-gray-200 rounded-md text-[10px] font-bold uppercase"
                  >
                    <option value="ads">Ads</option>
                    <option value="shopify">Shopify</option>
                    <option value="automation">Auto</option>
                    <option value="data">Data</option>
                    <option value="custom">Custom</option>
                  </select>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-[10px] font-bold text-gray-400 uppercase">Compétences de Plateforme</label>
                  <div className="px-1 bg-yellow-100 text-yellow-700 rounded text-[8px] font-black uppercase">Direct Connect</div>
                </div>
                
                <div className="space-y-2">
                  {PLATFORM_SKILLS[selectedNode.data.type || 'custom'].skills.map((skill) => (
                    <button
                      key={skill}
                      onClick={() => onUpdateNode(selectedNode.id, { process: skill })}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-md border text-[11px] font-medium transition-all ${
                        selectedNode.data.process === skill 
                        ? 'bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-200' 
                        : 'bg-white border-gray-200 text-gray-600 hover:border-blue-300 hover:bg-blue-50'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        {selectedNode.data.process === skill ? <Zap size={10} /> : <ChevronRight size={10} className="text-gray-300" />}
                        {skill}
                      </div>
                      {selectedNode.data.process === skill && <div className="w-1.5 h-1.5 bg-white rounded-full animate-ping" />}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-3 bg-yellow-50 border border-yellow-100 rounded-lg space-y-3">
                <h4 className="text-[10px] font-black text-yellow-700 uppercase flex items-center gap-2">
                  <BarChart2 size={12} /> Feedback Loop
                </h4>
                <div className="flex items-center gap-2">
                  <input 
                    type="range" 
                    min="0" max="100" 
                    value={kpiInput} 
                    onChange={(e) => setKpiInput(parseInt(e.target.value))}
                    className="flex-1"
                  />
                  <span className="text-xs font-bold text-yellow-700">{kpiInput}%</span>
                </div>
                <button 
                  onClick={() => onOptimize(selectedNode.id, kpiInput)}
                  className="w-full py-2 bg-yellow-500 text-white rounded-md text-[10px] font-black uppercase flex items-center justify-center gap-2 hover:bg-yellow-600 transition-colors"
                >
                  <Play size={12} /> Simuler Exécution & Optimiser
                </button>
              </div>

              <div className="pt-4 border-t border-gray-100">
                <h4 className="text-[10px] font-black text-gray-400 uppercase mb-2">Historique KPI</h4>
                <div className="space-y-1">
                  {(selectedNode.data.data_history || []).slice(-3).reverse().map((h: any, i: number) => (
                    <div key={i} className="flex justify-between text-[9px] text-gray-500 bg-gray-50 p-1 rounded">
                      <span>{new Date(h.timestamp).toLocaleTimeString()}</span>
                      <span className="font-bold text-blue-600">{h.value}%</span>
                    </div>
                  ))}
                  {(!selectedNode.data.data_history || selectedNode.data.data_history.length === 0) && (
                    <p className="text-[9px] text-gray-400 italic">Aucune donnée collectée</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        ) : selectedEdge ? (
          <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-200">
            <div className="bg-green-50 p-3 rounded-lg border border-green-100">
              <h3 className="text-[10px] font-black text-green-700 uppercase mb-1 flex items-center gap-2">
                <Zap size={12} /> Trigger Configuration
              </h3>
              <p className="text-[9px] text-green-600">Action déclenchée lors du flux</p>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Action de Sortie</label>
                <select 
                  value={selectedEdge.data?.trigger?.type || 'webhook'}
                  onChange={(e) => onUpdateEdge(selectedEdge.id, { trigger: { ...(selectedEdge.data?.trigger || {}), type: e.target.value } })}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-md text-sm outline-none"
                >
                  <option value="webhook">Déclencher sur Plateforme</option>
                  <option value="none">Aucun (Flux interne)</option>
                </select>
              </div>

              {selectedEdge.data?.trigger?.type === 'webhook' && (
                <>
                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Identifiant Plateforme (URL/ID)</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="ID de la Page ou URL API..."
                        value={selectedEdge.data?.trigger?.url || ''}
                        onChange={(e) => onUpdateEdge(selectedEdge.id, { trigger: { ...(selectedEdge.data?.trigger || {}), url: e.target.value } })}
                        className="flex-1 px-3 py-2 bg-gray-50 border border-gray-200 rounded-md text-sm outline-none"
                      />
                      <button 
                        onClick={() => onTriggerTest(selectedEdge.id)}
                        disabled={!selectedEdge.data?.trigger?.url}
                        className="p-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50 shadow-md"
                        title="Tester l'action"
                      >
                        <Play size={14} fill="currentColor" />
                      </button>
                    </div>
                    <p className="text-[9px] text-gray-400 mt-1 italic">Raphael : "L'action sera exécutée dès que le flux atteint ce point."</p>
                  </div>
                </>
              )}
            </div>
          </div>
        ) : (
          <div className="h-40 flex flex-col items-center justify-center text-center p-6 border-2 border-dashed border-gray-100 rounded-xl">
            <Settings className="w-8 h-8 text-gray-200 mb-2" />
            <p className="text-xs text-gray-400">Sélectionnez un module ou une connexion pour activer l'évolution</p>
          </div>
        )}
      </div>

      <div className="p-4 bg-gray-900 text-white/50 border-t border-white/10">
        <div className="flex justify-between items-center text-[8px] font-bold uppercase tracking-widest">
          <span>Status: Online</span>
          <span>Core: Rimuru-v2</span>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
