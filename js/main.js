import { CONFIG } from "./config.js";
import { AudioEngine } from "./audio/audioEngine.js";
import { MazeRenderer } from "./maze/mazeRenderer.js";
import { createGameState } from "./game/gameState.js";

const canvas = document.getElementById("mazeCanvas");
const initAudioBtn = document.getElementById("initAudioBtn");
const statusText = document.getElementById("statusText");

canvas.width = CONFIG.canvas.width;
canvas.height = CONFIG.canvas.height;

const audio = new AudioEngine();
const renderer = new MazeRenderer(canvas);
const state = createGameState();

// Initial scaffold render
renderer.render();

initAudioBtn.addEventListener("click", async () => {
  const ready = await audio.init();
  state.audioReady = ready;

  if (ready) {
    initAudioBtn.disabled = true;
    initAudioBtn.textContent = "Audio Ready";
    statusText.textContent = "Web Audio initialized (gameplay not implemented yet)";
  } else {
    statusText.textContent = "Could not initialize Web Audio";
  }
});
