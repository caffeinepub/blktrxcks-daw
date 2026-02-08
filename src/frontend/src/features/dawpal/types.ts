export type DawPalMode = 'standard' | 'x';

export type DawPalState = 
  | 'idle'
  | 'listening-for-wake'
  | 'awaiting-command'
  | 'speaking'
  | 'deactivated';

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

export interface VoiceSettings {
  enabled: boolean;
  voiceGender: 'male' | 'female';
}
