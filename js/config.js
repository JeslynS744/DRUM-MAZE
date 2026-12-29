/**
 * Shared configuration constants for Drum Maze.
 * Gameplay logic will consume these values in later steps.
 */
export const CONFIG = {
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
  colors: {
    background: "#0b0d12",
    gridLine: "#1e2330",
    label: "#8b95ab",
    accent: "#f59e0b",
  },
};
