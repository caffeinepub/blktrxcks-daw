import { createContext, useContext, useState, ReactNode } from 'react';
import { useMidiDevices } from '../midi/useMidiDevices';

interface MidiRoutingContextValue {
  globalMidiInputDeviceId: string | null;
  setGlobalMidiInputDevice: (deviceId: string | null) => void;
  midiDevices: Array<{ id: string; name: string }>;
  isSupported: boolean;
  isLoading: boolean;
  error: string | null;
}

const MidiRoutingContext = createContext<MidiRoutingContextValue | null>(null);

export function MidiRoutingProvider({ children }: { children: ReactNode }) {
  const { devices, isSupported, isLoading, error } = useMidiDevices();
  const [globalMidiInputDeviceId, setGlobalMidiInputDeviceId] = useState<string | null>(null);

  const value: MidiRoutingContextValue = {
    globalMidiInputDeviceId,
    setGlobalMidiInputDevice: setGlobalMidiInputDeviceId,
    midiDevices: devices,
    isSupported,
    isLoading,
    error,
  };

  return (
    <MidiRoutingContext.Provider value={value}>
      {children}
    </MidiRoutingContext.Provider>
  );
}

export function useMidiRouting() {
  const context = useContext(MidiRoutingContext);
  if (!context) {
    throw new Error('useMidiRouting must be used within MidiRoutingProvider');
  }
  return context;
}
