/**
 * Minimal game state container scaffold.
 * Gameplay state transitions, player movement, and rhythm scoring will live here.
 */
window.DrumMaze = window.DrumMaze || {};

window.DrumMaze.createGameState = function createGameState() {
  return {
    phase: "scaffold", // future values: "menu", "playing", "paused", "won"
    beatIndex: 0,
    audioReady: false,
  };
};
