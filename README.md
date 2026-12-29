# Drum Maze

A browser-based 2D rhythm maze game built with HTML, CSS, vanilla JavaScript, HTML5 Canvas, and the Web Audio API. No backend, database, or server is required.

## Running Locally

Simply open `index.html` directly in any modern web browser (double-click or right-click → **Open with** your browser).

## Project Structure

```text
DRUM-MAZE/
├── index.html                  # All screens (Home, Levels, How to Play, Settings, Gameplay, Pause, Complete, Game Over)
├── css/
│   └── style.css               # Arcade theme (navy, purple, coral, cream), animations, responsive layouts
├── js/
│   ├── config.js               # Shared config, drum-direction mapping, default settings & progress keys
│   ├── main.js                 # State machine, navigation, BFS cue loop, timer, lives, blockers, persistence
│   ├── audio/
│   │   └── audioEngine.js      # Web Audio API drum synthesis, SFX (click/error), gain nodes & background beat
│   ├── maze/
│   │   ├── levels.js           # Predefined 2D grid maps (Level 1 & Level 2) and Level 2 blocker patrol paths
│   │   └── mazeRenderer.js     # HTML5 Canvas renderer (maze tiles, pulsing exit, blockers, headphone avatar)
│   └── game/
│       └── gameState.js        # Minimal game state container
└── README.md
```

## Controls

| Action | Keys |
| :--- | :--- |
| Move Up (`KICK`) | `↑` or `W` |
| Move Right (`SNARE`) | `→` or `D` |
| Move Down (`HI-HAT`) | `↓` or `S` |
| Move Left (`TOM`) | `←` or `A` |
| Go Back | `Esc` |

## Features

- **Home Screen** with `PLAY`, `HOW TO PLAY`, and `SETTINGS` navigation.
- **Level Selection & Persistence** (`localStorage`):
  - **Level 1 - Rhythm Training** (`12×9`, 90 BPM): Unlocked by default. No timer, no moving blockers, no life limit. Shows directional arrow hints. Reaching `EXIT` unlocks Level 2 and saves progress.
  - **Level 2 - Rhythm Challenge** (`16×11`, 120 BPM): Locked until Level 1 is completed. Features a **60s countdown timer**, **3 lives (hearts)**, **3 smooth moving blockers** (including a vertical patrol before the exit gap), faster drum cues, and hidden arrow hints.
- **Audio Settings** (`localStorage`): Master Sound toggle, Drum Volume (`0–100%`), Sound-Effects Volume (`0–100%`), and Reset to Default. All UI clicks, error buzzes, drum cues, and the looping background groove respect these settings.
- **Explicit Game States**: `ready`, `playing`, `paused`, `completed`, and `gameover`.
- **Pause Screen**: Stops movement, timer, blockers, and pending cues, with `RESUME`, `RESTART LEVEL`, and `BACK TO LEVELS`.
- **Consistent Scoring**: `+10` per valid step, `+50` completion bonus, and `+2 × remaining seconds` time bonus on Level 2.
