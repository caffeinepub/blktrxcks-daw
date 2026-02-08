import type { DawPalMode } from '../types';

export interface CommandResponse {
  text: string;
  action?: string;
  payload?: any;
}

export function handleStandardCommand(command: string, mode: DawPalMode): CommandResponse | null {
  const normalized = command.toLowerCase().trim();

  // Transport controls
  if (normalized.includes('play') && !normalized.includes('stop')) {
    return {
      text: 'Starting playback.',
      action: 'transport-play'
    };
  }

  if (normalized.includes('stop')) {
    return {
      text: 'Stopping playback.',
      action: 'transport-stop'
    };
  }

  if (normalized.includes('record')) {
    return {
      text: 'Toggling recording.',
      action: 'transport-record'
    };
  }

  // Metronome
  if (normalized.includes('metronome')) {
    return {
      text: 'Toggling metronome.',
      action: 'transport-metronome'
    };
  }

  // Tempo
  const tempoMatch = normalized.match(/(?:set\s+)?tempo\s+(?:to\s+)?(\d+)/i) || 
                     normalized.match(/(\d+)\s+bpm/i);
  if (tempoMatch) {
    const bpm = parseInt(tempoMatch[1], 10);
    if (bpm >= 20 && bpm <= 300) {
      return {
        text: `Setting tempo to ${bpm} BPM.`,
        action: 'transport-tempo',
        payload: bpm
      };
    }
  }

  // Navigation - Account
  if (normalized.includes('account') || normalized.includes('profile') || normalized.includes('settings')) {
    return {
      text: 'Opening account section.',
      action: 'open-account'
    };
  }

  // Check for updates
  if (normalized.includes('check') && normalized.includes('update')) {
    return {
      text: 'Checking for updates... You are running the latest version of BLKTRXCKS DAW.',
      action: 'open_updates'
    };
  }

  // Help
  if (normalized.includes('help')) {
    return {
      text: 'I can help you with music production, beat creation, recording, mixing, and more. Try saying "What can you do" to learn about my capabilities.',
      action: 'open_help'
    };
  }

  // What can you do
  if (normalized.includes('what') && (normalized.includes('can you do') || normalized.includes('can you'))) {
    return {
      text: 'I can control your DAW, help with recording, create beats, manage tracks, apply effects, and guide you through music production. I understand voice and text commands.',
    };
  }

  // Explain commands
  if (normalized.includes('explain') && normalized.includes('command')) {
    return {
      text: 'I support commands like: Play, Stop, Record, Metronome, Set tempo, Open account, Check for updates, Help, and more. Each command helps you control the DAW hands-free.',
    };
  }

  // Deactivation commands
  if (
    normalized.includes('go back to your planet') ||
    normalized.includes('return to planet daw') ||
    normalized.includes('deactivate')
  ) {
    return {
      text: 'Returning to Planet Daw. Say "Hey Daw Pal" when you need me again.',
      action: 'deactivate'
    };
  }

  // Membership benefits
  if (normalized.includes('membership') || normalized.includes('tier') || normalized.includes('benefit')) {
    return {
      text: 'We offer four tiers: Free with basic controls, K-Silver at $4.99/month with full mute capability, K-Gold at $9.99/month with enhanced features, and K-Diamond at $15.99/month with full access to all features.',
    };
  }

  return null;
}
