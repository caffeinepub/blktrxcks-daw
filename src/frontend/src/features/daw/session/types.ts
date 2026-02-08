// Core DAW session types for tracks, clips, and MIDI notes

export type TrackType = 'audio' | 'midi' | 'instrument';

export interface AudioRoutingOverride {
  mode: 'global' | 'override';
  inputDeviceId?: string;
  outputDeviceId?: string;
}

export interface MidiRoutingOverride {
  mode: 'global' | 'override';
  inputDeviceId?: string;
}

export interface Track {
  id: string;
  name: string;
  type: TrackType;
  color: string;
  muted: boolean;
  solo: boolean;
  volume: number;
  pan: number;
  armed: boolean;
  audioRouting: AudioRoutingOverride;
  midiRouting: MidiRoutingOverride;
}

export interface MidiNote {
  id: string;
  pitch: number; // 0-127 (MIDI note number)
  start: number; // in beats
  duration: number; // in beats
  velocity: number; // 0-127
  selected: boolean;
}

export interface MidiClip {
  id: string;
  trackId: string;
  start: number; // in beats
  length: number; // in beats
  notes: MidiNote[];
  name: string;
}

export interface AudioClip {
  id: string;
  trackId: string;
  start: number; // in beats
  length: number; // in beats
  audioTakeId: string;
  name: string;
}

export type Clip = MidiClip | AudioClip;

export interface DawSession {
  tracks: Track[];
  clips: Clip[];
  selectedTrackId: string | null;
  selectedClipId: string | null;
  gridDivision: number; // 4 = 1/16 notes, 8 = 1/8 notes, etc.
}
