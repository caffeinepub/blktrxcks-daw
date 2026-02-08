import { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import type { Track, Clip, MidiClip, MidiNote, DawSession, TrackType, AudioRoutingOverride, MidiRoutingOverride } from './types';

interface DawSessionContextValue extends DawSession {
  // Track operations
  addTrack: (type: TrackType) => void;
  removeTrack: (trackId: string) => void;
  renameTrack: (trackId: string, name: string) => void;
  selectTrack: (trackId: string | null) => void;
  moveTrackUp: (trackId: string) => void;
  moveTrackDown: (trackId: string) => void;
  updateTrackRouting: (trackId: string, audioRouting?: AudioRoutingOverride, midiRouting?: MidiRoutingOverride) => void;
  toggleTrackArm: (trackId: string) => void;
  updateTrackVolume: (trackId: string, volume: number) => void;
  
  // Clip operations
  addMidiClip: (trackId: string, start: number, length: number) => string;
  selectClip: (clipId: string | null) => void;
  moveClip: (clipId: string, newStart: number) => void;
  resizeClip: (clipId: string, newLength: number) => void;
  deleteClip: (clipId: string) => void;
  
  // MIDI note operations (for active clip)
  addNote: (pitch: number, start: number, duration: number, velocity: number) => void;
  selectNotes: (noteIds: string[]) => void;
  moveNotes: (noteIds: string[], deltaPitch: number, deltaTime: number) => void;
  resizeNotes: (noteIds: string[], newDuration: number) => void;
  deleteNotes: (noteIds: string[]) => void;
  setNoteVelocity: (noteIds: string[], velocity: number) => void;
  quantizeNotes: (noteIds: string[]) => void;
  
  // Grid
  setGridDivision: (division: number) => void;
  
  // Helpers
  getActiveClip: () => MidiClip | null;
  getTrack: (trackId: string) => Track | undefined;
}

const DawSessionContext = createContext<DawSessionContextValue | null>(null);

export function DawSessionProvider({ children }: { children: ReactNode }) {
  const [tracks, setTracks] = useState<Track[]>([]);
  const [clips, setClips] = useState<Clip[]>([]);
  const [selectedTrackId, setSelectedTrackId] = useState<string | null>(null);
  const [selectedClipId, setSelectedClipId] = useState<string | null>(null);
  const [gridDivision, setGridDivision] = useState(4); // 1/16 notes

  // Track operations
  const addTrack = useCallback((type: TrackType) => {
    const newTrack: Track = {
      id: `track-${Date.now()}-${Math.random()}`,
      name: `${type.charAt(0).toUpperCase() + type.slice(1)} ${tracks.length + 1}`,
      type,
      color: `hsl(${Math.random() * 360}, 70%, 50%)`,
      muted: false,
      solo: false,
      volume: 75,
      pan: 0,
      armed: false,
      audioRouting: { mode: 'global' },
      midiRouting: { mode: 'global' },
    };
    setTracks(prev => [...prev, newTrack]);
    setSelectedTrackId(newTrack.id);
  }, [tracks.length]);

  const removeTrack = useCallback((trackId: string) => {
    setTracks(prev => prev.filter(t => t.id !== trackId));
    setClips(prev => prev.filter(c => c.trackId !== trackId));
    if (selectedTrackId === trackId) {
      setSelectedTrackId(null);
      setSelectedClipId(null);
    }
  }, [selectedTrackId]);

  const renameTrack = useCallback((trackId: string, name: string) => {
    setTracks(prev => prev.map(t => t.id === trackId ? { ...t, name } : t));
  }, []);

  const selectTrack = useCallback((trackId: string | null) => {
    setSelectedTrackId(trackId);
  }, []);

  const moveTrackUp = useCallback((trackId: string) => {
    setTracks(prev => {
      const idx = prev.findIndex(t => t.id === trackId);
      if (idx <= 0) return prev;
      const newTracks = [...prev];
      [newTracks[idx - 1], newTracks[idx]] = [newTracks[idx], newTracks[idx - 1]];
      return newTracks;
    });
  }, []);

  const moveTrackDown = useCallback((trackId: string) => {
    setTracks(prev => {
      const idx = prev.findIndex(t => t.id === trackId);
      if (idx < 0 || idx >= prev.length - 1) return prev;
      const newTracks = [...prev];
      [newTracks[idx], newTracks[idx + 1]] = [newTracks[idx + 1], newTracks[idx]];
      return newTracks;
    });
  }, []);

  const updateTrackRouting = useCallback((trackId: string, audioRouting?: AudioRoutingOverride, midiRouting?: MidiRoutingOverride) => {
    setTracks(prev => prev.map(t => {
      if (t.id !== trackId) return t;
      return {
        ...t,
        ...(audioRouting && { audioRouting }),
        ...(midiRouting && { midiRouting }),
      };
    }));
  }, []);

  const toggleTrackArm = useCallback((trackId: string) => {
    setTracks(prev => prev.map(t => t.id === trackId ? { ...t, armed: !t.armed } : t));
  }, []);

  const updateTrackVolume = useCallback((trackId: string, volume: number) => {
    setTracks(prev => prev.map(t => t.id === trackId ? { ...t, volume } : t));
  }, []);

  // Clip operations
  const addMidiClip = useCallback((trackId: string, start: number, length: number): string => {
    const newClip: MidiClip = {
      id: `clip-${Date.now()}-${Math.random()}`,
      trackId,
      start,
      length,
      notes: [],
      name: `MIDI Clip ${clips.filter(c => c.trackId === trackId).length + 1}`,
    };
    setClips(prev => [...prev, newClip]);
    setSelectedClipId(newClip.id);
    return newClip.id;
  }, [clips]);

  const selectClip = useCallback((clipId: string | null) => {
    setSelectedClipId(clipId);
  }, []);

  const moveClip = useCallback((clipId: string, newStart: number) => {
    setClips(prev => prev.map(c => c.id === clipId ? { ...c, start: Math.max(0, newStart) } : c));
  }, []);

  const resizeClip = useCallback((clipId: string, newLength: number) => {
    setClips(prev => prev.map(c => c.id === clipId ? { ...c, length: Math.max(0.25, newLength) } : c));
  }, []);

  const deleteClip = useCallback((clipId: string) => {
    setClips(prev => prev.filter(c => c.id !== clipId));
    if (selectedClipId === clipId) {
      setSelectedClipId(null);
    }
  }, [selectedClipId]);

  // MIDI note operations
  const getActiveClip = useCallback((): MidiClip | null => {
    if (!selectedClipId) return null;
    const clip = clips.find(c => c.id === selectedClipId);
    if (!clip || !('notes' in clip)) return null;
    return clip as MidiClip;
  }, [selectedClipId, clips]);

  const addNote = useCallback((pitch: number, start: number, duration: number, velocity: number) => {
    if (!selectedClipId) return;
    
    setClips(prev => prev.map(c => {
      if (c.id !== selectedClipId || !('notes' in c)) return c;
      const midiClip = c as MidiClip;
      const newNote: MidiNote = {
        id: `note-${Date.now()}-${Math.random()}`,
        pitch: Math.max(0, Math.min(127, pitch)),
        start: Math.max(0, start),
        duration: Math.max(0.125, duration),
        velocity: Math.max(1, Math.min(127, velocity)),
        selected: false,
      };
      return { ...midiClip, notes: [...midiClip.notes, newNote] };
    }));
  }, [selectedClipId]);

  const selectNotes = useCallback((noteIds: string[]) => {
    if (!selectedClipId) return;
    
    setClips(prev => prev.map(c => {
      if (c.id !== selectedClipId || !('notes' in c)) return c;
      const midiClip = c as MidiClip;
      return {
        ...midiClip,
        notes: midiClip.notes.map(n => ({
          ...n,
          selected: noteIds.includes(n.id),
        })),
      };
    }));
  }, [selectedClipId]);

  const moveNotes = useCallback((noteIds: string[], deltaPitch: number, deltaTime: number) => {
    if (!selectedClipId) return;
    
    setClips(prev => prev.map(c => {
      if (c.id !== selectedClipId || !('notes' in c)) return c;
      const midiClip = c as MidiClip;
      return {
        ...midiClip,
        notes: midiClip.notes.map(n => {
          if (!noteIds.includes(n.id)) return n;
          return {
            ...n,
            pitch: Math.max(0, Math.min(127, n.pitch + deltaPitch)),
            start: Math.max(0, n.start + deltaTime),
          };
        }),
      };
    }));
  }, [selectedClipId]);

  const resizeNotes = useCallback((noteIds: string[], newDuration: number) => {
    if (!selectedClipId) return;
    
    setClips(prev => prev.map(c => {
      if (c.id !== selectedClipId || !('notes' in c)) return c;
      const midiClip = c as MidiClip;
      return {
        ...midiClip,
        notes: midiClip.notes.map(n => {
          if (!noteIds.includes(n.id)) return n;
          return { ...n, duration: Math.max(0.125, newDuration) };
        }),
      };
    }));
  }, [selectedClipId]);

  const deleteNotes = useCallback((noteIds: string[]) => {
    if (!selectedClipId) return;
    
    setClips(prev => prev.map(c => {
      if (c.id !== selectedClipId || !('notes' in c)) return c;
      const midiClip = c as MidiClip;
      return {
        ...midiClip,
        notes: midiClip.notes.filter(n => !noteIds.includes(n.id)),
      };
    }));
  }, [selectedClipId]);

  const setNoteVelocity = useCallback((noteIds: string[], velocity: number) => {
    if (!selectedClipId) return;
    
    setClips(prev => prev.map(c => {
      if (c.id !== selectedClipId || !('notes' in c)) return c;
      const midiClip = c as MidiClip;
      return {
        ...midiClip,
        notes: midiClip.notes.map(n => {
          if (!noteIds.includes(n.id)) return n;
          return { ...n, velocity: Math.max(1, Math.min(127, velocity)) };
        }),
      };
    }));
  }, [selectedClipId]);

  const quantizeNotes = useCallback((noteIds: string[]) => {
    if (!selectedClipId) return;
    
    const quantizeValue = 1 / gridDivision; // e.g., 1/16 = 0.0625 beats
    
    setClips(prev => prev.map(c => {
      if (c.id !== selectedClipId || !('notes' in c)) return c;
      const midiClip = c as MidiClip;
      return {
        ...midiClip,
        notes: midiClip.notes.map(n => {
          if (!noteIds.includes(n.id)) return n;
          const quantizedStart = Math.round(n.start / quantizeValue) * quantizeValue;
          return { ...n, start: quantizedStart };
        }),
      };
    }));
  }, [selectedClipId, gridDivision]);

  const getTrack = useCallback((trackId: string) => {
    return tracks.find(t => t.id === trackId);
  }, [tracks]);

  const value: DawSessionContextValue = {
    tracks,
    clips,
    selectedTrackId,
    selectedClipId,
    gridDivision,
    addTrack,
    removeTrack,
    renameTrack,
    selectTrack,
    moveTrackUp,
    moveTrackDown,
    updateTrackRouting,
    toggleTrackArm,
    updateTrackVolume,
    addMidiClip,
    selectClip,
    moveClip,
    resizeClip,
    deleteClip,
    addNote,
    selectNotes,
    moveNotes,
    resizeNotes,
    deleteNotes,
    setNoteVelocity,
    quantizeNotes,
    setGridDivision,
    getActiveClip,
    getTrack,
  };

  return (
    <DawSessionContext.Provider value={value}>
      {children}
    </DawSessionContext.Provider>
  );
}

export function useDawSession() {
  const context = useContext(DawSessionContext);
  if (!context) {
    throw new Error('useDawSession must be used within DawSessionProvider');
  }
  return context;
}
