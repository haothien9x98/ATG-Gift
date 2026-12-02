// Procedural Web Audio API ambient music box & chimes (zero external audio dependencies)
export class Soundscape {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.isPlaying = false;
    this.timerId = null;
    this.step = 0;
    // Romantic Lydian / Major-9th music box arpeggio frequencies (Hz)
    this.melody = [
      523.25, 659.25, 783.99, 987.77, // C5 E5 G5 B5
      880.0, 659.25, 783.99, 1046.5,  // A5 E5 G5 C6
      587.33, 739.99, 880.0, 1174.66, // D5 F#5 A5 D6
      987.77, 783.99, 659.25, 587.33  // B5 G5 E5 D5
    ];
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.22;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return true;
  }

  playTone(freq, duration = 2.2, volume = 0.14, type = 'sine', delay = 0) {
    if (!this.ensureContext()) return;
    const now = this.ctx.currentTime + delay;

    const osc = this.ctx.createOscillator();
    const overtone = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const overtoneGain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    overtoneGain.gain.setValueAtTime(0.0001, now);
    overtoneGain.gain.exponentialRampToValueAtTime(volume * 0.18, now + 0.02);
    overtoneGain.gain.exponentialRampToValueAtTime(0.0001, now + duration * 0.55);

    osc.connect(gain);
    overtone.connect(overtoneGain);
    overtoneGain.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + duration + 0.05);
    overtone.stop(now + duration + 0.05);
  }

  startAmbient() {
    if (this.isPlaying) return;
    if (!this.ensureContext()) return;
    this.isPlaying = true;
    const tick = () => {
      if (!this.isPlaying) return;
      const note = this.melody[this.step % this.melody.length];
      this.playTone(note, 2.8, 0.1, 'sine');
      // Soft bass pad every 4 notes
      if (this.step % 4 === 0) {
        const bassNotes = [261.63, 220.0, 293.66, 196.0];
        const bass = bassNotes[Math.floor(this.step / 4) % bassNotes.length];
        this.playTone(bass, 4.2, 0.06, 'sine');
      }
      this.step++;
      this.timerId = setTimeout(tick, 920);
    };
    tick();
  }

  stopAmbient() {
    this.isPlaying = false;
    if (this.timerId) {
      clearTimeout(this.timerId);
      this.timerId = null;
    }
  }

  toggleAmbient() {
    if (this.isPlaying) {
      this.stopAmbient();
    } else {
      this.startAmbient();
    }
    return this.isPlaying;
  }

  playRevealChord() {
    const chord = [523.25, 659.25, 783.99, 987.77, 1318.51];
    chord.forEach((f, idx) => {
      this.playTone(f, 3.4, 0.12, 'sine', idx * 0.09);
    });
  }

  playMemoryChime() {
    this.playTone(783.99, 1.8, 0.12, 'sine', 0);
    this.playTone(1046.5, 2.2, 0.1, 'sine', 0.08);
  }

  playWishSparkle() {
    const sparkle = [659.25, 880.0, 1174.66, 1567.98];
    sparkle.forEach((f, idx) => {
      this.playTone(f, 1.4, 0.08, 'triangle', idx * 0.06);
    });
  }
}
