import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Afiliado } from '../types';
import { api } from '../services/api';
import storage from '../utils/storage';

interface AppContextType {
  afiliados: Afiliado[];
  afiliadoIdx: number;
  afiliado: Afiliado | null;
  loading: boolean;
  syncStatus: 'offline' | 'syncing' | 'synced' | 'error';
  setAfiliadoIdx: (idx: number) => void;
  loadAfiliados: () => Promise<void>;
  refreshAfiliado: () => Promise<void>;
  updateAfiliado: (data: Partial<Afiliado>) => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const STORAGE_KEYS = {
  AFILIADOS: 'fitcoach_afiliados',
  AFILIADO_IDX: 'fitcoach_afiliado_idx',
  LAST_SYNC: 'fitcoach_last_sync',
};

export function AppProvider({ children }: { children: ReactNode }) {
  const [afiliados, setAfiliados] = useState<Afiliado[]>([]);
  const [afiliadoIdx, setAfiliadoIdx] = useState(0);
  const [loading, setLoading] = useState(true);
  const [syncStatus, setSyncStatus] = useState<'offline' | 'syncing' | 'synced' | 'error'>('offline');

  // Load from local storage on mount
  useEffect(() => {
    loadFromStorage();
  }, []);

  // Auto-sync periodically
  useEffect(() => {
    const interval = setInterval(() => {
      syncWithServer();
    }, 30000); // Sync every 30 seconds

    return () => clearInterval(interval);
  }, []);

  const loadFromStorage = async () => {
    try {
      const stored = await storage.getItem(STORAGE_KEYS.AFILIADOS);
      const storedIdx = await storage.getItem(STORAGE_KEYS.AFILIADO_IDX);
      
      if (stored) {
        setAfiliados(JSON.parse(stored));
      }
      if (storedIdx) {
        setAfiliadoIdx(parseInt(storedIdx));
      }
    } catch (error) {
      console.error('Error loading from storage:', error);
    } finally {
      setLoading(false);
      // Try to sync with server
      syncWithServer();
    }
  };

  const saveToStorage = async (data: Afiliado[]) => {
    try {
      await storage.setItem(STORAGE_KEYS.AFILIADOS, JSON.stringify(data));
      await storage.setItem(STORAGE_KEYS.LAST_SYNC, new Date().toISOString());
    } catch (error) {
      console.error('Error saving to storage:', error);
    }
  };

  const syncWithServer = async () => {
    try {
      setSyncStatus('syncing');
      const serverAfiliados = await api.getAfiliados();
      setAfiliados(serverAfiliados);
      await saveToStorage(serverAfiliados);
      setSyncStatus('synced');
    } catch (error) {
      console.error('Sync error:', error);
      setSyncStatus('error');
      // If offline, keep using local data
    }
  };

  const loadAfiliados = async () => {
    setLoading(true);
    try {
      const data = await api.getAfiliados();
      setAfiliados(data);
      await saveToStorage(data);
      setSyncStatus('synced');
    } catch (error) {
      console.error('Error loading afiliados:', error);
      setSyncStatus('error');
      // Load from storage if API fails
      const stored = await storage.getItem(STORAGE_KEYS.AFILIADOS);
      if (stored) {
        setAfiliados(JSON.parse(stored));
      }
    } finally {
      setLoading(false);
    }
  };

  const refreshAfiliado = async () => {
    if (afiliados.length === 0) return;
    
    try {
      const currentAfiliado = afiliados[afiliadoIdx];
      if (!currentAfiliado) return;

      const updated = await api.getAfiliado(currentAfiliado.id);
      const newAfiliados = [...afiliados];
      newAfiliados[afiliadoIdx] = updated;
      setAfiliados(newAfiliados);
      await saveToStorage(newAfiliados);
      setSyncStatus('synced');
    } catch (error) {
      console.error('Error refreshing afiliado:', error);
      setSyncStatus('error');
    }
  };

  const updateAfiliado = async (data: Partial<Afiliado>) => {
    if (afiliados.length === 0) return;

    const currentAfiliado = afiliados[afiliadoIdx];
    if (!currentAfiliado) return;

    try {
      const updated = await api.updateAfiliado(currentAfiliado.id, data);
      const newAfiliados = [...afiliados];
      newAfiliados[afiliadoIdx] = updated;
      setAfiliados(newAfiliados);
      await saveToStorage(newAfiliados);
      setSyncStatus('synced');
    } catch (error) {
      console.error('Error updating afiliado:', error);
      setSyncStatus('error');
      throw error;
    }
  };

  const handleSetAfiliadoIdx = async (idx: number) => {
    setAfiliadoIdx(idx);
    await storage.setItem(STORAGE_KEYS.AFILIADO_IDX, idx.toString());
  };

  const afiliado = afiliados[afiliadoIdx] || null;

  return (
    <AppContext.Provider
      value={{
        afiliados,
        afiliadoIdx,
        afiliado,
        loading,
        syncStatus,
        setAfiliadoIdx: handleSetAfiliadoIdx,
        loadAfiliados,
        refreshAfiliado,
        updateAfiliado,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
