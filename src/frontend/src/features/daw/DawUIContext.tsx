import { createContext, useContext, useState, useCallback, ReactNode } from 'react';

type DawUIView = 'workspace' | 'mixer' | 'video' | 'account';

interface DawUIContextValue {
  currentView: DawUIView;
  setView: (view: DawUIView) => void;
  openAccount: () => void;
}

const DawUIContext = createContext<DawUIContextValue | null>(null);

export function DawUIProvider({ children }: { children: ReactNode }) {
  const [currentView, setCurrentView] = useState<DawUIView>('workspace');

  const setView = useCallback((view: DawUIView) => {
    setCurrentView(view);
  }, []);

  const openAccount = useCallback(() => {
    setCurrentView('account');
  }, []);

  const value: DawUIContextValue = {
    currentView,
    setView,
    openAccount,
  };

  return (
    <DawUIContext.Provider value={value}>
      {children}
    </DawUIContext.Provider>
  );
}

export function useDawUI() {
  const context = useContext(DawUIContext);
  if (!context) {
    throw new Error('useDawUI must be used within DawUIProvider');
  }
  return context;
}
