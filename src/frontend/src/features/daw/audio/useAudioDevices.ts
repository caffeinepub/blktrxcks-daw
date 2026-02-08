import { useState, useEffect } from 'react';

export interface AudioDevice {
  deviceId: string;
  label: string;
  kind: 'audioinput' | 'audiooutput';
}

export interface AudioDevicesState {
  inputDevices: AudioDevice[];
  outputDevices: AudioDevice[];
  isLoading: boolean;
  error: string | null;
  supportsOutputSelection: boolean;
}

export function useAudioDevices() {
  const [state, setState] = useState<AudioDevicesState>({
    inputDevices: [],
    outputDevices: [],
    isLoading: true,
    error: null,
    supportsOutputSelection: false,
  });

  useEffect(() => {
    const enumerateDevices = async () => {
      try {
        // Request permission first
        await navigator.mediaDevices.getUserMedia({ audio: true });
        
        const devices = await navigator.mediaDevices.enumerateDevices();
        
        const inputDevices: AudioDevice[] = [];
        const outputDevices: AudioDevice[] = [];
        
        devices.forEach(device => {
          if (device.kind === 'audioinput') {
            inputDevices.push({
              deviceId: device.deviceId,
              label: device.label || `Microphone ${inputDevices.length + 1}`,
              kind: 'audioinput',
            });
          } else if (device.kind === 'audiooutput') {
            outputDevices.push({
              deviceId: device.deviceId,
              label: device.label || `Speaker ${outputDevices.length + 1}`,
              kind: 'audiooutput',
            });
          }
        });
        
        // Check if setSinkId is supported
        const audio = document.createElement('audio');
        const supportsOutputSelection = typeof audio.setSinkId === 'function';
        
        setState({
          inputDevices,
          outputDevices,
          isLoading: false,
          error: null,
          supportsOutputSelection,
        });
      } catch (error) {
        setState({
          inputDevices: [],
          outputDevices: [],
          isLoading: false,
          error: 'Failed to enumerate audio devices. Please grant microphone permission.',
          supportsOutputSelection: false,
        });
      }
    };

    enumerateDevices();
    
    // Listen for device changes
    navigator.mediaDevices.addEventListener('devicechange', enumerateDevices);
    
    return () => {
      navigator.mediaDevices.removeEventListener('devicechange', enumerateDevices);
    };
  }, []);

  return state;
}
