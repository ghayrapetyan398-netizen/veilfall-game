// Web Audio API Procedural Dark Fantasy Ambient Music & SFX

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.ambientTimer = null;
    this.currentRegion = 'odd_inn';
    this.stepIdx = 0;
  }

  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.startAmbient();
  }

  setMuted(m) {
    this.muted = m;
  }

  setRegion(regionId) {
    this.currentRegion = regionId;
  }

  startAmbient() {
    if (this.ambientTimer) return;
    const scales = {
      odd_inn: [220, 261.63, 329.63, 392.0, 293.66],
      forest_road: [196, 246.94, 293.66, 369.99, 329.63],
      carnivalia: [261.63, 311.13, 392.0, 466.16, 349.23],
      hollow_fields: [146.83, 174.61, 220.0, 233.08, 196.0],
      wonderwood: [246.94, 329.63, 369.99, 493.88, 440.0],
      mountain_pass: [174.61, 220.0, 261.63, 349.23, 329.63],
      astervale: [196.0, 233.08, 293.66, 392.0, 349.23],
      ancient_temple: [130.81, 155.56, 196.0, 207.65, 261.63]
    };

    this.ambientTimer = setInterval(() => {
      if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
      const notes = scales[this.currentRegion] || scales.odd_inn;
      const freq = notes[this.stepIdx % notes.length];
      this.stepIdx++;
      const now = this.ctx.currentTime;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();
      osc.type = this.currentRegion === 'ancient_temple' ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(freq * 0.5, now);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(520, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.032, now + 0.9);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.8);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 2.9);
    }, 2400);
  }

  playTone(freq, dur, type = 'triangle', vol = 0.12, slideTo = null) {
    if (this.muted || !this.ctx) return;
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + dur);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  swordSlash(combo = 1) {
    this.playTone(260 + combo * 55, 0.13, 'sawtooth', 0.09, 95);
  }
  hitEnemy() {
    this.playTone(150, 0.12, 'square', 0.11, 65);
  }
  hitPlayer() {
    this.playTone(110, 0.2, 'sawtooth', 0.14, 52);
  }
  dodge() {
    this.playTone(320, 0.15, 'sine', 0.07, 140);
  }
  veilPulse() {
    this.playTone(440, 0.45, 'sawtooth', 0.12, 110);
    this.playTone(660, 0.4, 'sine', 0.09, 220);
  }
  potion() {
    this.playTone(420, 0.18, 'sine', 0.1, 720);
  }
  questDone() {
    this.playTone(523.25, 0.16, 'triangle', 0.11);
    setTimeout(() => this.playTone(659.25, 0.16, 'triangle', 0.11), 110);
    setTimeout(() => this.playTone(783.99, 0.32, 'triangle', 0.12), 220);
  }
  uiClick() {
    this.playTone(520, 0.06, 'triangle', 0.06, 640);
  }
  bossRoar() {
    this.playTone(95, 0.7, 'sawtooth', 0.16, 42);
  }
}

export const sound = new SoundEngine();
