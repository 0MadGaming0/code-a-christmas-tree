/**
 * Carol of the Bells — Procedural Web Audio API Instrumental Engine
 * Arrangement of the traditional public-domain melody "Shchedryk"
 * (Mykola Leontovych, 1914) in G minor, 3/4 time.
 *
 * Uses additive bell synthesis, velvet filtered string pads, subtle
 * sleigh-bell shimmer, and a procedurally generated hall reverb.
 */

const NOTE_FREQ = {
  G2: 98.0,
  A2: 110.0,
  Bb2: 116.54,
  C3: 130.81,
  D3: 146.83,
  Eb3: 155.56,
  F3: 174.61,
  'F#3': 185.0,
  G3: 196.0,
  A3: 220.0,
  Bb3: 233.08,
  C4: 261.63,
  D4: 293.66,
  Eb4: 311.13,
  F4: 349.23,
  'F#4': 369.99,
  G4: 392.0,
  A4: 440.0,
  Bb4: 466.16,
  C5: 523.25,
  D5: 587.33,
  Eb5: 622.25,
  F5: 698.46,
  'F#5': 739.99,
  G5: 783.99,
  A5: 880.0,
  Bb5: 932.33,
};

// Helper: [noteName, offsetInBeats, durationInBeats, velocity]
const ostinato = (octave = 4, vel = 0.62) => [
  [`Bb${octave}`, 0, 1.0, vel],
  [`A${octave}`, 1.0, 0.5, vel * 0.8],
  [`Bb${octave}`, 1.5, 0.5, vel * 0.85],
  [`G${octave}`, 2.0, 1.0, vel * 0.92],
];

const highOstinato = (vel = 0.65) => [
  ['D5', 0, 1.0, vel],
  ['C5', 1.0, 0.5, vel * 0.8],
  ['D5', 1.5, 0.5, vel * 0.85],
  ['Bb4', 2.0, 1.0, vel * 0.92],
];

/**
 * Build the 28-measure looping Carol of the Bells score (3/4 time).
 * Every measure lasts exactly 3.0 beats.
 */
