(function () {
  const { CONFIG, AudioEngine, MazeRenderer, createGameState } = window.DrumMaze;

  const homeScreen = document.getElementById("homeScreen");
  const stageScreen = document.getElementById("stageScreen");
  const canvas = document.getElementById("mazeCanvas");

  const playBtn = document.getElementById("playBtn");
  const howToPlayBtn = document.getElementById("howToPlayBtn");
  const settingsBtn = document.getElementById("settingsBtn");
  const backHomeBtn = document.getElementById("backHomeBtn");
  const audioToggle = document.getElementById("audioToggle");
  const statusText = document.getElementById("statusText");

  const howToPlayModal = document.getElementById("howToPlayModal");
  const settingsModal = document.getElementById("settingsModal");

  canvas.width = CONFIG.canvas.width;
  canvas.height = CONFIG.canvas.height;

  const audio = new AudioEngine();
  const renderer = new MazeRenderer(canvas);
  const state = createGameState();

  renderer.render();

  async function ensureAudio() {
    if (state.audioReady) return true;
    const ready = await audio.init();
    state.audioReady = ready;
    if (ready) {
      audioToggle.textContent = "READY";
      audioToggle.disabled = true;
      statusText.textContent = "Audio ready — gameplay coming soon!";
    } else {
      statusText.textContent = "Could not initialize Web Audio";
    }
    return ready;
  }

  function openModal(modal) {
    modal.classList.remove("hidden");
  }

  function closeModal(modal) {
    modal.classList.add("hidden");
  }

  playBtn.addEventListener("click", async () => {
    await ensureAudio();
    homeScreen.classList.add("hidden");
    stageScreen.classList.remove("hidden");
    renderer.render();
  });

  backHomeBtn.addEventListener("click", () => {
    stageScreen.classList.add("hidden");
    homeScreen.classList.remove("hidden");
  });

  howToPlayBtn.addEventListener("click", () => openModal(howToPlayModal));
  settingsBtn.addEventListener("click", () => openModal(settingsModal));
  audioToggle.addEventListener("click", ensureAudio);

  document.querySelectorAll("[data-close]").forEach((el) => {
    el.addEventListener("click", () => {
      const targetId = el.getAttribute("data-close");
      const target = document.getElementById(targetId);
      if (target) closeModal(target);
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeModal(howToPlayModal);
      closeModal(settingsModal);
    }
  });
})();
