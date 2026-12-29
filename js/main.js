(function () {
  const { CONFIG, AudioEngine, MazeRenderer, createGameState } = window.DrumMaze;

  const screens = {
    homeScreen: document.getElementById("homeScreen"),
    levelScreen: document.getElementById("levelScreen"),
    howToPlayScreen: document.getElementById("howToPlayScreen"),
    settingsScreen: document.getElementById("settingsScreen"),
    stageScreen: document.getElementById("stageScreen"),
    pauseScreen: document.getElementById("pauseScreen"),
    levelCompleteScreen: document.getElementById("levelCompleteScreen"),
    gameOverScreen: document.getElementById("gameOverScreen"),
  };

  const canvas = document.getElementById("mazeCanvas");
  const playBtn = document.getElementById("playBtn");
  const howToPlayBtn = document.getElementById("howToPlayBtn");
  const settingsBtn = document.getElementById("settingsBtn");
  const stageTitle = document.getElementById("stageTitle");
  const hudScore = document.getElementById("hudScore");
  const hudTimer = document.getElementById("hudTimer");
  const hudTimerStat = hudTimer.closest(".hud__stat");
  const hudLivesStat = document.getElementById("hudLivesStat");
  const hudLives = document.getElementById("hudLives");
  const cueBar = document.getElementById("cueBar");
  const cueFeedback = document.getElementById("cueFeedback");
  const pauseBtn = document.getElementById("pauseBtn");
  const statusText = document.getElementById("statusText");
  const completeTitle = document.getElementById("completeTitle");
  const completeSubtitle = document.getElementById("completeSubtitle");
  const completeScore = document.getElementById("completeScore");
  const continueLevel2Btn = document.getElementById("continueLevel2Btn");
  const gameOverScore = document.getElementById("gameOverScore");
  const retryLevelBtn = document.getElementById("retryLevelBtn");
  const resumeBtn = document.getElementById("resumeBtn");
  const restartBtn = document.getElementById("restartBtn");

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
  let lastGrid = null;
  let playerVisual = { ...playerGrid };
  let moveAnim = null;
  let animFrameId = null;

  // Rhythm cue loop state
  let activeCueDirection = null;
  let awaitingInput = false;
  let levelComplete = false;
  let cueTimer = null;
  let feedbackTimer = null;
  let hudTimerInterval = null;
  let timeRemaining = 60;
  let score = 0;
  let lives = 3;
  let invulnerableUntil = 0;
  const LEVEL2_TIME_LIMIT = 60;
  const LEVEL2_MAX_LIVES = 3;

  const DIR_DELTAS = {
    up: { dCol: 0, dRow: -1, arrow: "↑" },
    right: { dCol: 1, dRow: 0, arrow: "→" },
    down: { dCol: 0, dRow: 1, arrow: "↓" },
    left: { dCol: -1, dRow: 0, arrow: "←" },
  };

  audio.applySettings(settings);
  renderSettingsUI();
  renderProgressUI();
  renderer.render(playerVisual);

  function formatTime(totalSec) {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }

  function clearCueTimers() {
    if (cueTimer) {
      window.clearTimeout(cueTimer);
      cueTimer = null;
    }
    if (feedbackTimer) {
      window.clearTimeout(feedbackTimer);
      feedbackTimer = null;
    }
  }

  function stopHudTimer() {
    if (hudTimerInterval) {
      window.clearInterval(hudTimerInterval);
      hudTimerInterval = null;
    }
  }

  function renderLives() {
    if (!hudLives) return;
    const filled = "♥".repeat(Math.max(0, lives));
    const empty = "♡".repeat(Math.max(0, LEVEL2_MAX_LIVES - lives));
    hudLives.textContent = filled + empty;
  }

  function handleGameOver(reason = "You ran out of time before reaching the exit!") {
    setPhase("gameover");
    stopLevelLoop();
    gameOverScore.textContent = String(score);
    const subtitle = document.querySelector("#gameOverScreen .tagline");
    if (subtitle) subtitle.textContent = reason;
    audio.playSfx("error");
    audio.startBackgroundBeat(CONFIG.rhythm.bpm);
    showScreen("gameOverScreen");
  }

  function loseLife(reasonText) {
    if (currentLevel !== 2 || levelComplete) return;
    const now = performance.now();
    if (now < invulnerableUntil) return; // count only one life per collision

    invulnerableUntil = now + 900;
    lives = Math.max(0, lives - 1);
    renderLives();
    audio.playSfx("error");

    if (lives <= 0) {
      handleGameOver("You ran out of lives!");
      return;
    }

    // Briefly recover player at safe start position
    const safeCell = renderer.findStartCell();
    playerGrid = { ...safeCell };
    playerVisual = { ...safeCell };
    lastGrid = null;
    renderer.render(playerVisual, blockers);

    flashCueBar("cue-bar--wrong", `${reasonText} ${lives} ${lives === 1 ? "life" : "lives"} left!`);
    awaitingInput = false;
    scheduleNextCue(500);
  }

  function startHudTimer() {
    stopHudTimer();
    hudTimer.textContent = formatTime(timeRemaining);
    hudTimerInterval = window.setInterval(() => {
      if (currentScreen !== "stageScreen" || isPaused || levelComplete) return;
      timeRemaining = Math.max(0, timeRemaining - 1);
      hudTimer.textContent = formatTime(timeRemaining);
      if (timeRemaining === 0) {
        handleGameOver();
      }
    }, 1000);
  }

  function stopLevelLoop() {
    clearCueTimers();
    stopHudTimer();
    stopBlockerLoop();
    awaitingInput = false;
    activeCueDirection = null;
    highlightCueChip(null);
  }

  function resetPlayerToStart() {
    if (animFrameId) {
      cancelAnimationFrame(animFrameId);
      animFrameId = null;
    }
    moveAnim = null;
    playerGrid = renderer.findStartCell();
    lastGrid = null;
    playerVisual = { ...playerGrid };
    renderer.render(playerVisual);
  }

  // Active blocker objects on the grid (empty for Level 1; animated patrols in Level 2)
  let blockers = [];
  let blockerFrameId = null;
  let lastBlockerTick = 0;

  function initBlockersForLevel(levelNum) {
    stopBlockerLoop();
    const defs = levelNum === 2 ? (renderer.level.blockers || []) : [];
    blockers = defs.map((d) => ({
      id: d.id,
      start: d.path[0],
      end: d.path[1],
      speed: d.speed,
      progress: 0, // 0..1 along start->end
      dir: 1,
      col: d.path[0].col,
      row: d.path[0].row,
    }));
  }

  function stopBlockerLoop() {
    if (blockerFrameId) {
      cancelAnimationFrame(blockerFrameId);
      blockerFrameId = null;
    }
    lastBlockerTick = 0;
  }

  function startBlockerLoop() {
    stopBlockerLoop();
    if (blockers.length === 0) return;

    function tick(now) {
      if (currentScreen !== "stageScreen" || levelComplete) {
        blockerFrameId = null;
        return;
      }

      if (!lastBlockerTick) lastBlockerTick = now;
      const dt = Math.min(0.05, (now - lastBlockerTick) / 1000);
      lastBlockerTick = now;

      if (!isPaused) {
        blockers.forEach((b) => {
          const dist = Math.hypot(b.end.col - b.start.col, b.end.row - b.start.row) || 1;
          b.progress += (b.speed * dt * b.dir) / dist;
          if (b.progress >= 1) {
            b.progress = 1;
            b.dir = -1;
          } else if (b.progress <= 0) {
            b.progress = 0;
            b.dir = 1;
          }
          b.col = b.start.col + (b.end.col - b.start.col) * b.progress;
          b.row = b.start.row + (b.end.row - b.start.row) * b.progress;
        });

        renderer.render(playerVisual, blockers);

        // Live moving-blocker collision with player in Level 2
        if (
          currentLevel === 2 &&
          blockers.some((b) => Math.round(b.col) === playerGrid.col && Math.round(b.row) === playerGrid.row)
        ) {
          loseLife("Hit by blocker!");
        }
      }

      blockerFrameId = requestAnimationFrame(tick);
    }

    blockerFrameId = requestAnimationFrame(tick);
  }

  function getCellInteraction(col, row) {
    const grid = renderer.grid;
    if (row < 0 || row >= grid.length || col < 0 || col >= grid[row].length) {
      return "boundary";
    }
    if (grid[row][col] === window.DrumMaze.CELL.WALL) {
      return "wall";
    }
    if (blockers.some((b) => Math.round(b.col) === col && Math.round(b.row) === row)) {
      return "blocker";
    }
    if (grid[row][col] === window.DrumMaze.CELL.EXIT) {
      return "exit";
    }
    return "ok";
  }

  function canMoveTo(col, row) {
    const interaction = getCellInteraction(col, row);
    return interaction === "ok" || interaction === "exit";
  }

  function findExitCell() {
    const grid = renderer.grid;
    const { EXIT } = window.DrumMaze.CELL;
    for (let r = 0; r < grid.length; r++) {
      for (let c = 0; c < grid[r].length; c++) {
        if (grid[r][c] === EXIT) return { col: c, row: r };
      }
    }
    return null;
  }

  function isWalkableCell(col, row) {
    const grid = renderer.grid;
    if (row < 0 || row >= grid.length || col < 0 || col >= grid[row].length) {
      return false;
    }
    return grid[row][col] !== window.DrumMaze.CELL.WALL;
  }

  function pickNextCueDirection() {
    const exit = findExitCell();
    if (!exit) return null;

    // BFS shortest path ignoring moving blockers so cues never stop while a blocker crosses a corridor
    const startKey = `${playerGrid.col},${playerGrid.row}`;
    const queue = [{ col: playerGrid.col, row: playerGrid.row, firstDir: null }];
    const visited = new Set([startKey]);

    while (queue.length > 0) {
      const current = queue.shift();
      if (current.col === exit.col && current.row === exit.row) {
        return current.firstDir;
      }

      for (const [dir, { dCol, dRow }] of Object.entries(DIR_DELTAS)) {
        const nextCol = current.col + dCol;
        const nextRow = current.row + dRow;
        const key = `${nextCol},${nextRow}`;
        if (visited.has(key)) continue;
        if (!isWalkableCell(nextCol, nextRow)) continue;

        visited.add(key);
        queue.push({
          col: nextCol,
          row: nextRow,
          firstDir: current.firstDir || dir,
        });
      }
    }

    return null;
  }

  function scheduleNextCue(delayMs = 450) {
    clearCueTimers();
    if (currentScreen !== "stageScreen" || isPaused || levelComplete) return;
    cueTimer = window.setTimeout(() => {
      cueTimer = null;
      playNextCue();
    }, delayMs);
  }

  function playNextCue() {
    if (currentScreen !== "stageScreen" || isPaused || levelComplete) return;
    const dir = pickNextCueDirection();
    if (!dir) return;

    activeCueDirection = dir;
    awaitingInput = true;
    const cue = audio.playDirectionCue(dir);
    highlightCueChip(cue);
    const label = String(cue || "").toUpperCase();
    cueFeedback.textContent = currentLevel === 2
      ? `Match ${label}`
      : `Match ${label} ${DIR_DELTAS[dir].arrow}`;
  }

  function flashCueBar(className, message) {
    cueBar.classList.remove("cue-bar--wrong", "cue-bar--good");
    // Force reflow so rapid repeated errors re-trigger the highlight
    void cueBar.offsetWidth;
    cueBar.classList.add(className);
    if (message) cueFeedback.textContent = message;

    if (feedbackTimer) window.clearTimeout(feedbackTimer);
    feedbackTimer = window.setTimeout(() => {
      cueBar.classList.remove("cue-bar--wrong", "cue-bar--good");
      feedbackTimer = null;
    }, 260);
  }

  function animatePlayerMove(fromCol, fromRow, toCol, toRow, onComplete) {
    const duration = 140; // ms
    const startTime = performance.now();
    moveAnim = { fromCol, fromRow, toCol, toRow, startTime, duration };

    function step(now) {
      if (!moveAnim) return;
      const elapsed = now - moveAnim.startTime;
      const t = Math.min(1, elapsed / moveAnim.duration);
      const eased = 1 - Math.pow(1 - t, 3);

      playerVisual.col = moveAnim.fromCol + (moveAnim.toCol - moveAnim.fromCol) * eased;
      playerVisual.row = moveAnim.fromRow + (moveAnim.toRow - moveAnim.fromRow) * eased;
      renderer.render(playerVisual, blockers);

      if (t < 1) {
        animFrameId = requestAnimationFrame(step);
      } else {
        playerVisual.col = moveAnim.toCol;
        playerVisual.row = moveAnim.toRow;
        moveAnim = null;
        animFrameId = null;
        if (onComplete) onComplete();
      }
    }

    animFrameId = requestAnimationFrame(step);
  }

  function highlightCueChip(cueType) {
    document.querySelectorAll(".cue-chip").forEach((chip) => {
      chip.classList.toggle("cue-chip--active", Boolean(cueType) && chip.getAttribute("data-cue") === cueType);
    });
  }

  function handleLevelComplete() {
    setPhase("completed");
    awaitingInput = false;
    activeCueDirection = null;
    stopHudTimer();
    clearCueTimers();

    // Award completion bonus (and remaining-time bonus on Level 2)
    score += 50 + (currentLevel === 2 ? timeRemaining * 2 : 0);
    hudScore.textContent = String(score);
    completeScore.textContent = String(score);

    if (currentLevel === 1) {
      if (!progress.level1Completed) {
        progress = { ...progress, level1Completed: true };
        saveProgress(progress);
        renderProgressUI();
      }
      completeTitle.textContent = "LEVEL 1 COMPLETED!";
      completeSubtitle.textContent = "Level 2 - Rhythm Challenge is now unlocked!";
      continueLevel2Btn.classList.remove("hidden");
    } else {
      completeTitle.textContent = `LEVEL ${currentLevel} COMPLETED!`;
      completeSubtitle.textContent = "Great rhythm! You finished the maze.";
      continueLevel2Btn.classList.add("hidden");
    }

    audio.playCue("kick", 1);
    audio.startBackgroundBeat(CONFIG.rhythm.bpm);
    showScreen("levelCompleteScreen");
  }

  function tryMove(dCol, dRow) {
    if (currentScreen !== "stageScreen" || isPaused || levelComplete || moveAnim || !awaitingInput) {
      return;
    }
    if (Math.abs(dCol) + Math.abs(dRow) !== 1) return;

    const direction =
      dRow === -1 ? "up" :
        dRow === 1 ? "down" :
          dCol === -1 ? "left" : "right";

    // Reject incorrect input with brief feedback (keep same cue active)
    if (direction !== activeCueDirection) {
      audio.playSfx("error");
      const expectedCue = String(CONFIG.directionCues[activeCueDirection] || "").toUpperCase();
      const hintText = currentLevel === 2
        ? `Wrong key! Follow ${expectedCue}`
        : `Wrong key! Follow ${expectedCue} ${DIR_DELTAS[activeCueDirection].arrow}`;
      flashCueBar("cue-bar--wrong", hintText);
      return;
    }

    const targetCol = playerGrid.col + dCol;
    const targetRow = playerGrid.row + dRow;
    const interaction = getCellInteraction(targetCol, targetRow);

    if (interaction === "boundary") {
      audio.playSfx("error");
      flashCueBar("cue-bar--wrong", "Blocked: maze boundary!");
      return;
    }
    if (interaction === "wall") {
      if (currentLevel === 2) {
        loseLife("Hit a wall!");
      } else {
        audio.playSfx("error");
        flashCueBar("cue-bar--wrong", "Blocked: wall ahead!");
      }
      return;
    }
    if (interaction === "blocker") {
      if (currentLevel === 2) {
        loseLife("Hit by blocker!");
      } else {
        audio.playSfx("error");
        flashCueBar("cue-bar--wrong", "Blocked by obstacle!");
      }
      return;
    }

    // Lock input until move animation completes (prevents duplicate inputs / overlapping cues)
    awaitingInput = false;
    score += 10;
    hudScore.textContent = String(score);
    flashCueBar("cue-bar--good", interaction === "exit" ? "Reached EXIT!" : "Nice!");

    const fromCol = playerGrid.col;
    const fromRow = playerGrid.row;
    lastGrid = { col: fromCol, row: fromRow };
    playerGrid = { col: targetCol, row: targetRow };

    animatePlayerMove(fromCol, fromRow, targetCol, targetRow, () => {
      if (interaction === "exit") {
        handleLevelComplete();
      } else {
        // Level 2 uses noticeably faster drum cues than Level 1
        scheduleNextCue(currentLevel === 2 ? 180 : 420);
      }
    });
  }

  function setPhase(nextPhase) {
    // Allowed states: "ready", "playing", "paused", "completed", "gameover"
    state.phase = nextPhase;
    isPaused = nextPhase === "paused";
    levelComplete = nextPhase === "completed" || nextPhase === "gameover";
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
      if (statusText) statusText.textContent = "Audio active — follow the beat!";
    } else if (statusText) {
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
        if (currentScreen === "stageScreen") stopLevelLoop();
        showScreen(target);
        if (target === "homeScreen" || target === "levelScreen") {
          audio.startBackgroundBeat(CONFIG.rhythm.bpm);
        }
      }
    });
  });

  async function startLevel(levelNum) {
    if (levelNum === 2 && !progress.level1Completed) return;
    currentLevel = levelNum;
    const levelBpm = levelNum === 2 ? 120 : 90;
    await ensureAudio(levelBpm);
    audio.playSfx("click");

    stopLevelLoop();
    setPhase("ready");
    blockers = [];
    stageTitle.textContent = levelNum === 2 ? "2" : "1";
    score = 0;
    timeRemaining = LEVEL2_TIME_LIMIT;
    lives = LEVEL2_MAX_LIVES;
    invulnerableUntil = 0;
    renderLives();
    hudScore.textContent = "0";
    hudTimer.textContent = formatTime(timeRemaining);
    // Level 1 is a simple training maze with no timer and no life limit
    if (hudTimerStat) {
      hudTimerStat.classList.toggle("hidden", levelNum === 1);
    }
    if (hudLivesStat) {
      hudLivesStat.classList.toggle("hidden", levelNum === 1);
    }
    // Hide on-screen direction arrow hints during Level 2 (keep visible in Level 1)
    if (cueBar) {
      cueBar.classList.toggle("hide-hints", levelNum === 2);
    }
    pauseBtn.setAttribute("aria-pressed", "false");
    pauseBtn.textContent = "PAUSE";
    cueFeedback.textContent = "Listen for the drum cue...";

    renderer.setLevel(currentLevel);
    initBlockersForLevel(currentLevel);
    showScreen("stageScreen");
    resetPlayerToStart();
    renderer.render(playerVisual, blockers);
    setPhase("playing");
    if (levelNum !== 1) {
      startHudTimer();
      startBlockerLoop();
    }
    scheduleNextCue(500);
  }

  // Level selection buttons
  document.querySelectorAll(".level-select-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      startLevel(Number(btn.getAttribute("data-level")));
    });
  });

  // Continue to Level 2 from Level 1 complete screen
  continueLevel2Btn.addEventListener("click", () => {
    startLevel(2);
  });

  // Retry Level 2 from Game Over screen
  retryLevelBtn.addEventListener("click", () => {
    startLevel(2);
  });

  function pauseGame() {
    if (state.phase !== "playing") return;
    setPhase("paused");
    clearCueTimers();
    awaitingInput = false;
    pauseBtn.setAttribute("aria-pressed", "true");
    pauseBtn.textContent = "RESUME";
    cueFeedback.textContent = "Paused";
    showScreen("pauseScreen");
  }

  function resumeGame() {
    if (state.phase !== "paused") return;
    setPhase("playing");
    pauseBtn.setAttribute("aria-pressed", "false");
    pauseBtn.textContent = "PAUSE";
    showScreen("stageScreen");
    renderer.render(playerVisual, blockers);

    if (activeCueDirection) {
      awaitingInput = true;
      const cue = audio.playDirectionCue(activeCueDirection);
      highlightCueChip(cue);
      const label = String(cue || "").toUpperCase();
      cueFeedback.textContent = currentLevel === 2
        ? `Match ${label}`
        : `Match ${label} ${DIR_DELTAS[activeCueDirection].arrow}`;
    } else {
      scheduleNextCue(350);
    }
  }

  // Pause button opens pause screen
  pauseBtn.addEventListener("click", () => {
    if (state.phase === "playing") {
      pauseGame();
    } else if (state.phase === "paused") {
      resumeGame();
    }
  });

  // Pause screen buttons
  resumeBtn.addEventListener("click", resumeGame);
  restartBtn.addEventListener("click", () => {
    startLevel(currentLevel);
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
      if (currentScreen === "pauseScreen") {
        resumeGame();
      } else if (currentScreen === "stageScreen" || currentScreen === "levelCompleteScreen" || currentScreen === "gameOverScreen") {
        stopLevelLoop();
        setPhase("ready");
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
