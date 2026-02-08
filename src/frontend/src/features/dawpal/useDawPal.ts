import { useState, useCallback, useRef } from 'react';
import type { DawPalMode, DawPalState, Message, VoiceSettings } from './types';
import { speak, cancel as cancelSpeech, isSpeaking } from './tts';
import { handleStandardCommand } from './commands/standardCommands';
import { getUnknownCommandResponse } from './commands/unknownCommand';
import { detectWakePhrase } from './wakePhrases';
import { commandRouter } from './commandRouter';

export function useDawPal() {
  const [mode, setMode] = useState<DawPalMode>('standard');
  const [state, setState] = useState<DawPalState>('idle');
  const [messages, setMessages] = useState<Message[]>([]);
  const [voiceSettings, setVoiceSettings] = useState<VoiceSettings>({
    enabled: true,
    voiceGender: 'male',
  });
  const [fullMute, setFullMute] = useState(false);
  const messageIdCounter = useRef(0);

  const addMessage = useCallback((role: 'user' | 'assistant', content: string) => {
    const message: Message = {
      id: `msg-${messageIdCounter.current++}`,
      role,
      content,
      timestamp: Date.now(),
    };
    setMessages(prev => [...prev, message]);
    return message;
  }, []);

  const handleWakeDetected = useCallback((detectedMode: 'standard' | 'x') => {
    // Cancel any ongoing speech
    if (isSpeaking()) {
      cancelSpeech();
    }

    // Set mode if X was detected
    if (detectedMode === 'x') {
      setMode('x');
    }

    // Speak greeting
    const greeting = detectedMode === 'x' 
      ? "Daw Pal X activated. What can I help you create?"
      : "I'm listening. What do you need?";
    
    if (voiceSettings.enabled && !fullMute) {
      speak(greeting, voiceSettings.voiceGender);
    }

    setState('awaiting-command');
  }, [voiceSettings, fullMute]);

  const processCommand = useCallback((commandText: string) => {
    // Add user message
    addMessage('user', commandText);

    // Try to handle as standard command
    const response = handleStandardCommand(commandText, mode);

    if (response) {
      // Add assistant response
      addMessage('assistant', response.text);

      // Dispatch action through command router if present
      if (response.action) {
        const dispatched = commandRouter.dispatch(response.action, response.payload);
        if (!dispatched) {
          console.warn(`No handler registered for action: ${response.action}`);
        }
      }

      // Speak response
      if (voiceSettings.enabled && !fullMute) {
        speak(response.text, voiceSettings.voiceGender, () => {
          setState('listening-for-wake');
        });
      } else {
        setState('listening-for-wake');
      }

      // Handle special actions
      if (response.action === 'deactivate') {
        setState('deactivated');
      }
    } else {
      // Unknown command
      const unknownResponse = getUnknownCommandResponse(mode);
      addMessage('assistant', unknownResponse);

      if (voiceSettings.enabled && !fullMute) {
        speak(unknownResponse, voiceSettings.voiceGender, () => {
          setState('listening-for-wake');
        });
      } else {
        setState('listening-for-wake');
      }
    }
  }, [mode, voiceSettings, fullMute, addMessage]);

  const handleTextCommand = useCallback((text: string) => {
    // Check if it's a wake phrase
    const wakeMode = detectWakePhrase(text);
    if (wakeMode) {
      handleWakeDetected(wakeMode);
      return;
    }

    // If deactivated, ignore non-wake commands
    if (state === 'deactivated') {
      return;
    }

    // Process as command
    processCommand(text);
  }, [state, handleWakeDetected, processCommand]);

  const toggleVoiceListening = useCallback(() => {
    if (state === 'listening-for-wake') {
      setState('idle');
    } else if (state === 'idle' || state === 'deactivated') {
      setState('listening-for-wake');
    }
  }, [state]);

  const changeMode = useCallback((newMode: DawPalMode) => {
    setMode(newMode);
  }, []);

  const updateVoiceSettings = useCallback((settings: Partial<VoiceSettings>) => {
    setVoiceSettings(prev => ({ ...prev, ...settings }));
  }, []);

  const toggleFullMute = useCallback((enabled: boolean) => {
    setFullMute(enabled);
  }, []);

  return {
    mode,
    state,
    messages,
    voiceSettings,
    fullMute,
    handleWakeDetected,
    handleTextCommand,
    processCommand,
    toggleVoiceListening,
    changeMode,
    updateVoiceSettings,
    toggleFullMute,
    setState,
  };
}