function createScore() {
  const measures = [];

  // 1–4: Delicate solo bell intro
  for (let i = 0; i < 4; i++) {
    measures.push({
      bells: ostinato(4, 0.42 + i * 0.06),
      chimes: i === 3 ? [['G5', 0, 2.5, 0.16]] : [],
      pad: i >= 2 ? [['G3', 0, 3.0, 0.18], ['Bb3', 0, 3.0, 0.14]] : [],
      sleigh: false,
    });
  }

  // 5–8: Iconic descending bass enters (G → F → Eb → D)
  const descBass = ['G3', 'F3', 'Eb3', 'D3'];
  const descFifth = ['D4', 'C4', 'Bb3', 'A3'];
  const descLow = ['G2', 'F3', 'Eb3', 'D3'];
  for (let i = 0; i < 4; i++) {
    measures.push({
      bells: ostinato(4, 0.62),
      chimes: i % 2 === 0 ? [['D5', 0, 2.2, 0.14]] : [['Bb4', 0, 2.2, 0.12]],
      pad: [
        [descLow[i], 0, 3.0, 0.28],
        [descBass[i], 0, 3.0, 0.22],
        [descFifth[i], 0, 3.0, 0.14],
      ],
      sleigh: true,
    });
  }

  // 9–12: Elevated chorus harmony (D5-C5-D5-Bb4 over ostinato)
  for (let i = 0; i < 4; i++) {
    measures.push({
      bells: [...ostinato(4, 0.46), ...highOstinato(0.68)],
      chimes: [[i === 3 ? 'F#5' : 'G5', 0, 1.5, 0.12]],
      pad: [
        [descLow[i], 0, 3.0, 0.34],
        [descBass[i], 0, 3.0, 0.24],
        [descFifth[i], 0, 3.0, 0.16],
      ],
      sleigh: true,
    });
  }

  // 13–16: Soaring climax ("Merry, merry, merry, merry Christmas!")
  measures.push({
    bells: [
      ['G5', 0, 1.0, 0.72],
      ['G5', 1.0, 0.5, 0.62],
      ['G5', 1.5, 0.5, 0.66],
      ['F5', 2.0, 0.5, 0.64],
      ['Eb5', 2.5, 0.5, 0.64],
      ...ostinato(4, 0.38),
    ],
    chimes: [['G5', 0, 2.8, 0.2]],
    pad: [
      ['G2', 0, 3.0, 0.38],
      ['G3', 0, 3.0, 0.24],
      ['Bb3', 0, 3.0, 0.2],
      ['D4', 0, 3.0, 0.18],
    ],
    sleigh: true,
  });

  measures.push({
    bells: [
      ['D5', 0, 1.0, 0.72],
      ['D5', 1.0, 0.5, 0.62],
      ['D5', 1.5, 0.5, 0.66],
      ['C5', 2.0, 0.5, 0.64],
      ['Bb4', 2.5, 0.5, 0.62],
      ...ostinato(4, 0.34),
    ],
    chimes: [['F5', 0, 2.4, 0.15]],
    pad: [
      ['D3', 0, 3.0, 0.36],
      ['F3', 0, 3.0, 0.24],
      ['Bb3', 0, 3.0, 0.2],
    ],
    sleigh: true,
  });

  measures.push({
    bells: [
      ['C5', 0, 1.0, 0.72],
      ['C5', 1.0, 0.5, 0.62],
      ['C5', 1.5, 0.5, 0.66],
      ['D5', 2.0, 0.5, 0.64],
      ['C5', 2.5, 0.5, 0.62],
      ['G4', 0, 3.0, 0.28],
    ],
    chimes: [['Eb5', 0, 2.6, 0.16]],
    pad: [
      ['C3', 0, 3.0, 0.36],
      ['Eb3', 0, 3.0, 0.24],
      ['G3', 0, 3.0, 0.2],
    ],
    sleigh: true,
  });

  measures.push({
    bells: [
      ['G4', 0, 0.5, 0.58],
      ['A4', 0.5, 0.5, 0.6],
      ['Bb4', 1.0, 0.5, 0.64],
      ['C5', 1.5, 0.5, 0.68],
      ['D5', 2.0, 0.5, 0.72],
      ['Eb5', 2.5, 0.5, 0.7],
    ],
    chimes: [['D5', 0, 2.8, 0.18]],
    pad: [
      ['D3', 0, 3.0, 0.38],
      ['F#3', 0, 3.0, 0.22],
      ['A3', 0, 3.0, 0.2],
    ],
    sleigh: true,
  });

  // 17–20: Tender shimmering bridge ("Ding dong, ding dong")
  const bridgeBass = ['G2', 'D3', 'Eb3', 'D3'];
  for (let i = 0; i < 4; i++) {
    measures.push({
      bells: [
        [i % 2 === 0 ? 'D5' : 'C5', 0, 1.5, 0.58],
        ['G4', 1.5, 1.5, 0.45],
        ...ostinato(4, 0.38),
      ],
      chimes: [[i % 2 === 0 ? 'Bb5' : 'A5', 0, 2.2, 0.13]],
      pad: [
        [bridgeBass[i], 0, 3.0, 0.26],
        [i === 3 ? 'F#3' : 'G3', 0, 3.0, 0.18],
      ],
      sleigh: false,
    });
  }

  // 21–24: Radiant full bell reprise (octaves + sparkling cascade)
  for (let i = 0; i < 4; i++) {
    measures.push({
      bells: [...ostinato(4, 0.55), ...ostinato(5, 0.38)],
      chimes: [
        [i === 0 ? 'G5' : i === 1 ? 'F5' : i === 2 ? 'Eb5' : 'D5', 0, 1.5, 0.18],
        [i === 3 ? 'A5' : 'Bb5', 1.5, 1.5, 0.14],
      ],
      pad: [
        [descLow[i], 0, 3.0, 0.38],
        [descBass[i], 0, 3.0, 0.24],
        [descFifth[i], 0, 3.0, 0.2],
      ],
      sleigh: true,
    });
  }

  // 25–28: Gentle resolving outro into a warm glowing chord
  for (let i = 0; i < 3; i++) {
    measures.push({
      bells: ostinato(4, 0.56 - i * 0.12),
      chimes: i === 2 ? [['D5', 0, 2.8, 0.14]] : [],
      pad: [
        [i === 2 ? 'D3' : 'G2', 0, 3.0, 0.22 - i * 0.04],
        ['Bb3', 0, 3.0, 0.14 - i * 0.02],
      ],
      sleigh: false,
    });
  }

  // Final radiant G minor resolution bar
  measures.push({
    bells: [
      ['G4', 0, 3.0, 0.62],
      ['Bb4', 0.12, 2.88, 0.42],
      ['D5', 0.24, 2.76, 0.44],
      ['G5', 0.36, 2.64, 0.36],
    ],
    chimes: [['G5', 0, 3.2, 0.2]],
    pad: [
      ['G2', 0, 3.2, 0.3],
      ['D3', 0, 3.2, 0.2],
      ['G3', 0, 3.2, 0.18],
    ],
    sleigh: true,
  });

  return measures;
}

