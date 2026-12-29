/**
 * Web Audio API engine for Drum Maze.
 * Routes drum cues/background beat through drumGain and UI/SFX through sfxGain,
 * both connected to masterGain.
 */
window.DrumMaze = window.DrumMaze || {};

class AudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.drumGain = null;
    this.sfxGain = null;
    this.noiseBuffer = null;
    this.isReady = false;
    this.beatTimer = null;
    this.beatStep = 0;
    this.currentBpm = window.DrumMaze.CONFIG.rhythm.bpm;
    this.settings = { ...window.DrumMaze.CONFIG.defaultSettings };
  }

  /**
   * Initializes or resumes the AudioContext (must be triggered by user gesture).
   */
  async init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.drumGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();

      this.drumGain.connect(this.masterGain);
      this.sfxGain.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      this.noiseBuffer = this._createNoiseBuffer();
      this.applySettings(this.settings);
    }

    if (this.ctx.state === "suspended") {
      await this.ctx.resume();
    }

    this.isReady = this.ctx.state === "running";
    return this.isReady;
  }

  _createNoiseBuffer() {
    const bufferSize = this.ctx.sampleRate * 0.5;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  /**
   * Applies saved master/drum/SFX preferences to the Web Audio gain nodes.
   */
  applySettings(settings) {
    this.settings = { ...this.settings, ...settings };
    if (!this.ctx || !this.masterGain) return;

    const now = this.ctx.currentTime;
    const masterLevel = this.settings.masterEnabled ? 1 : 0;
    const drumLevel = Math.max(0, Math.min(1, this.settings.drumVolume / 100));
    const sfxLevel = Math.max(0, Math.min(1, this.settings.sfxVolume / 100));

    this.masterGain.gain.setTargetAtTime(masterLevel, now, 0.015);
    this.drumGain.gain.setTargetAtTime(drumLevel, now, 0.015);
    this.sfxGain.gain.setTargetAtTime(sfxLevel, now, 0.015);
  }

  /**
   * Synthesizes a drum cue ("kick", "snare", "hihat", "tom") routed through drumGain.
   */
  playCue(type, gainScale = 1) {
    if (!this.isReady || !this.ctx || !this.drumGain || !this.settings.masterEnabled) return;
    const now = this.ctx.currentTime;

    if (type === "kick") {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.exponentialRampToValueAtTime(42, now + 0.14);

      gain.gain.setValueAtTime(0.65 * gainScale, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

      osc.connect(gain);
      gain.connect(this.drumGain);
      osc.start(now);
      osc.stop(now + 0.22);
    } else if (type === "snare") {
      const noise = this.ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(1800, now);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.32 * gainScale, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.drumGain);
      noise.start(now);
      noise.stop(now + 0.15);
    } else if (type === "hihat") {
      const noise = this.ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = "highpass";
      filter.frequency.setValueAtTime(6500, now);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.18 * gainScale, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.drumGain);
      noise.start(now);
      noise.stop(now + 0.07);
    } else if (type === "tom") {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(190, now);
      osc.frequency.exponentialRampToValueAtTime(95, now + 0.14);

      gain.gain.setValueAtTime(0.45 * gainScale, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

      osc.connect(gain);
      gain.connect(this.drumGain);
      osc.start(now);
      osc.stop(now + 0.19);
    }
  }

  /**
   * Plays the configured drum cue for a movement direction ("up", "down", "left", "right").
   */
  playDirectionCue(direction) {
    const map = window.DrumMaze.CONFIG.directionCues || {};
    const cue = map[direction];
    if (cue) {
      this.playCue(cue, 1);
    }
    return cue;
  }

  /**
   * Plays a crisp button-click sound effect routed through sfxGain.
   */
  playSfx(type = "click") {
    if (!this.isReady || !this.ctx || !this.sfxGain || !this.settings.masterEnabled) return;
    const now = this.ctx.currentTime;

    if (type === "click") {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(620, now);
      osc.frequency.exponentialRampToValueAtTime(280, now + 0.055);

      gain.gain.setValueAtTime(0.28, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);

      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.065);
    } else if (type === "error") {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.linearRampToValueAtTime(110, now + 0.14);

      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.17);
    }
  }

  /**
   * Starts a subtle looping background drum groove at the given BPM.
   */
  startBackgroundBeat(bpm = this.currentBpm) {
    if (this.beatTimer && this.currentBpm === bpm) return;
    this.stopBackgroundBeat();
    this.currentBpm = bpm;

    const stepMs = (60 / bpm / 2) * 1000; // eighth notes
    const pattern = [
      () => { this.playCue("kick", 0.42); this.playCue("hihat", 0.2); },
      () => { this.playCue("hihat", 0.16); },
      () => { this.playCue("snare", 0.3); this.playCue("hihat", 0.2); },
      () => { this.playCue("hihat", 0.16); },
      () => { this.playCue("kick", 0.38); this.playCue("hihat", 0.2); },
      () => { this.playCue("tom", 0.22); },
      () => { this.playCue("snare", 0.3); this.playCue("hihat", 0.22); },
      () => { this.playCue("hihat", 0.16); },
    ];

    this.beatTimer = window.setInterval(() => {
      if (!this.isReady || !this.settings.masterEnabled) return;
      pattern[this.beatStep % pattern.length]();
      this.beatStep += 1;
    }, stepMs);
  }

  stopBackgroundBeat() {
    if (this.beatTimer) {
      window.clearInterval(this.beatTimer);
      this.beatTimer = null;
    }
  }
}

window.DrumMaze.AudioEngine = AudioEngine;
