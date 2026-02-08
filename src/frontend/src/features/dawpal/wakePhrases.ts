const WAKE_PHRASES = [
  'hey daw pal',
  'hey dawpal',
  'hey daw paul',
  'hey daw paw',
  'hey draw pal',
  'hey dog pal',
  'hey dawn pal',
];

const WAKE_PHRASE_X = 'hey daw pal x';

export function detectWakePhrase(text: string): 'standard' | 'x' | null {
  const normalized = text.toLowerCase().trim();
  
  // Check for X variant first (more specific)
  if (normalized.includes(WAKE_PHRASE_X)) {
    return 'x';
  }
  
  // Check for standard wake phrases
  for (const phrase of WAKE_PHRASES) {
    if (normalized.includes(phrase)) {
      return 'standard';
    }
  }
  
  return null;
}