export class CarolAudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.dryGain = null;
    this.reverbGain = null;
    this.convolver = null;
    this.noiseBuffer = null;

    this.score = createScore();
    this.bpm = 156;
    this.beatDuration = 60 / this.bpm;
    this.beatsPerMeasure = 3;

    this.isPlaying = false;
    this.isMuted = false;
    this.volume = 0.65;

    this.currentMeasure = 0;
    this.nextMeasureTime = 0;
    this.schedulerTimer = null;

    // Smoothed reactive energy for visual synchronization
    this.pulseEnergy = 0;
    this.trebleEnergy = 0;
    this.bassEnergy = 0;
    this.visualQueue = [];

    // Cooldown guard to prevent duplicate overlapping sound effects
    this.lastHoHoHoAt = 0;

    // Dedicated uploaded Santa "HO HO HO" audio clip (no TTS / synthetic voice)
    this.santaAudio = typeof Audio !== 'undefined' ? new Audio('./santa-hohoho.mp3') : null;
    this.speechUnlocked = false;
    this.onSpeechLine = null;
    if (this.santaAudio) {
      this.santaAudio.preload = 'auto';
      this.santaAudio.volume = this.volume;
      this.santaAudio.addEventListener('play', () => {
        if (typeof this.onSpeechLine === 'function') {
          this.onSpeechLine('HO! HO! HO!');
        }
      });
      this.santaAudio.addEventListener('ended', () => {
        if (typeof this.onSpeechLine === 'function') {
          this.onSpeechLine('');
        }
      });
      this.santaAudio.addEventListener('error', () => {
        if (typeof this.onSpeechLine === 'function') {
          this.onSpeechLine('');
        }
      });
    }
  }

  unlockSpeech() {
    this.speechUnlocked = true;
  }

  _ensureContext() {
    if (this.ctx) return;

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) {
      throw new Error('Web Audio API is not supported in this browser.');
    }

    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this.isMuted ? 0 : this.volume;

    // Subtle soft compressor to keep stacked bells silky and clean
    const compressor = this.ctx.createDynamicsCompressor();
    compressor.threshold.value = -16;
    compressor.knee.value = 18;
    compressor.ratio.value = 3.2;
    compressor.attack.value = 0.008;
    compressor.release.value = 0.22;

    this.dryGain = this.ctx.createGain();
    this.dryGain.gain.value = 0.78;

    this.reverbGain = this.ctx.createGain();
    this.reverbGain.gain.value = 0.42;

    this.convolver = this.ctx.createConvolver();
    this.convolver.buffer = this._createReverbImpulse(2.7, 2.4);

    this.dryGain.connect(compressor);
    this.reverbGain.connect(this.convolver);
    this.convolver.connect(compressor);

    compressor.connect(this.masterGain);
    this.masterGain.connect(this.ctx.destination);

    this.noiseBuffer = this._createNoiseBuffer();
  }

  _createReverbImpulse(duration, decay) {
    const rate = this.ctx.sampleRate;
    const length = Math.floor(rate * duration);
    const impulse = this.ctx.createBuffer(2, length, rate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        const t = i / length;
        const env = Math.pow(1 - t, decay);
        data[i] = (Math.random() * 2 - 1) * env * 0.55;
      }
    }
    return impulse;
  }

  _createNoiseBuffer() {
    const rate = this.ctx.sampleRate;
    const length = Math.floor(rate * 0.25);
    const buffer = this.ctx.createBuffer(1, length, rate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  _playBell(freq, startTime, duration, velocity) {
    const ctx = this.ctx;
    const amp = velocity * 0.22;
    const release = Math.max(0.55, duration * 1.65);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(amp, startTime + 0.006);
    env.gain.exponentialRampToValueAtTime(amp * 0.34, startTime + 0.14);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + release);

    // Warm celesta/bell additive partials
    const partials = [
      { ratio: 1.0, gain: 1.0, type: 'sine' },
      { ratio: 2.0, gain: 0.34, type: 'triangle' },
      { ratio: 3.0, gain: 0.16, type: 'sine' },
      { ratio: 4.07, gain: 0.09, type: 'sine' },
    ];

    for (const p of partials) {
      const osc = ctx.createOscillator();
      osc.type = p.type;
      osc.frequency.setValueAtTime(freq * p.ratio, startTime);

      const pGain = ctx.createGain();
      pGain.gain.value = p.gain;

      osc.connect(pGain);
      pGain.connect(env);
      osc.start(startTime);
      osc.stop(startTime + release + 0.05);
    }

    env.connect(this.dryGain);
    env.connect(this.reverbGain);
  }

  _playChime(freq, startTime, duration, velocity) {
    const ctx = this.ctx;
    const release = Math.max(1.2, duration * 1.5);
    const amp = velocity * 0.18;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(amp, startTime + 0.012);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + release);

    const osc1 = ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, startTime);

    const osc2 = ctx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 2.756, startTime);
    const modGain = ctx.createGain();
    modGain.gain.setValueAtTime(0.22, startTime);
    modGain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.55);

    osc1.connect(env);
    osc2.connect(modGain);
    modGain.connect(env);

    env.connect(this.dryGain);
    env.connect(this.reverbGain);

    osc1.start(startTime);
    osc2.start(startTime);
    osc1.stop(startTime + release + 0.05);
    osc2.stop(startTime + release + 0.05);
  }

  _playPad(freq, startTime, duration, velocity) {
    const ctx = this.ctx;
    const amp = velocity * 0.13;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(amp, startTime + 0.24);
    env.gain.setValueAtTime(amp * 0.85, startTime + Math.max(0.28, duration - 0.3));
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration + 0.35);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(520, startTime);
    filter.Q.value = 0.8;

    const oscA = ctx.createOscillator();
    oscA.type = 'sawtooth';
    oscA.frequency.setValueAtTime(freq, startTime);
    oscA.detune.value = -5;

    const oscB = ctx.createOscillator();
    oscB.type = 'triangle';
    oscB.frequency.setValueAtTime(freq, startTime);
    oscB.detune.value = 5;

    oscA.connect(filter);
    oscB.connect(filter);
    filter.connect(env);
    env.connect(this.dryGain);
    env.connect(this.reverbGain);

    oscA.start(startTime);
    oscB.start(startTime);
    oscA.stop(startTime + duration + 0.42);
    oscB.stop(startTime + duration + 0.42);
  }

  _playSleighMist(startTime) {
    const ctx = this.ctx;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const hp = ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.setValueAtTime(6800, startTime);
    hp.Q.value = 2.6;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(0.032, startTime + 0.015);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.16);

    src.connect(hp);
    hp.connect(env);
    env.connect(this.reverbGain);

    src.start(startTime);
    src.stop(startTime + 0.18);
  }

  _scheduleMeasure(measureIndex, startTime) {
    const measure = this.score[measureIndex];
    const bd = this.beatDuration;

    for (const [note, offset, dur, vel] of measure.bells) {
      const freq = NOTE_FREQ[note];
      if (!freq) continue;
      const t = startTime + offset * bd;
      this._playBell(freq, t, dur * bd, vel);
      this.visualQueue.push({
        time: t,
        type: 'bell',
        strength: vel,
      });
    }

    for (const [note, offset, dur, vel] of measure.chimes) {
      const freq = NOTE_FREQ[note];
      if (!freq) continue;
      const t = startTime + offset * bd;
      this._playChime(freq, t, dur * bd, vel);
      this.visualQueue.push({
        time: t,
        type: 'chime',
        strength: vel * 2.2,
      });
    }

    for (const [note, offset, dur, vel] of measure.pad) {
      const freq = NOTE_FREQ[note];
      if (!freq) continue;
      const t = startTime + offset * bd;
      this._playPad(freq, t, dur * bd, vel);
    }

    // Beat pulse event on beat 1 for synchronized tree radiance
    this.visualQueue.push({
      time: startTime,
      type: 'beat',
      strength: measure.sleigh ? 1.0 : 0.65,
    });

    if (measure.sleigh) {
      this._playSleighMist(startTime);
    }
  }

  _runScheduler() {
    if (!this.isPlaying || !this.ctx) return;
    const lookAhead = 0.18;
    const measureDur = this.beatsPerMeasure * this.beatDuration;

    while (this.nextMeasureTime < this.ctx.currentTime + lookAhead) {
      this._scheduleMeasure(this.currentMeasure, this.nextMeasureTime);
      this.nextMeasureTime += measureDur;
      this.currentMeasure = (this.currentMeasure + 1) % this.score.length;
    }

    // Keep queue tidy if tab was backgrounded
    if (this.visualQueue.length > 160) {
      this.visualQueue.splice(0, this.visualQueue.length - 80);
    }
  }

  async play() {
    this._ensureContext();
    if (this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }
    if (this.isPlaying) return;

    this.isPlaying = true;
    this.nextMeasureTime = this.ctx.currentTime + 0.06;
    this.visualQueue.length = 0;

    this._runScheduler();
    this.schedulerTimer = window.setInterval(() => this._runScheduler(), 45);
  }

  pause() {
    this.isPlaying = false;
    if (this.schedulerTimer !== null) {
      window.clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }
    if (this.ctx && this.ctx.state === 'running') {
      this.ctx.suspend().catch(() => {});
    }
    this.visualQueue.length = 0;
  }

  async toggle() {
    if (this.isPlaying) {
      this.pause();
      return false;
    }
    await this.play();
    return true;
  }

  setVolume(value) {
    this.volume = Math.max(0, Math.min(1, Number(value)));
    if (this.masterGain && this.ctx) {
      const target = this.isMuted ? 0 : this.volume;
      this.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.03);
    }
    if (this.santaAudio) {
      this.santaAudio.volume = this.isMuted ? 0 : this.volume;
    }
  }

  setMuted(muted) {
    this.isMuted = Boolean(muted);
    if (this.masterGain && this.ctx) {
      const target = this.isMuted ? 0 : this.volume;
      this.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.03);
    }
    if (this.santaAudio) {
      this.santaAudio.volume = this.isMuted ? 0 : this.volume;
    }
    if (this.isMuted) {
      this.stopSantaSpeech();
    }
  }

  /**
   * Consume queued scheduled note events and return smoothed visual energy.
   */
  getVisualEnergy(dt) {
    const decay = Math.exp(-dt * 4.5);
    this.pulseEnergy *= decay;
    this.trebleEnergy *= Math.exp(-dt * 6.5);
    this.bassEnergy *= Math.exp(-dt * 3.0);

    if (this.isPlaying && this.ctx) {
      const now = this.ctx.currentTime;
      while (this.visualQueue.length && this.visualQueue[0].time <= now + 0.02) {
        const evt = this.visualQueue.shift();
        if (evt.type === 'beat') {
          this.bassEnergy = Math.min(1, Math.max(this.bassEnergy, evt.strength));
          this.pulseEnergy = Math.min(1, Math.max(this.pulseEnergy, evt.strength * 0.9));
        } else if (evt.type === 'bell') {
          this.trebleEnergy = Math.min(1, Math.max(this.trebleEnergy, evt.strength * 0.9));
          this.pulseEnergy = Math.min(1, Math.max(this.pulseEnergy, evt.strength * 0.55));
        } else if (evt.type === 'chime') {
          this.trebleEnergy = 1;
          this.pulseEnergy = Math.min(1, this.pulseEnergy + 0.25);
        }
      }
    }

    return {
      isPlaying: this.isPlaying,
      pulse: this.pulseEnergy,
      treble: this.trebleEnergy,
      bass: this.bassEnergy,
    };
  }

  /**
   * Stop the Santa audio clip cleanly.
   */
  stopSantaSpeech() {
    if (this.santaAudio) {
      try {
        this.santaAudio.pause();
        this.santaAudio.currentTime = 0;
      } catch {
        // Ignore audio reset errors
      }
    }
    if (typeof this.onSpeechLine === 'function') {
      this.onSpeechLine('');
    }
  }

  /**
   * Play ONLY the provided Santa audio file (./santa-hohoho.mp3).
   * Never uses Web Speech TTS or oscillator-based voice synthesis.
   */
  speakSantaGreeting(force = false) {
    if (this.isMuted || !this.santaAudio) return false;
    if (!force && !this.speechUnlocked) return false;

    const nowMs = performance.now();
    if (!force && nowMs - this.lastHoHoHoAt < 7000) return false;
    if (!this.santaAudio.paused && !force) return false;

    this.unlockSpeech();
    this.lastHoHoHoAt = nowMs;

    try {
      this.santaAudio.volume = this.isMuted ? 0 : this.volume;
      this.santaAudio.currentTime = 0;
      const playPromise = this.santaAudio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {});
      }
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Triggered when Santa enters the visible sky.
   */
  playHoHoHo() {
    return this.speakSantaGreeting(false);
  }

  /**
   * Gentle magical sparkle arpeggio when a visitor unwraps a Christmas present.
   */
  playGiftChime() {
    if (this.isMuted) return;
    try {
      this._ensureContext();
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      const notes = [587.33, 739.99, 880.0, 1174.66]; // D5-F#5-A5-D6 warm chime
      const now = this.ctx.currentTime + 0.02;
      notes.forEach((freq, idx) => {
        this._playChime(freq, now + idx * 0.085, 0.9, 0.42 - idx * 0.04);
      });
    } catch {
      // Ignore if audio is blocked
    }
  }

  destroy() {
    this.stopSantaSpeech();
    this.onSpeechLine = null;
    this.santaAudio = null;
    this.pause();
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}
