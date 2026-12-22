// Cozy 16-bit SNES/FM-inspired procedural Web Audio synth.
// Zero external MP3 dependencies; unlocks strictly after user gesture.

const SCALES = {
  meadow: [261.63, 293.66, 329.63, 392.0, 440.0, 523.25],
  cliffside: [293.66, 329.63, 392.0, 440.0, 493.88, 587.33],
  bamboo: [261.63, 293.66, 311.13, 392.0, 415.3, 523.25], // Hirajoshi tint
  lotus: [293.66, 349.23, 392.0, 440.0, 523.25, 659.25], // D minor 9 warmth
  ruins: [246.94, 293.66, 329.63, 369.99, 440.0, 493.88],
  shrine: [261.63, 329.63, 392.0, 493.88, 523.25, 659.25], // Music-box maj7
};

export class GardenAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.noiseBuffer = null;
    this.musicTimer = 0;
    this.noteIdx = 0;
  }

  unlock() {
    try {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return false;
        this.ctx = new AudioCtx();
        // Precompute short pink-tinted noise buffer for wind gust & splashes.
        const length = this.ctx.sampleRate * 1.2;
        const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        let prev = 0;
        for (let i = 0; i < length; i++) {
          const white = Math.random() * 2 - 1;
          prev = (prev + 0.04 * white) / 1.04;
          data[i] = prev * 2.4;
        }
        this.noiseBuffer = buffer;
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume();
      }
      return true;
    } catch (_err) {
      return false;
    }
  }

  setMuted(flag) {
    this.muted = Boolean(flag);
  }

  _tone(freqStart, freqEnd, duration, type, peakGain, delay = 0) {
    if (this.muted || !this.ctx || this.ctx.state !== "running") return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);
    }
    gain.gain.setValueAtTime(0.0008, now);
    gain.gain.linearRampToValueAtTime(peakGain, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  _noiseBurst(duration, centerHz, q, peakGain) {
    if (this.muted || !this.ctx || !this.noiseBuffer || this.ctx.state !== "running") return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(centerHz, now);
    filter.frequency.exponentialRampToValueAtTime(centerHz * 1.6, now + duration * 0.6);
    filter.Q.value = q;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0008, now);
    gain.gain.linearRampToValueAtTime(peakGain, now + Math.min(0.14, duration * 0.25));
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    src.start(now);
    src.stop(now + duration + 0.05);
  }

  tickAmbience(dt, musicKey, paused) {
    if (paused || this.muted || !this.ctx || this.ctx.state !== "running") return;
    this.musicTimer -= dt;
    if (this.musicTimer > 0) return;
    const scale = SCALES[musicKey] || SCALES.meadow;
    const pattern = [0, 2, 4, 3, 1, 5, 4, 2];
    const deg = pattern[this.noteIdx % pattern.length];
    this.noteIdx += 1;
    const freq = scale[deg];
    const slow = musicKey === "lotus" || musicKey === "shrine" || musicKey === "ruins";
    this._tone(freq, freq, slow ? 0.95 : 0.62, "triangle", slow ? 0.022 : 0.017);
    if (this.noteIdx % 4 === 1) {
      this._tone(scale[0] * 0.5, scale[0] * 0.5, 1.4, "sine", 0.018);
    }
    this.musicTimer = slow ? 0.92 : 0.68;
  }

  playJump() {
    this._tone(240, 410, 0.12, "triangle", 0.032);
  }

  playDoubleJump() {
    this._tone(440, 680, 0.16, "sine", 0.03);
    this._tone(660, 880, 0.12, "triangle", 0.018, 0.03);
  }

  playMushroom() {
    this._tone(180, 520, 0.22, "triangle", 0.052);
    this._tone(360, 720, 0.18, "sine", 0.024, 0.04);
  }

  playSplash() {
    this._noiseBurst(0.32, 620, 1.2, 0.06);
    this._tone(260, 130, 0.14, "sine", 0.025);
  }

  playSwimKick() {
    this._tone(190, 310, 0.1, "sine", 0.02);
    this._noiseBurst(0.14, 520, 2.0, 0.022);
  }

  playThornHit() {
    this._tone(210, 92, 0.19, "sawtooth", 0.038);
    this._noiseBurst(0.12, 1100, 1.8, 0.04);
  }

  playDeath() {
    this._tone(330, 260, 0.14, "triangle", 0.042, 0);
    this._tone(260, 196, 0.16, "triangle", 0.04, 0.11);
    this._tone(196, 130, 0.28, "sine", 0.038, 0.22);
  }

  playCrumble() {
    this._noiseBurst(0.24, 340, 1.6, 0.042);
    this._tone(150, 90, 0.18, "square", 0.016);
  }

  playWind() {
    this._noiseBurst(0.95, 780, 0.85, 0.048);
    this._tone(392, 466, 0.28, "sine", 0.02);
  }

  playLantern(lit = true) {
    if (lit) {
      this._tone(523.25, 523.25, 0.24, "triangle", 0.038);
      this._tone(659.25, 659.25, 0.32, "sine", 0.026, 0.07);
    } else {
      this._tone(329.63, 220, 0.18, "triangle", 0.025);
    }
  }

  playLetterOpen() {
    this._tone(523.25, 523.25, 0.28, "triangle", 0.048, 0);
    this._tone(659.25, 659.25, 0.32, "triangle", 0.042, 0.08);
    this._tone(783.99, 783.99, 0.48, "sine", 0.04, 0.16);
  }

  playFinale(complete = false) {
    const notes = complete
      ? [523.25, 659.25, 783.99, 987.77, 1046.5]
      : [392.0, 493.88, 587.33, 783.99];
    notes.forEach((n, idx) => {
      this._tone(n, n, 0.65, "triangle", 0.04, idx * 0.12);
    });
  }
}
