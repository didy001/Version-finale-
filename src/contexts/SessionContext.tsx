import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import axios from 'axios';

interface Session {
  id: string;
  name: string;
  description: string;
  status: string;
  created_at: string;
}

interface SessionContextType {
  sessions: Session[];
  activeSession: Session | null;
  setActiveSession: (session: Session) => void;
  isLoading: boolean;
  refreshSessions: () => Promise<void>;
  createSession: (name: string, description: string) => Promise<void>;
}

const SessionContext = createContext<SessionContextType | undefined>(undefined);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [activeSession, setActiveSessionState] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshSessions = async () => {
    try {
      const res = await axios.get('/api/sessions');
      setSessions(res.data);
      
      // Try to restore active session from localStorage or default to first one
      const savedSessionId = localStorage.getItem('activeSessionId');
      if (savedSessionId) {
        const saved = res.data.find((s: Session) => s.id === savedSessionId);
        if (saved) {
          setActiveSessionState(saved);
        } else if (res.data.length > 0) {
          setActiveSessionState(res.data[0]);
        }
      } else if (res.data.length > 0) {
        setActiveSessionState(res.data[0]);
      }
    } catch (error) {
      console.error("Failed to fetch sessions:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const setActiveSession = (session: Session) => {
    setActiveSessionState(session);
    localStorage.setItem('activeSessionId', session.id);
  };

  const createSession = async (name: string, description: string) => {
    try {
      const id = Date.now().toString();
      await axios.post('/api/sessions', { id, name, description });
      await refreshSessions();
      const newSession = sessions.find(s => s.id === id);
      if (newSession) setActiveSession(newSession);
    } catch (error) {
      console.error("Failed to create session:", error);
    }
  };

  useEffect(() => {
    refreshSessions();
  }, []);

  return (
    <SessionContext.Provider value={{ 
      sessions, 
      activeSession, 
      setActiveSession, 
      isLoading, 
      refreshSessions,
      createSession
    }}>
      {children}
    </SessionContext.Provider>
  );
}

export function useSession() {
  const context = useContext(SessionContext);
  if (context === undefined) {
    throw new Error('useSession must be used within a SessionProvider');
  }
  return context;
}
