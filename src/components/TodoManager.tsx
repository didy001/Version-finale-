import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useSession } from '../contexts/SessionContext';
import { CheckCircle2, Circle, Clock, Cpu, User, ChevronRight, Sparkles, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';

interface Todo {
  id: number;
  session_id: string;
  task: string;
  type: 'manual' | 'automated';
  status: 'pending' | 'completed';
  details: string;
  tool: string;
  kpi_target: string;
  created_at: string;
}

export function TodoManager({ global = false }: { global?: boolean }) {
  const { activeSession } = useSession();
  const [todos, setTodos] = useState<Todo[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'manual' | 'automated'>('all');

  const fetchTodos = async () => {
    try {
      const params = global ? {} : { session_id: activeSession?.id };
      const res = await axios.get('/api/todos', { params });
      setTodos(res.data);
    } catch (error) {
      console.error("Failed to fetch todos:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleTodo = async (id: number, currentStatus: string) => {
    try {
      const newStatus = currentStatus === 'pending' ? 'completed' : 'pending';
      await axios.patch(`/api/todos/${id}`, { status: newStatus });
      setTodos(prev => prev.map(t => t.id === id ? { ...t, status: newStatus as any } : t));
      if (newStatus === 'completed') {
        toast.success("Tâche marquée comme terminée.");
      }
    } catch (error) {
      toast.error("Erreur lors de la mise à jour.");
    }
  };

  useEffect(() => {
    fetchTodos();
    const interval = setInterval(fetchTodos, 10000);
    return () => clearInterval(interval);
  }, [activeSession, global]);

  const filteredTodos = todos.filter(t => filter === 'all' || t.type === filter);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex gap-2">
          {(['all', 'manual', 'automated'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1 text-[9px] font-bold uppercase tracking-widest transition-all border ${
                filter === f ? 'bg-blue-600 border-blue-600 text-white' : 'border-white/10 text-white/40 hover:text-white'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
        <div className="text-[9px] font-bold text-white/20 uppercase tracking-widest">
          {todos.filter(t => t.status === 'completed').length} / {todos.length} COMPLETED
        </div>
      </div>

      <div className="space-y-3">
        {isLoading ? (
          <div className="py-12 flex flex-col items-center justify-center gap-4 text-white/20">
            <div className="w-8 h-8 border-2 border-blue-500/20 border-t-blue-500 rounded-full animate-spin" />
            <span className="mono-label">Synchronizing Neural Tasks...</span>
          </div>
        ) : filteredTodos.length === 0 ? (
          <div className="py-12 text-center border border-dashed border-white/5 bg-white/[0.01]">
            <p className="text-white/20 italic text-[11px]">No active directives in this sector.</p>
          </div>
        ) : (
          filteredTodos.map((todo) => (
            <motion.div
              key={todo.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className={`group p-4 border transition-all ${
                todo.status === 'completed' 
                  ? 'border-white/5 bg-white/[0.01] opacity-60' 
                  : 'border-white/10 bg-white/[0.03] hover:border-blue-500/30'
              }`}
            >
              <div className="flex items-start gap-4">
                <button 
                  onClick={() => toggleTodo(todo.id, todo.status)}
                  className="mt-1 transition-transform active:scale-90"
                >
                  {todo.status === 'completed' ? (
                    <CheckCircle2 className="text-blue-500" size={18} />
                  ) : (
                    <Circle className="text-white/20 group-hover:text-blue-500/50" size={18} />
                  )}
                </button>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-1">
                    <h4 className={`font-bold text-[13px] uppercase tracking-tight truncate ${
                      todo.status === 'completed' ? 'text-white/40 line-through' : 'text-white'
                    }`}>
                      {todo.task}
                    </h4>
                    <div className={`px-2 py-0.5 text-[8px] font-bold uppercase tracking-widest flex items-center gap-1 ${
                      todo.type === 'automated' ? 'bg-purple-500/10 text-purple-400' : 'bg-blue-500/10 text-blue-400'
                    }`}>
                      {todo.type === 'automated' ? <Cpu size={10} /> : <User size={10} />}
                      {todo.type}
                    </div>
                  </div>
                  
                  <p className={`text-[11px] font-mono leading-relaxed mb-3 ${
                    todo.status === 'completed' ? 'text-white/20' : 'text-white/50'
                  }`}>
                    {todo.details}
                  </p>

                  <div className="flex items-center gap-4">
                    {todo.tool && (
                      <div className="flex items-center gap-1.5 text-[9px] font-bold text-white/20 uppercase tracking-widest">
                        <Sparkles size={10} />
                        Tool: <span className="text-white/40">{todo.tool}</span>
                      </div>
                    )}
                    {todo.kpi_target && (
                      <div className="flex items-center gap-1.5 text-[9px] font-bold text-white/20 uppercase tracking-widest">
                        <AlertCircle size={10} />
                        KPI: <span className="text-blue-400/60">{todo.kpi_target}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex flex-col items-end gap-2">
                  <span className="text-[8px] font-mono text-white/10">
                    {new Date(todo.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                  {todo.type === 'automated' && todo.status === 'pending' && (
                    <button className="p-2 bg-purple-600/20 hover:bg-purple-600/40 text-purple-400 rounded-full transition-all">
                      <Sparkles size={14} className="animate-pulse" />
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
