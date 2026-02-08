import { useState, useEffect } from 'react';

export interface MidiDevice {
  id: string;
  name: string;
  manufacturer: string;
  state: string;
}

export interface MidiDevicesState {
  devices: MidiDevice[];
  isSupported: boolean;
  isLoading: boolean;
  error: string | null;
}

export function useMidiDevices() {
  const [state, setState] = useState<MidiDevicesState>({
    devices: [],
    isSupported: false,
    isLoading: true,
    error: null,
  });

  useEffect(() => {
    const checkMidiSupport = async () => {
      // Check if Web MIDI API is supported
      if (!navigator.requestMIDIAccess) {
        setState({
          devices: [],
          isSupported: false,
          isLoading: false,
          error: 'Web MIDI API is not supported in this browser. Try using Chrome, Edge, or Opera.',
        });
        return;
      }

      try {
        const midiAccess = await navigator.requestMIDIAccess();
        const devices: MidiDevice[] = [];

        // Enumerate MIDI inputs
        midiAccess.inputs.forEach((input) => {
          devices.push({
            id: input.id,
            name: input.name || 'Unknown Device',
            manufacturer: input.manufacturer || 'Unknown',
            state: input.state,
          });
        });

        setState({
          devices,
          isSupported: true,
          isLoading: false,
          error: null,
        });
      } catch (error) {
        setState({
          devices: [],
          isSupported: true,
          isLoading: false,
          error: 'Failed to access MIDI devices. Please grant permission when prompted.',
        });
      }
    };

    checkMidiSupport();
  }, []);

  const refresh = async () => {
    setState((prev) => ({ ...prev, isLoading: true }));
    
    try {
      const midiAccess = await navigator.requestMIDIAccess();
      const devices: MidiDevice[] = [];

      midiAccess.inputs.forEach((input) => {
        devices.push({
          id: input.id,
          name: input.name || 'Unknown Device',
          manufacturer: input.manufacturer || 'Unknown',
          state: input.state,
        });
      });

      setState({
        devices,
        isSupported: true,
        isLoading: false,
        error: null,
      });
    } catch (error) {
      setState((prev) => ({
        ...prev,
        isLoading: false,
        error: 'Failed to refresh MIDI devices',
      }));
    }
  };

  return {
    ...state,
    refresh,
  };
}
