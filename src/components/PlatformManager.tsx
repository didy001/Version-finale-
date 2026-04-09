import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Globe, ShieldCheck, Link as LinkIcon, 
  CheckCircle2, AlertCircle, Trash2, Plus, 
  Facebook, Instagram, Mail, ShoppingCart, 
  Video, Share2, Key, Settings2, X
} from 'lucide-react';
import axios from 'axios';
import { toast } from 'sonner';

const PLATFORMS = [
  { id: 'facebook', name: 'Facebook Ads', icon: Facebook, color: 'text-blue-500' },
  { id: 'instagram', name: 'Instagram', icon: Instagram, color: 'text-pink-500' },
  { id: 'tiktok', name: 'TikTok Ads', icon: Video, color: 'text-white' },
  { id: 'shopify', name: 'Shopify', icon: ShoppingCart, color: 'text-green-500' },
  { id: 'email', name: 'Email Marketing', icon: Mail, color: 'text-yellow-500' },
  { id: 'custom', name: 'Custom Webhook', icon: Share2, color: 'text-gray-400' },
];

export const PlatformManager = ({ onClose }: { onClose: () => void }) => {
  const [connectors, setConnectors] = useState<any[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [newConnector, setNewConnector] = useState({ platform: 'facebook', webhook_url: '', api_key: '' });

  useEffect(() => {
    fetchConnectors();
  }, []);

  const fetchConnectors = async () => {
    try {
      const res = await axios.get('/api/system/connectors');
      setConnectors(res.data);
    } catch (error) {
      toast.error("Erreur de chargement des connecteurs.");
    }
  };

  const handleSave = async () => {
    if (!newConnector.webhook_url) {
      toast.error("URL du Webhook requise.");
      return;
    }
    try {
      await axios.post('/api/system/connectors', newConnector);
      toast.success(`Connecteur ${newConnector.platform} activé.`);
      fetchConnectors();
      setIsAdding(false);
      setNewConnector({ platform: 'facebook', webhook_url: '', api_key: '' });
    } catch (error) {
      toast.error("Échec de l'activation.");
    }
  };

  const handleDelete = async (platform: string) => {
    // In a real app, we'd have a delete endpoint. For now, we'll just overwrite with empty or handle via post
    try {
      await axios.post('/api/system/connectors', { platform, webhook_url: '', api_key: '' });
      toast.info(`Connecteur ${platform} désactivé.`);
      fetchConnectors();
    } catch (error) {
      toast.error("Erreur lors de la suppression.");
    }
  };

  return (
    <div className="bg-[#0a0a0a] border border-white/10 p-10 w-full max-w-4xl shadow-2xl relative overflow-hidden font-sans text-white">
      <div className="absolute top-0 right-0 p-10 opacity-5 pointer-events-none">
        <Globe size={140} />
      </div>

      <div className="flex items-center justify-between mb-12 relative z-10">
        <div>
          <h2 className="font-display text-3xl font-bold uppercase tracking-tighter flex items-center gap-4">
            <ShieldCheck className="text-blue-500" size={36} />
            Reality <span className="text-blue-500">Bridge</span>
          </h2>
          <p className="mono-label mt-2">
            Managing secure execution conduits
          </p>
        </div>
        <button 
          onClick={onClose}
          className="p-2 hover:bg-white/5 transition-all text-white/20 hover:text-white"
        >
          <X size={24} />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 relative z-10">
        {/* Connector List */}
        <div className="space-y-6">
          <span className="mono-label block mb-4">Active Conduits</span>
          {connectors.filter(c => c.webhook_url).length === 0 && (
            <div className="p-10 border border-dashed border-white/10 text-center">
              <LinkIcon size={32} className="mx-auto mb-4 opacity-10" />
              <p className="mono-label">No active bridges</p>
            </div>
          )}
          <div className="space-y-3">
            {connectors.filter(c => c.webhook_url).map((conn) => {
              const platform = PLATFORMS.find(p => p.id === conn.platform) || PLATFORMS[5];
              return (
                <motion.div 
                  layout
                  key={conn.platform}
                  className="p-5 border border-white/5 bg-white/[0.01] flex items-center justify-between group hover:bg-white/[0.03] transition-all"
                >
                  <div className="flex items-center gap-5">
                    <div className={`p-2 border border-white/10 ${platform.color}`}>
                      <platform.icon size={18} />
                    </div>
                    <div>
                      <div className="font-display text-sm font-bold uppercase tracking-tight">{platform.name}</div>
                      <div className="text-[9px] text-white/30 font-mono truncate max-w-[150px]">{conn.webhook_url}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1 text-green-500 text-[8px] font-bold uppercase tracking-widest">
                      <div className="w-1 h-1 bg-green-500 rounded-full animate-pulse" />
                      Online
                    </div>
                    <button 
                      onClick={() => handleDelete(conn.platform)}
                      className="p-2 opacity-0 group-hover:opacity-100 hover:text-red-500 transition-all"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
          
          {!isAdding && (
            <button 
              onClick={() => setIsAdding(true)}
              className="w-full py-4 border border-dashed border-white/10 text-[10px] font-bold uppercase tracking-[0.2em] text-white/20 hover:border-blue-500/50 hover:text-blue-400 transition-all flex items-center justify-center gap-3"
            >
              <Plus size={14} /> Establish New Bridge
            </button>
          )}
        </div>

        {/* Add/Edit Form */}
        <AnimatePresence>
          {isAdding && (
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="p-8 border border-blue-500/20 bg-blue-500/[0.02] space-y-8"
            >
              <span className="mono-label text-blue-400">Bridge Configuration</span>
              
              <div className="space-y-6">
                <div>
                  <span className="mono-label mb-3 block">Target Platform</span>
                  <div className="grid grid-cols-3 gap-2">
                    {PLATFORMS.map(p => (
                      <button
                        key={p.id}
                        onClick={() => setNewConnector({...newConnector, platform: p.id})}
                        className={`p-3 border text-[9px] font-bold uppercase transition-all flex flex-col items-center gap-2 ${
                          newConnector.platform === p.id 
                          ? 'bg-blue-600/10 border-blue-500 text-blue-400' 
                          : 'bg-white/[0.02] border-white/5 text-white/20 hover:bg-white/5'
                        }`}
                      >
                        <p.icon size={16} />
                        {p.name.split(' ')[0]}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="mono-label mb-3 block">Webhook Endpoint</span>
                  <div className="relative">
                    <LinkIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" size={14} />
                    <input 
                      type="text"
                      placeholder="https://api.target.com/webhook"
                      value={newConnector.webhook_url}
                      onChange={(e) => setNewConnector({...newConnector, webhook_url: e.target.value})}
                      className="w-full bg-white/[0.02] border border-white/10 py-3 pl-12 pr-4 text-[10px] font-mono text-white focus:border-blue-500 outline-none transition-all placeholder:text-white/5"
                    />
                  </div>
                </div>

                <div>
                  <span className="mono-label mb-3 block">Secret Protocol (API Key)</span>
                  <div className="relative">
                    <Key className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" size={14} />
                    <input 
                      type="password"
                      placeholder="sk_live_..."
                      value={newConnector.api_key}
                      onChange={(e) => setNewConnector({...newConnector, api_key: e.target.value})}
                      className="w-full bg-white/[0.02] border border-white/10 py-3 pl-12 pr-4 text-[10px] font-mono text-white focus:border-blue-500 outline-none transition-all placeholder:text-white/5"
                    />
                  </div>
                </div>
              </div>

              <div className="flex gap-4 pt-4">
                <button 
                  onClick={() => setIsAdding(false)}
                  className="flex-1 py-3 border border-white/10 hover:bg-white/5 text-[10px] font-bold uppercase tracking-widest transition-all"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleSave}
                  className="flex-1 py-3 bg-blue-600 hover:bg-blue-500 text-white text-[10px] font-bold uppercase tracking-widest transition-all shadow-[0_0_20px_rgba(59,130,246,0.3)]"
                >
                  Authorize Bridge
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {!isAdding && (
          <div className="p-8 border border-white/5 bg-white/[0.01] flex flex-col items-center justify-center text-center space-y-6">
            <div className="p-5 border border-blue-500/30 bg-blue-500/5">
              <Settings2 size={40} className="text-blue-400" />
            </div>
            <div>
              <h4 className="font-display text-lg font-bold uppercase tracking-tight mb-3">Security Protocol</h4>
              <p className="text-[11px] text-white/40 leading-relaxed font-sans">
                Reality Bridges enable Realiter OS to dispatch execution directives via encrypted conduits. 
                All synaptic transmissions are signed with AES-256 protocols.
              </p>
            </div>
            <div className="flex items-center gap-3 text-[9px] font-bold text-blue-400 uppercase tracking-widest">
              <ShieldCheck size={14} /> Neural Encryption Active
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
