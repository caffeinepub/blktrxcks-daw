let currentUtterance: SpeechSynthesisUtterance | null = null;

export function speak(text: string, voiceGender: 'male' | 'female' = 'male', onEnd?: () => void) {
  if (!('speechSynthesis' in window)) {
    console.warn('Speech synthesis not supported');
    onEnd?.();
    return;
  }

  // Cancel any ongoing speech
  cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  currentUtterance = utterance;

  // Get available voices
  const voices = window.speechSynthesis.getVoices();
  
  // Try to find a voice matching the gender preference
  const preferredVoice = voices.find(voice => {
    const name = voice.name.toLowerCase();
    if (voiceGender === 'female') {
      return name.includes('female') || name.includes('woman') || name.includes('samantha') || name.includes('victoria');
    } else {
      return name.includes('male') || name.includes('man') || name.includes('daniel') || name.includes('alex');
    }
  });

  if (preferredVoice) {
    utterance.voice = preferredVoice;
  }

  utterance.rate = 1.0;
  utterance.pitch = 1.0;
  utterance.volume = 1.0;

  utterance.onend = () => {
    currentUtterance = null;
    onEnd?.();
  };

  utterance.onerror = () => {
    currentUtterance = null;
    onEnd?.();
  };

  window.speechSynthesis.speak(utterance);
}

export function cancel() {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
    currentUtterance = null;
  }
}

export function isSpeaking(): boolean {
  return currentUtterance !== null && window.speechSynthesis.speaking;
}
