// Procedural Web Audio API multi-mood romantic soundscape (zero external audio dependencies)
export class Soundscape {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.isPlaying = false;
    this.timerId = null;
    this.step = 0;
    this.mood = 'musicbox';

    this.tracks = {
      musicbox: {
        tempoMs: 920,
        wave: 'sine',
        overtoneRatio: 2,
        melody: [
          523.25, 659.25, 783.99, 987.77,
          880.0, 659.25, 783.99, 1046.5,
          587.33, 739.99, 880.0, 1174.66,
          987.77, 783.99, 659.25, 587.33
        ],
        bass: [261.63, 220.0, 293.66, 196.0]
      },
      piano: {
        tempoMs: 1350,
        wave: 'triangle',
        overtoneRatio: 1.5,
        melody: [
          392.0, 493.88, 587.33, 739.99,
          659.25, 493.88, 587.33, 783.99,
          440.0, 523.25, 659.25, 783.99,
          587.33, 493.88, 392.0, 329.63
        ],
        bass: [196.0, 164.81, 220.0, 146.83]
      },
      harp: {
        tempoMs: 780,
        wave: 'sine',
        overtoneRatio: 3,
        // Serene Japanese Hirajoshi / Sakura pentatonic scale
        melody: [
          440.0, 493.88, 523.25, 659.25,
          783.99, 659.25, 523.25, 493.88,
          523.25, 659.25, 880.0, 783.99,
          659.25, 523.25, 493.88, 440.0
        ],
        bass: [220.0, 174.61, 196.0, 164.81]
      }
    };
  }

  setMood(moodId) {
    if (!this.tracks[moodId]) return;
    this.mood = moodId;
    this.step = 0;
    if (this.isPlaying) {
      this.stopAmbient();
      this.startAmbient();
    }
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

  playTone(freq, duration = 2.2, volume = 0.14, type = 'sine', delay = 0, overtoneRatio = 2) {
    if (!this.ensureContext()) return;
    const now = this.ctx.currentTime + delay;

    const osc = this.ctx.createOscillator();
    const overtone = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const overtoneGain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * overtoneRatio, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    overtoneGain.gain.setValueAtTime(0.0001, now);
    overtoneGain.gain.exponentialRampToValueAtTime(volume * 0.16, now + 0.02);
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
      const track = this.tracks[this.mood] || this.tracks.musicbox;
      const note = track.melody[this.step % track.melody.length];
      this.playTone(note, 2.8, 0.1, track.wave, 0, track.overtoneRatio);
      if (this.step % 4 === 0) {
        const bass = track.bass[Math.floor(this.step / 4) % track.bass.length];
        this.playTone(bass, 4.2, 0.06, 'sine', 0, 2);
      }
      this.step++;
      this.timerId = setTimeout(tick, track.tempoMs);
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
