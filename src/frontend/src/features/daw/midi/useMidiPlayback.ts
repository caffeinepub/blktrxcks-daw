import { useEffect, useRef } from 'react';
import { useDawSession } from '../session/DawSessionContext';
import { useTransportContext } from '../transport/TransportContext';
import { MidiSynth } from './MidiSynth';
import type { MidiClip, MidiNote } from '../session/types';

export function useMidiPlayback() {
  const { tracks, clips } = useDawSession();
  const { isPlaying, playheadPosition, tempo } = useTransportContext();
  const synthRef = useRef<MidiSynth | null>(null);
  const scheduledNotesRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    synthRef.current = new MidiSynth();
    return () => {
      synthRef.current?.dispose();
    };
  }, []);

  useEffect(() => {
    if (!isPlaying || !synthRef.current) {
      synthRef.current?.allNotesOff();
      scheduledNotesRef.current.clear();
      return;
    }

    const synth = synthRef.current;
    const scheduled = scheduledNotesRef.current;

    // Schedule notes slightly ahead
    const lookAhead = 0.5; // beats
    const playheadEnd = playheadPosition + lookAhead;

    // Get all MIDI clips from MIDI/instrument tracks
    const midiClips = clips.filter(clip => {
      const track = tracks.find(t => t.id === clip.trackId);
      return track && (track.type === 'midi' || track.type === 'instrument') && 'notes' in clip;
    }) as MidiClip[];

    midiClips.forEach(clip => {
      const track = tracks.find(t => t.id === clip.trackId);
      if (!track || track.muted) return;

      clip.notes.forEach(note => {
        const noteStart = clip.start + note.start;
        const noteEnd = noteStart + note.duration;
        const noteKey = `${clip.id}-${note.id}`;

        // Note should play
        if (noteStart >= playheadPosition && noteStart < playheadEnd) {
          if (!scheduled.has(noteKey)) {
            synth.noteOn(note.pitch, note.velocity);
            scheduled.add(noteKey);
          }
        }

        // Note should stop
        if (noteEnd >= playheadPosition && noteEnd < playheadEnd) {
          if (scheduled.has(noteKey)) {
            synth.noteOff(note.pitch);
            scheduled.delete(noteKey);
          }
        }

        // Clean up past notes
        if (noteEnd < playheadPosition) {
          scheduled.delete(noteKey);
        }
      });
    });
  }, [isPlaying, playheadPosition, clips, tracks, tempo]);

  // Stop all notes when playback stops
  useEffect(() => {
    if (!isPlaying) {
      synthRef.current?.allNotesOff();
      scheduledNotesRef.current.clear();
    }
  }, [isPlaying]);
}
