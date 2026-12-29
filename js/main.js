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
  const stageTitle = document.getElementById("stageTitle");
  const statusText = document.getElementById("statusText");

  const masterSoundToggle = document.getElementById("masterSoundToggle");
  const drumVolumeSlider = document.getElementById("drumVolumeSlider");
  const drumVolumeValue = document.getElementById("drumVolumeValue");
  const sfxVolumeSlider = document.getElementById("sfxVolumeSlider");
  const sfxVolumeValue = document.getElementById("sfxVolumeValue");
  const resetSettingsBtn = document.getElementById("resetSettingsBtn");
  const settingsStatus = document.getElementById("settingsStatus");

  canvas.width = CONFIG.canvas.width;
  canvas.height = CONFIG.canvas.height;

  const audio = new AudioEngine();
  const renderer = new MazeRenderer(canvas);
  const state = createGameState();
  let currentScreen = "homeScreen";

  function clampPercent(value, fallback) {
    const num = Number(value);
    if (Number.isNaN(num)) return fallback;
    return Math.max(0, Math.min(100, Math.round(num)));
  }

  function loadSettings() {
    const defaults = CONFIG.defaultSettings;
    try {
      const raw = localStorage.getItem(CONFIG.storageKey);
      if (!raw) return { ...defaults };
      const parsed = JSON.parse(raw);
      return {
        masterEnabled: typeof parsed.masterEnabled === "boolean" ? parsed.masterEnabled : defaults.masterEnabled,
        drumVolume: clampPercent(parsed.drumVolume, defaults.drumVolume),
        sfxVolume: clampPercent(parsed.sfxVolume, defaults.sfxVolume),
      };
    } catch {
      return { ...defaults };
    }
  }

  function saveSettings(nextSettings) {
    try {
      localStorage.setItem(CONFIG.storageKey, JSON.stringify(nextSettings));
    } catch {
      // Ignore storage quota or private-mode errors
    }
  }

  function renderSettingsUI() {
    const { masterEnabled, drumVolume, sfxVolume } = settings;

    masterSoundToggle.textContent = masterEnabled ? "ON" : "OFF";
    masterSoundToggle.setAttribute("aria-pressed", String(masterEnabled));
    masterSoundToggle.classList.toggle("btn--primary", masterEnabled);
    masterSoundToggle.classList.toggle("btn--muted", !masterEnabled);

    drumVolumeSlider.value = String(drumVolume);
    drumVolumeValue.textContent = `${drumVolume}%`;

    sfxVolumeSlider.value = String(sfxVolume);
    sfxVolumeValue.textContent = `${sfxVolume}%`;
  }

  function updateSettings(partial, message) {
    settings = { ...settings, ...partial };
    saveSettings(settings);
    audio.applySettings(settings);
    renderSettingsUI();
    if (message) settingsStatus.textContent = message;
  }

  let settings = loadSettings();
  audio.applySettings(settings);
  renderSettingsUI();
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
      audio.applySettings(settings);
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

  // Settings controls
  masterSoundToggle.addEventListener("click", async () => {
    await ensureAudio();
    updateSettings(
      { masterEnabled: !settings.masterEnabled },
      !settings.masterEnabled ? "Master sound muted." : "Master sound enabled."
    );
  });

  drumVolumeSlider.addEventListener("input", () => {
    const drumVolume = clampPercent(drumVolumeSlider.value, CONFIG.defaultSettings.drumVolume);
    updateSettings({ drumVolume }, "Drum volume saved.");
  });

  sfxVolumeSlider.addEventListener("input", () => {
    const sfxVolume = clampPercent(sfxVolumeSlider.value, CONFIG.defaultSettings.sfxVolume);
    updateSettings({ sfxVolume }, "Sound-effects volume saved.");
  });

  resetSettingsBtn.addEventListener("click", () => {
    updateSettings({ ...CONFIG.defaultSettings }, "Settings reset to defaults.");
  });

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
