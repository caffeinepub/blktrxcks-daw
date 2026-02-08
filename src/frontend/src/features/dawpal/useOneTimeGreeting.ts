import { useEffect, useRef } from 'react';
import { speak } from './tts';

const GREETING_KEY = 'dawpal_greeting_shown';
const GREETING_TEXT = "Greetings from Planet Daw. I'm Daw Pal, your creative AI assistant. Say 'Hey Daw Pal' when you're ready.";

export function useOneTimeGreeting() {
  const hasGreeted = useRef(false);

  useEffect(() => {
    // Check if greeting has been shown before
    const greetingShown = localStorage.getItem(GREETING_KEY);
    
    if (!greetingShown && !hasGreeted.current) {
      hasGreeted.current = true;
      
      // Wait a moment for the page to load
      setTimeout(() => {
        speak(GREETING_TEXT);
        localStorage.setItem(GREETING_KEY, 'true');
      }, 1000);
    }
  }, []);
}
