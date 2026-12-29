/**
 * Shared configuration constants for Drum Maze.
 * Gameplay logic will consume these values in later steps.
 */
window.DrumMaze = window.DrumMaze || {};

window.DrumMaze.CONFIG = {
  canvas: {
    width: 640,
    height: 480,
  },
  maze: {
    cols: 16,
    rows: 12,
  },
  rhythm: {
    bpm: 100,
    beatsPerBar: 4,
  },
  // Consistent, configurable mapping from direction to drum cue
  directionCues: {
    up: "kick",
    right: "snare",
    down: "hihat",
    left: "tom",
  },
  storageKey: "drumMaze.settings",
  progressKey: "drumMaze.progress",
  defaultSettings: {
    masterEnabled: true,
    drumVolume: 80,
    sfxVolume: 80,
  },
  defaultProgress: {
    level1Completed: false,
  },
  colors: {
    background: "#0b1021",
    gridLine: "#1b244c",
    label: "#fff6e5",
    accent: "#ff6b57",
  },
};
