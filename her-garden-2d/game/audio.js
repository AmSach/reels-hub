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
    this.rainNode = null;
    this.rainGain = null;
    this.rainTarget = 0;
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
        // Prepare continuous looping soft rain bed (starts silent, fades in during Act IV Lotus Pond).
        const rSrc = this.ctx.createBufferSource();
        rSrc.buffer = buffer;
        rSrc.loop = true;
        const rFilter = this.ctx.createBiquadFilter();
        rFilter.type = "bandpass";
        rFilter.frequency.value = 1150;
        rFilter.Q.value = 0.65;
        const rGain = this.ctx.createGain();
        rGain.gain.value = 0;
        rSrc.connect(rFilter);
        rFilter.connect(rGain);
        rGain.connect(this.ctx.destination);
        rSrc.start();
        this.rainNode = rSrc;
        this.rainGain = rGain;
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

  setRainLevel(level) {
    this.rainTarget = this.muted ? 0 : Math.max(0, Math.min(1, level)) * 0.055;
    if (this.rainGain && this.ctx && this.ctx.state === "running") {
      this.rainGain.gain.setTargetAtTime(this.rainTarget, this.ctx.currentTime, 0.25);
    }
  }

  tickAmbience(dt, musicKey, paused) {
    if (this.rainGain && this.ctx && this.ctx.state === "running") {
      const target = this.muted ? 0 : this.rainTarget;
      this.rainGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.25);
    }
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

  playBell(stepIdx = 0) {
    const freqs = [523.25, 659.25, 783.99, 1046.5];
    const base = freqs[Math.min(freqs.length - 1, stepIdx)];
    this._tone(base, base, 0.55, "sine", 0.055, 0);
    this._tone(base * 2, base * 2, 0.35, "triangle", 0.02, 0.02);
  }

  playGustWarn() {
    this._noiseBurst(0.55, 420, 1.5, 0.028);
  }

  playGustBlast() {
    this._noiseBurst(0.85, 680, 0.7, 0.05);
  }

  playPurr() {
    this._tone(110, 132, 0.26, "triangle", 0.032, 0);
    this._tone(146, 174, 0.24, "sine", 0.026, 0.14);
  }

  playShutter() {
    this._noiseBurst(0.08, 2200, 1.2, 0.055);
    this._tone(880, 1175, 0.12, "triangle", 0.024, 0.05);
  }

  playFrog() {
    this._tone(210, 320, 0.09, "triangle", 0.025, 0);
  }

  playButterfly() {
    this._tone(783.99, 1046.5, 0.22, "sine", 0.022, 0);
  }

  playPet() {
    this._tone(587.33, 783.99, 0.18, "triangle", 0.032, 0);
  }

  // Surface-matched foley (grass brush, crisp stone tap, wet mud squelch, puddle splash).
  playFootstep(surface = "grass", speedRatio = 0.6) {
    const vol = Math.max(0.008, Math.min(0.032, 0.012 + speedRatio * 0.018));
    if (surface === "mud") {
      this._noiseBurst(0.09, 280 + Math.random() * 90, 2.2, vol * 1.15);
      this._tone(115, 76, 0.06, "sine", vol * 0.7);
    } else if (surface === "puddle" || surface === "water") {
      this._noiseBurst(0.08, 920 + Math.random() * 240, 1.4, vol * 1.05);
    } else if (surface === "stone") {
      this._noiseBurst(0.04, 1550 + Math.random() * 320, 2.8, vol * 0.85);
      this._tone(310 + Math.random() * 40, 180, 0.035, "triangle", vol * 0.45);
    } else {
      this._noiseBurst(0.055, 680 + Math.random() * 180, 1.8, vol * 0.65);
    }
  }

  playLand(surface = "grass", intensity = 0.6) {
    const v = Math.max(0.015, Math.min(0.055, 0.018 + intensity * 0.032));
    if (surface === "mud") {
      this._noiseBurst(0.16, 260, 1.8, v * 1.1);
      this._tone(110, 62, 0.11, "sine", v * 0.8);
    } else if (surface === "puddle") {
      this._noiseBurst(0.16, 860, 1.2, v);
      this._tone(210, 120, 0.09, "sine", v * 0.5);
    } else if (surface === "stone") {
      this._noiseBurst(0.065, 1180, 2.2, v * 0.9);
      this._tone(185, 95, 0.07, "triangle", v * 0.55);
    } else {
      this._noiseBurst(0.09, 540, 1.6, v * 0.75);
      this._tone(140, 82, 0.06, "triangle", v * 0.4);
    }
  }

  playSkid(surface = "grass") {
    const hz = surface === "mud" ? 310 : surface === "stone" ? 1320 : 760;
    this._noiseBurst(0.12, hz, 1.9, 0.022);
  }

  playWash() {
    this._noiseBurst(0.18, 1240, 1.1, 0.026);
    this._tone(587.33, 880, 0.14, "sine", 0.016, 0.02);
  }

  playShakeOff() {
    this._noiseBurst(0.16, 1480, 1.0, 0.025);
    this._noiseBurst(0.12, 920, 1.4, 0.018);
  }

  playBirdFlush() {
    this._tone(1180, 1560, 0.07, "sine", 0.022, 0);
    this._tone(1380, 1780, 0.06, "sine", 0.016, 0.05);
    this._noiseBurst(0.14, 1750, 1.3, 0.018);
  }

  playLocked() {
    this._tone(220, 175, 0.11, "triangle", 0.026, 0);
    this._tone(175, 145, 0.12, "triangle", 0.022, 0.08);
  }

  playItemPickup() {
    this._tone(587.33, 783.99, 0.12, "triangle", 0.036, 0);
    this._tone(880, 1174.66, 0.22, "sine", 0.03, 0.06);
  }

  playTaskUnlock() {
    [523.25, 659.25, 783.99, 1046.5].forEach((n, idx) => {
      this._tone(n, n, 0.28, "triangle", 0.036, idx * 0.07);
    });
  }

  playSecretChime() {
    [392.0, 493.88, 587.33, 739.99, 987.77, 1174.66].forEach((n, idx) => {
      this._tone(n, n, 0.55, "sine", 0.032, idx * 0.11);
    });
  }

  playGrand100Fanfare() {
    const chord = [261.63, 329.63, 392.0, 523.25, 659.25, 783.99, 1046.5];
    chord.forEach((n, idx) => {
      this._tone(n, n, 0.95, idx < 3 ? "triangle" : "sine", 0.032, idx * 0.14);
    });
    // Rising sparkle arpeggio through Phase 2 & 3!
    const arp = [523.25, 587.33, 659.25, 783.99, 987.77, 1046.5, 1318.51];
    arp.forEach((n, idx) => {
      this._tone(n, n, 0.65, "sine", 0.024, 2.8 + idx * 0.16);
    });
    [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((n, idx) => {
      this._tone(n, n, 1.35, "triangle", 0.034, 8.8 + idx * 0.08);
    });
  }

  playAppleDrop() {
    this._tone(340, 190, 0.08, "triangle", 0.028, 0);
    this._tone(210, 130, 0.07, "sine", 0.02, 0.09);
  }

  playStoneClack(pitchBoost = 0) {
    this._noiseBurst(0.05, 1350 + pitchBoost * 160, 2.6, 0.038);
    this._tone(340 + pitchBoost * 55, 190, 0.045, "triangle", 0.022);
  }

  playWellPlop() {
    this._tone(420, 160, 0.14, "sine", 0.032, 0.24);
    this._tone(640, 880, 0.24, "sine", 0.02, 0.34);
  }

  playCorkPop() {
    this._tone(220, 560, 0.06, "triangle", 0.035, 0);
    this._tone(783.99, 1174.66, 0.28, "sine", 0.022, 0.05);
  }

  playSip() {
    this._tone(440, 523.25, 0.18, "sine", 0.022, 0);
    this._tone(659.25, 659.25, 0.24, "triangle", 0.018, 0.12);
  }

  playPedestal(noteIdx = 0) {
    const freqs = [392.0, 493.88, 587.33, 783.99];
    const f = freqs[noteIdx % freqs.length];
    this._tone(f, f, 0.72, "triangle", 0.042, 0);
    this._tone(f * 2, f * 2, 0.55, "sine", 0.02, 0.04);
  }

  playPebbleSkip() {
    [0, 0.14, 0.25, 0.34].forEach((d, idx) => {
      this._tone(540 + idx * 85, 290, 0.055, "sine", 0.026 - idx * 0.004, d);
    });
  }

  playLanternLaunch() {
    this._noiseBurst(0.28, 520, 1.1, 0.022);
    this._tone(392.0, 783.99, 0.55, "sine", 0.024, 0.04);
  }

  playSidequestDone() {
    [440, 554.37, 659.25, 880].forEach((n, idx) => {
      this._tone(n, n, 0.36, "triangle", 0.038, idx * 0.08);
    });
  }

  playLanternBounce(comboIdx = 0) {
    const scale = [392.0, 440.0, 523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
    const f = scale[Math.min(scale.length - 1, comboIdx)];
    this._tone(f, f * 1.06, 0.22, "triangle", 0.044, 0);
    this._tone(f * 2, f * 2, 0.18, "sine", 0.018, 0.03);
  }

  playUpdraftWhoosh() {
    this._noiseBurst(0.26, 620, 1.4, 0.022);
  }

  // Tactile fabric-pop sound for the opening/closing red lacquer umbrella!
  playUmbrellaOpen() {
    this._noiseBurst(0.11, 560, 1.2, 0.042);
    this._tone(160, 320, 0.09, "triangle", 0.028);
    this._tone(520, 720, 0.07, "sine", 0.012, 0.05);
  }

  playUmbrellaClose() {
    this._noiseBurst(0.09, 440, 1.4, 0.026);
    this._tone(280, 150, 0.08, "triangle", 0.018);
  }

  // Warm gentle 4-note seasonal chord swell when crossing Spring -> Autumn -> Monsoon -> Winter!
  playSeasonShift(seasonIdx = 0) {
    const chords = [
      [329.63, 392.0, 493.88, 659.25], // Spring: sunlit Em7/G
      [293.66, 369.99, 440.0, 587.33], // Autumn: amber Dmaj
      [261.63, 311.13, 392.0, 466.16], // Monsoon: misty Cm7
      [293.66, 440.0, 523.25, 659.25], // Winter: starlight crystalline Dm9
    ];
    const notes = chords[seasonIdx % chords.length];
    notes.forEach((n, idx) => {
      this._tone(n, n, 1.15, idx < 2 ? "triangle" : "sine", 0.022, idx * 0.11);
    });
    this._noiseBurst(0.65, seasonIdx === 2 ? 980 : 620, 0.85, 0.018);
  }
}
