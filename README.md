# Drum Maze

A browser-based 2D rhythm maze game built with HTML, CSS, vanilla JavaScript (ES modules), HTML5 Canvas, and the Web Audio API. No backend or database is required.

> **Status:** Project scaffold only. Gameplay has not been implemented yet.

## Project Structure

```text
DRUM-MAZE/
├── index.html                  # Entry point and app shell
├── css/
│   └── style.css               # Styling and layout
├── js/
│   ├── main.js                 # App bootstrap and module wiring
│   ├── config.js               # Shared canvas, maze, and rhythm config
│   ├── audio/
│   │   └── audioEngine.js      # Web Audio API scaffold for drum cues
│   ├── maze/
│   │   └── mazeRenderer.js     # HTML5 Canvas grid/placeholder renderer
│   └── game/
│       └── gameState.js        # Minimal game state container
└── README.md
```

## Running Locally

Simply open `index.html` directly in any modern web browser (no Python or local server required).
