// Simple Web Audio-based MIDI synth for playback

export class MidiSynth {
  private audioContext: AudioContext;
  private activeNotes: Map<number, { oscillator: OscillatorNode; gain: GainNode }> = new Map();

  constructor() {
    this.audioContext = new AudioContext();
  }

  noteOn(pitch: number, velocity: number) {
    // Stop existing note if playing
    this.noteOff(pitch);

    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();

    // Simple sine wave
    oscillator.type = 'sine';
    oscillator.frequency.value = this.midiNoteToFrequency(pitch);

    // Velocity to gain (0-127 -> 0-0.3)
    const gain = (velocity / 127) * 0.3;
    gainNode.gain.setValueAtTime(gain, this.audioContext.currentTime);

    oscillator.connect(gainNode);
    gainNode.connect(this.audioContext.destination);

    oscillator.start();

    this.activeNotes.set(pitch, { oscillator, gain: gainNode });
  }

  noteOff(pitch: number) {
    const note = this.activeNotes.get(pitch);
    if (!note) return;

    // Quick fade out
    const now = this.audioContext.currentTime;
    note.gain.gain.setValueAtTime(note.gain.gain.value, now);
    note.gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    note.oscillator.stop(now + 0.1);

    this.activeNotes.delete(pitch);
  }

  allNotesOff() {
    this.activeNotes.forEach((_, pitch) => this.noteOff(pitch));
  }

  private midiNoteToFrequency(note: number): number {
    // A4 (MIDI 69) = 440 Hz
    return 440 * Math.pow(2, (note - 69) / 12);
  }

  dispose() {
    this.allNotesOff();
    this.audioContext.close();
  }
}
