/**
 * Web Audio API engine scaffold for Drum Maze.
 * Routes drum cues and sound effects through separate GainNodes under a master GainNode.
 */
window.DrumMaze = window.DrumMaze || {};

class AudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.drumGain = null;
    this.sfxGain = null;
    this.isReady = false;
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

      this.applySettings(this.settings);
    }

    if (this.ctx.state === "suspended") {
      await this.ctx.resume();
    }

    this.isReady = this.ctx.state === "running";
    return this.isReady;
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
   * Stub for playing a drum cue routed through drumGain.
   * Drum synthesis will be implemented in a later step.
   */
  playCue(type) {
    if (!this.isReady || !this.settings.masterEnabled) return;
    console.debug(`[AudioEngine] playCue stub called: ${type}`);
  }

  /**
   * Stub for playing a sound effect routed through sfxGain.
   */
  playSfx(type) {
    if (!this.isReady || !this.settings.masterEnabled) return;
    console.debug(`[AudioEngine] playSfx stub called: ${type}`);
  }
}

window.DrumMaze.AudioEngine = AudioEngine;
