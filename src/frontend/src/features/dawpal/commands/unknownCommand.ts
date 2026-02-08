import type { DawPalMode } from '../types';

export function getUnknownCommandResponse(mode: DawPalMode): string {
  if (mode === 'x') {
    return "I'm not sure I understood that command. Could you rephrase it or try a different approach? I'm here to help with any aspect of your music production.";
  }
  
  return "I didn't catch that. Say 'Hey Daw Pal' and try again.";
}
