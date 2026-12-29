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

Because the project uses ES modules (`<script type="module">`), serve the folder over a local HTTP server rather than opening `index.html` via `file://`.

For example, with Python:

```bash
python -m http.server 8000
```

Then open <http://localhost:8000> in your browser.
