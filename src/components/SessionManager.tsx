import React, { useState } from 'react';
import { useSession } from '../contexts/SessionContext';
import { Plus, Briefcase, Check, Globe, LayoutGrid, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export function SessionManager({ onClose }: { onClose: () => void }) {
  const { sessions, activeSession, setActiveSession, createSession } = useSession();
  const [isCreating, setIsCreating] = useState(false);
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName) return;
    await createSession(newName, newDesc);
    setIsCreating(false);
    setNewName('');
    setNewDesc('');
  };

  return (
    <div className="bg-[#0a0a0a] border border-white/10 p-8 shadow-2xl w-full max-w-4xl max-h-[80vh] overflow-y-auto relative">
      <button 
        onClick={onClose}
        className="absolute top-4 right-4 p-2 hover:bg-white/5 rounded-full text-white/40 hover:text-white transition-all"
      >
        <X size={20} />
      </button>

      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="font-display text-2xl font-bold text-white tracking-tighter flex items-center gap-3">
            <LayoutGrid className="text-blue-500" />
            BUSINESS_SESSIONS
          </h2>
          <p className="mono-label mt-1">Manage isolated growth environments</p>
        </div>
        <button 
          onClick={() => setIsCreating(true)}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-[10px] font-bold uppercase tracking-widest transition-all flex items-center gap-2"
        >
          <Plus size={14} /> New Session
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {sessions.map((session) => (
          <motion.div
            key={session.id}
            whileHover={{ scale: 1.02 }}
            onClick={() => {
              setActiveSession(session);
              onClose();
            }}
            className={`p-6 border cursor-pointer transition-all relative overflow-hidden ${
              activeSession?.id === session.id 
                ? 'border-blue-500 bg-blue-500/5 shadow-[0_0_30px_rgba(59,130,246,0.1)]' 
                : 'border-white/5 bg-white/[0.02] hover:border-white/20'
            }`}
          >
            {activeSession?.id === session.id && (
              <div className="absolute top-0 right-0 p-4">
                <Check className="text-blue-500" size={16} />
              </div>
            )}
            <div className="flex items-center gap-3 mb-3">
              <Briefcase className={activeSession?.id === session.id ? 'text-blue-500' : 'text-white/20'} size={18} />
              <h3 className="font-bold text-white uppercase tracking-tight">{session.name}</h3>
            </div>
            <p className="text-[11px] text-white/40 font-mono line-clamp-2 mb-4">
              {session.description || 'No description provided.'}
            </p>
            <div className="flex items-center justify-between pt-4 border-t border-white/5">
              <span className="text-[9px] font-bold text-white/20 uppercase tracking-widest">
                Created: {new Date(session.created_at).toLocaleDateString()}
              </span>
              <span className={`text-[9px] font-bold uppercase tracking-widest ${
                session.status === 'active' ? 'text-green-500' : 'text-white/20'
              }`}>
                {session.status}
              </span>
            </div>
          </motion.div>
        ))}
      </div>

      <AnimatePresence>
        {isCreating && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-[#0f0f0f] border border-white/10 p-8 w-full max-w-md shadow-2xl"
            >
              <h3 className="text-xl font-bold text-white mb-6 uppercase tracking-tighter">Initialize New Session</h3>
              <form onSubmit={handleCreate} className="space-y-6">
                <div>
                  <label className="mono-label mb-2 block">Business Name</label>
                  <input 
                    autoFocus
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 p-3 text-white focus:border-blue-500 outline-none transition-all font-mono text-sm"
                    placeholder="e.g. Project Alpha"
                  />
                </div>
                <div>
                  <label className="mono-label mb-2 block">Strategic Description</label>
                  <textarea 
                    value={newDesc}
                    onChange={(e) => setNewDesc(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 p-3 text-white focus:border-blue-500 outline-none transition-all font-mono text-sm h-24"
                    placeholder="What is the core objective of this business?"
                  />
                </div>
                <div className="flex gap-3 pt-4">
                  <button 
                    type="button"
                    onClick={() => setIsCreating(false)}
                    className="flex-1 py-3 border border-white/10 hover:bg-white/5 text-[10px] font-bold uppercase tracking-widest transition-all"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 py-3 bg-blue-600 hover:bg-blue-500 text-white text-[10px] font-bold uppercase tracking-widest transition-all"
                  >
                    Launch Session
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
