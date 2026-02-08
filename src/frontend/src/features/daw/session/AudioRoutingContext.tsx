import { createContext, useContext, useState, ReactNode } from 'react';
import { useAudioDevices } from '../audio/useAudioDevices';

interface AudioRoutingContextValue {
  globalInputDeviceId: string | null;
  globalOutputDeviceId: string | null;
  setGlobalInputDevice: (deviceId: string | null) => void;
  setGlobalOutputDevice: (deviceId: string | null) => void;
  supportsOutputSelection: boolean;
  inputDevices: Array<{ deviceId: string; label: string }>;
  outputDevices: Array<{ deviceId: string; label: string }>;
  isLoading: boolean;
  error: string | null;
}

const AudioRoutingContext = createContext<AudioRoutingContextValue | null>(null);

export function AudioRoutingProvider({ children }: { children: ReactNode }) {
  const { inputDevices, outputDevices, isLoading, error, supportsOutputSelection } = useAudioDevices();
  const [globalInputDeviceId, setGlobalInputDeviceId] = useState<string | null>(null);
  const [globalOutputDeviceId, setGlobalOutputDeviceId] = useState<string | null>(null);

  const value: AudioRoutingContextValue = {
    globalInputDeviceId,
    globalOutputDeviceId,
    setGlobalInputDevice: setGlobalInputDeviceId,
    setGlobalOutputDevice: setGlobalOutputDeviceId,
    supportsOutputSelection,
    inputDevices,
    outputDevices,
    isLoading,
    error,
  };

  return (
    <AudioRoutingContext.Provider value={value}>
      {children}
    </AudioRoutingContext.Provider>
  );
}

export function useAudioRouting() {
  const context = useContext(AudioRoutingContext);
  if (!context) {
    throw new Error('useAudioRouting must be used within AudioRoutingProvider');
  }
  return context;
}
