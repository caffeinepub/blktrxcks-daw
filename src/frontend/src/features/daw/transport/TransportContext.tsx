import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export interface TransportState {
  isPlaying: boolean;
  isRecording: boolean;
  tempo: number;
  metronomeEnabled: boolean;
  playheadPosition: number; // in beats
}

interface TransportContextValue extends TransportState {
  play: () => void;
  stop: () => void;
  toggleRecord: () => void;
  startRecord: () => void;
  stopRecord: () => void;
  setTempo: (tempo: number) => void;
  toggleMetronome: () => void;
}

const TransportContext = createContext<TransportContextValue | null>(null);

export function TransportProvider({ children }: { children: ReactNode }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [tempo, setTempoState] = useState(120);
  const [metronomeEnabled, setMetronomeEnabled] = useState(false);
  const [playheadPosition, setPlayheadPosition] = useState(0);

  // Simulate playhead movement when playing
  useEffect(() => {
    if (!isPlaying) {
      return;
    }

    const beatsPerSecond = tempo / 60;
    const intervalMs = 100; // Update every 100ms
    const beatsPerInterval = (beatsPerSecond * intervalMs) / 1000;

    const interval = setInterval(() => {
      setPlayheadPosition((prev) => prev + beatsPerInterval);
    }, intervalMs);

    return () => clearInterval(interval);
  }, [isPlaying, tempo]);

  const play = () => {
    setIsPlaying(true);
  };

  const stop = () => {
    setIsPlaying(false);
    setIsRecording(false);
    setPlayheadPosition(0);
  };

  const startRecord = () => {
    setIsRecording(true);
    setIsPlaying(true);
  };

  const stopRecord = () => {
    setIsRecording(false);
  };

  const toggleRecord = () => {
    if (isRecording) {
      stopRecord();
    } else {
      startRecord();
    }
  };

  const setTempo = (newTempo: number) => {
    // Clamp tempo to valid range and handle non-numeric input
    const clamped = Math.max(20, Math.min(300, Number(newTempo) || 120));
    setTempoState(clamped);
  };

  const toggleMetronome = () => {
    setMetronomeEnabled(!metronomeEnabled);
  };

  const value: TransportContextValue = {
    isPlaying,
    isRecording,
    tempo,
    metronomeEnabled,
    playheadPosition,
    play,
    stop,
    toggleRecord,
    startRecord,
    stopRecord,
    setTempo,
    toggleMetronome,
  };

  return (
    <TransportContext.Provider value={value}>
      {children}
    </TransportContext.Provider>
  );
}

export function useTransportContext() {
  const context = useContext(TransportContext);
  if (!context) {
    throw new Error('useTransportContext must be used within TransportProvider');
  }
  return context;
}
