import { useEffect, useRef, useState, useCallback } from 'react';
import { detectWakePhrase } from './wakePhrases';

interface UseSpeechRecognitionProps {
  onWakeDetected: (mode: 'standard' | 'x') => void;
  onCommandReceived: (command: string) => void;
  enabled: boolean;
}

export function useSpeechRecognition({ onWakeDetected, onCommandReceived, enabled }: UseSpeechRecognitionProps) {
  const [isListening, setIsListening] = useState(false);
  const [awaitingCommand, setAwaitingCommand] = useState(false);
  const recognitionRef = useRef<any>(null);

  const startListening = useCallback(() => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      console.warn('Speech recognition not supported');
      return false;
    }

    try {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      
      recognition.continuous = true;
      recognition.interimResults = false;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onresult = (event: any) => {
        const last = event.results.length - 1;
        const text = event.results[last][0].transcript;

        if (awaitingCommand) {
          // We're waiting for a command after wake word
          onCommandReceived(text);
          setAwaitingCommand(false);
        } else {
          // Check for wake phrase
          const wakeMode = detectWakePhrase(text);
          if (wakeMode) {
            onWakeDetected(wakeMode);
            setAwaitingCommand(true);
          }
        }
      };

      recognition.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        if (event.error === 'no-speech' || event.error === 'audio-capture') {
          // Restart on common errors
          setTimeout(() => {
            if (enabled && recognitionRef.current) {
              try {
                recognition.start();
              } catch (e) {
                // Already started
              }
            }
          }, 1000);
        }
      };

      recognition.onend = () => {
        setIsListening(false);
        // Auto-restart if still enabled
        if (enabled && recognitionRef.current) {
          setTimeout(() => {
            try {
              recognition.start();
            } catch (e) {
              // Already started
            }
          }, 100);
        }
      };

      recognitionRef.current = recognition;
      recognition.start();
      return true;
    } catch (error) {
      console.error('Failed to start speech recognition:', error);
      return false;
    }
  }, [enabled, awaitingCommand, onWakeDetected, onCommandReceived]);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      recognitionRef.current = null;
      setIsListening(false);
      setAwaitingCommand(false);
    }
  }, []);

  useEffect(() => {
    if (enabled) {
      startListening();
    } else {
      stopListening();
    }

    return () => {
      stopListening();
    };
  }, [enabled, startListening, stopListening]);

  return {
    isListening,
    awaitingCommand,
    startListening,
    stopListening,
  };
}
