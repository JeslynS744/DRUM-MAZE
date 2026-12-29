(function () {
  const { CONFIG, AudioEngine, MazeRenderer, createGameState } = window.DrumMaze;

  const screens = {
    homeScreen: document.getElementById("homeScreen"),
    levelScreen: document.getElementById("levelScreen"),
    howToPlayScreen: document.getElementById("howToPlayScreen"),
    settingsScreen: document.getElementById("settingsScreen"),
    stageScreen: document.getElementById("stageScreen"),
  };

  const canvas = document.getElementById("mazeCanvas");
  const playBtn = document.getElementById("playBtn");
  const howToPlayBtn = document.getElementById("howToPlayBtn");
  const settingsBtn = document.getElementById("settingsBtn");
  const audioToggle = document.getElementById("audioToggle");
  const stageTitle = document.getElementById("stageTitle");
  const statusText = document.getElementById("statusText");

  canvas.width = CONFIG.canvas.width;
  canvas.height = CONFIG.canvas.height;

  const audio = new AudioEngine();
  const renderer = new MazeRenderer(canvas);
  const state = createGameState();
  let currentScreen = "homeScreen";

  renderer.render();

  function showScreen(screenId) {
    Object.entries(screens).forEach(([id, el]) => {
      el.classList.toggle("hidden", id !== screenId);
    });
    currentScreen = screenId;
  }

  async function ensureAudio() {
    if (state.audioReady) return true;
    const ready = await audio.init();
    state.audioReady = ready;
    if (ready) {
      audioToggle.textContent = "READY";
      audioToggle.disabled = true;
      statusText.textContent = "Audio ready — select a level to preview";
    } else {
      statusText.textContent = "Could not initialize Web Audio";
    }
    return ready;
  }

  // Home buttons
  playBtn.addEventListener("click", () => showScreen("levelScreen"));
  howToPlayBtn.addEventListener("click", () => showScreen("howToPlayScreen"));
  settingsBtn.addEventListener("click", () => showScreen("settingsScreen"));

  // Back buttons
  document.querySelectorAll("[data-nav]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.getAttribute("data-nav");
      if (target && screens[target]) showScreen(target);
    });
  });

  // Level selection buttons (opens canvas scaffold placeholder)
  document.querySelectorAll(".level-select-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const level = btn.getAttribute("data-level");
      await ensureAudio();
      stageTitle.textContent = `LEVEL ${level}`;
      showScreen("stageScreen");
      renderer.render();
    });
  });

  // Settings audio toggle
  audioToggle.addEventListener("click", ensureAudio);

  // Escape key navigates back
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if (currentScreen === "stageScreen") {
      showScreen("levelScreen");
    } else if (currentScreen !== "homeScreen") {
      showScreen("homeScreen");
    }
  });
})();
