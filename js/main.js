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
  const pauseBtn = document.getElementById("pauseBtn");
  const statusText = document.getElementById("statusText");

  const masterSoundToggle = document.getElementById("masterSoundToggle");
  const drumVolumeSlider = document.getElementById("drumVolumeSlider");
  const drumVolumeValue = document.getElementById("drumVolumeValue");
  const sfxVolumeSlider = document.getElementById("sfxVolumeSlider");
  const sfxVolumeValue = document.getElementById("sfxVolumeValue");
  const resetSettingsBtn = document.getElementById("resetSettingsBtn");
  const settingsStatus = document.getElementById("settingsStatus");
  const level2Card = document.getElementById("level2Card");
  const level2Status = document.getElementById("level2Status");
  const level2Btn = document.getElementById("level2Btn");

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

  function loadProgress() {
    const defaults = CONFIG.defaultProgress;
    try {
      const raw = localStorage.getItem(CONFIG.progressKey);
      if (!raw) return { ...defaults };
      const parsed = JSON.parse(raw);
      return {
        level1Completed: Boolean(parsed.level1Completed),
      };
    } catch {
      return { ...defaults };
    }
  }

  function saveProgress(nextProgress) {
    try {
      localStorage.setItem(CONFIG.progressKey, JSON.stringify(nextProgress));
    } catch {
      // Ignore storage quota or private-mode errors
    }
  }

  function renderProgressUI() {
    const unlocked = progress.level1Completed;
    level2Card.classList.toggle("level-card--locked", !unlocked);
    level2Btn.disabled = !unlocked;
    level2Btn.textContent = unlocked ? "PLAY LEVEL 2" : "LOCKED";
    level2Status.textContent = unlocked ? "UNLOCKED" : "LOCKED";
    level2Status.classList.toggle("level-status--open", unlocked);
    level2Status.classList.toggle("level-status--locked", !unlocked);
  }

  let settings = loadSettings();
  let progress = loadProgress();
  let isPaused = false;
  let currentLevel = 1;
  let playerGrid = renderer.findStartCell();
  let playerVisual = { ...playerGrid };
  let moveAnim = null;
  let animFrameId = null;

  audio.applySettings(settings);
  renderSettingsUI();
  renderProgressUI();
  renderer.render(playerVisual);

  function resetPlayerToStart() {
    if (animFrameId) {
      cancelAnimationFrame(animFrameId);
      animFrameId = null;
    }
    moveAnim = null;
    playerGrid = renderer.findStartCell();
    playerVisual = { ...playerGrid };
    renderer.render(playerVisual);
  }

  function canMoveTo(col, row) {
    const grid = renderer.grid;
    if (row < 0 || row >= grid.length) return false;
    if (col < 0 || col >= grid[row].length) return false;
    return grid[row][col] !== window.DrumMaze.CELL.WALL;
  }

  function animatePlayerMove(fromCol, fromRow, toCol, toRow) {
    const duration = 140; // ms
    const startTime = performance.now();
    moveAnim = { fromCol, fromRow, toCol, toRow, startTime, duration };

    function step(now) {
      if (!moveAnim) return;
      const elapsed = now - moveAnim.startTime;
      const t = Math.min(1, elapsed / moveAnim.duration);
      // Smooth ease-out cubic
      const eased = 1 - Math.pow(1 - t, 3);

      playerVisual.col = moveAnim.fromCol + (moveAnim.toCol - moveAnim.fromCol) * eased;
      playerVisual.row = moveAnim.fromRow + (moveAnim.toRow - moveAnim.fromRow) * eased;
      renderer.render(playerVisual);

      if (t < 1) {
        animFrameId = requestAnimationFrame(step);
      } else {
        playerVisual.col = moveAnim.toCol;
        playerVisual.row = moveAnim.toRow;
        moveAnim = null;
        animFrameId = null;
      }
    }

    animFrameId = requestAnimationFrame(step);
  }

  function highlightCueChip(cueType) {
    document.querySelectorAll(".cue-chip").forEach((chip) => {
      chip.classList.toggle("cue-chip--active", chip.getAttribute("data-cue") === cueType);
    });
  }

  function tryMove(dCol, dRow) {
    if (currentScreen !== "stageScreen" || isPaused || moveAnim) return;
    // Strictly one cardinal step (no diagonal movement)
    if (Math.abs(dCol) + Math.abs(dRow) !== 1) return;

    const targetCol = playerGrid.col + dCol;
    const targetRow = playerGrid.row + dRow;

    if (!canMoveTo(targetCol, targetRow)) {
      return;
    }

    const direction =
      dRow === -1 ? "up" :
      dRow === 1 ? "down" :
      dCol === -1 ? "left" : "right";

    ensureAudio(currentLevel === 2 ? 120 : 90).then(() => {
      const cue = audio.playDirectionCue(direction);
      if (cue) highlightCueChip(cue);
    });

    const fromCol = playerGrid.col;
    const fromRow = playerGrid.row;
    playerGrid = { col: targetCol, row: targetRow };
    animatePlayerMove(fromCol, fromRow, targetCol, targetRow);
  }

  function showScreen(screenId) {
    Object.entries(screens).forEach(([id, el]) => {
      el.classList.toggle("hidden", id !== screenId);
    });
    currentScreen = screenId;
  }

  async function ensureAudio(bpm = CONFIG.rhythm.bpm) {
    const ready = await audio.init();
    state.audioReady = ready;
    if (ready) {
      audio.applySettings(settings);
      audio.startBackgroundBeat(bpm);
      statusText.textContent = "Audio active — follow the beat!";
    } else {
      statusText.textContent = "Could not initialize Web Audio";
    }
    return ready;
  }

  async function handleButtonClick(bpm) {
    await ensureAudio(bpm);
    audio.playSfx("click");
  }

  // Play click SFX + unlock background beat on any button click
  document.addEventListener("click", (event) => {
    const btn = event.target.closest("button");
    if (!btn || btn.id === "masterSoundToggle") return;
    handleButtonClick();
  });

  // Home buttons
  playBtn.addEventListener("click", () => showScreen("levelScreen"));
  howToPlayBtn.addEventListener("click", () => showScreen("howToPlayScreen"));
  settingsBtn.addEventListener("click", () => showScreen("settingsScreen"));

  // Back buttons
  document.querySelectorAll("[data-nav]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.getAttribute("data-nav");
      if (target && screens[target]) {
        showScreen(target);
        if (target === "homeScreen" || target === "levelScreen") {
          audio.startBackgroundBeat(CONFIG.rhythm.bpm);
        }
      }
    });
  });

  // Level selection buttons (opens canvas scaffold placeholder with level tempo)
  document.querySelectorAll(".level-select-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const level = btn.getAttribute("data-level");
      if (level === "2" && !progress.level1Completed) return;
      currentLevel = Number(level);
      const levelBpm = level === "2" ? 120 : 90;
      await ensureAudio(levelBpm);
      audio.playSfx("click");
      stageTitle.textContent = level === "2" ? "2" : "1";
      isPaused = false;
      pauseBtn.setAttribute("aria-pressed", "false");
      pauseBtn.textContent = "PAUSE";
      renderer.setLevel(currentLevel);
      showScreen("stageScreen");
      resetPlayerToStart();
    });
  });

  // Pause button visual toggle (gameplay logic added later)
  pauseBtn.addEventListener("click", () => {
    isPaused = !isPaused;
    pauseBtn.setAttribute("aria-pressed", String(isPaused));
    pauseBtn.textContent = isPaused ? "RESUME" : "PAUSE";
  });

  // Settings controls
  masterSoundToggle.addEventListener("click", async () => {
    await ensureAudio();
    const nextEnabled = !settings.masterEnabled;
    updateSettings(
      { masterEnabled: nextEnabled },
      nextEnabled ? "Master sound enabled." : "Master sound muted."
    );
    if (nextEnabled) audio.playSfx("click");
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

  // Keyboard controls: Escape to navigate back, Arrow/WASD to move player
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      if (currentScreen === "stageScreen") {
        showScreen("levelScreen");
        audio.startBackgroundBeat(CONFIG.rhythm.bpm);
      } else if (currentScreen !== "homeScreen") {
        showScreen("homeScreen");
        audio.startBackgroundBeat(CONFIG.rhythm.bpm);
      }
      return;
    }

    if (currentScreen !== "stageScreen") return;

    const key = event.key.toLowerCase();
    if (key === "arrowup" || key === "w") {
      event.preventDefault();
      tryMove(0, -1);
    } else if (key === "arrowdown" || key === "s") {
      event.preventDefault();
      tryMove(0, 1);
    } else if (key === "arrowleft" || key === "a") {
      event.preventDefault();
      tryMove(-1, 0);
    } else if (key === "arrowright" || key === "d") {
      event.preventDefault();
      tryMove(1, 0);
    }
  });
})();
