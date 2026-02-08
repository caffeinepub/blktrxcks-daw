import { useEffect, useRef } from 'react';
import { useDawSession } from '../session/DawSessionContext';
import { useTransportContext } from '../transport/TransportContext';
import { useMidiRouting } from '../session/MidiRoutingContext';

export function useMidiRecording() {
  const { tracks, selectedClipId, addNote } = useDawSession();
  const { isRecording, playheadPosition, tempo } = useTransportContext();
  const { globalMidiInputDeviceId, isSupported } = useMidiRouting();
  const midiAccessRef = useRef<MIDIAccess | null>(null);
  const activeNotesRef = useRef<Map<number, number>>(new Map()); // pitch -> startBeat

  useEffect(() => {
    if (!isSupported) return;

    const initMidi = async () => {
      try {
        const access = await navigator.requestMIDIAccess();
        midiAccessRef.current = access;
      } catch (error) {
        console.error('Failed to access MIDI:', error);
      }
    };

    initMidi();
  }, [isSupported]);

  useEffect(() => {
    if (!isRecording || !midiAccessRef.current || !selectedClipId) return;

    const armedTrack = tracks.find(t => t.armed && (t.type === 'midi' || t.type === 'instrument'));
    if (!armedTrack) return;

    // Determine which MIDI device to use
    const deviceId = armedTrack.midiRouting.mode === 'override' 
      ? armedTrack.midiRouting.inputDeviceId 
      : globalMidiInputDeviceId;

    if (!deviceId) return;

    const input = Array.from(midiAccessRef.current.inputs.values()).find(i => i.id === deviceId);
    if (!input) return;

    const handleMidiMessage = (event: MIDIMessageEvent) => {
      if (!event.data || event.data.length < 3) return;
      
      const status = event.data[0];
      const pitch = event.data[1];
      const velocity = event.data[2];
      const command = status >> 4;

      if (command === 9 && velocity > 0) {
        // Note On
        activeNotesRef.current.set(pitch, playheadPosition);
      } else if (command === 8 || (command === 9 && velocity === 0)) {
        // Note Off
        const startBeat = activeNotesRef.current.get(pitch);
        if (startBeat !== undefined) {
          const duration = playheadPosition - startBeat;
          addNote(pitch, startBeat, Math.max(0.125, duration), velocity || 64);
          activeNotesRef.current.delete(pitch);
        }
      }
    };

    input.addEventListener('midimessage', handleMidiMessage as any);

    return () => {
      input.removeEventListener('midimessage', handleMidiMessage as any);
      activeNotesRef.current.clear();
    };
  }, [isRecording, selectedClipId, tracks, globalMidiInputDeviceId, playheadPosition, addNote]);
}
