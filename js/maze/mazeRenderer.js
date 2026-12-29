/**
 * HTML5 Canvas renderer for the Drum Maze gameplay screen.
 * Renders predefined 2D level maps using distinct visuals for WALL, PATH, START, and EXIT.
 */
window.DrumMaze = window.DrumMaze || {};

class MazeRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.CELL = window.DrumMaze.CELL;
    this.level = window.DrumMaze.LEVELS[1];
    this.grid = this.level.grid;
  }

  setLevel(levelId) {
    const level = window.DrumMaze.LEVELS[levelId] || window.DrumMaze.LEVELS[1];
    this.level = level;
    this.grid = level.grid;
  }

  getMetrics() {
    const rows = this.grid.length;
    const cols = this.grid[0].length;
    const cellW = this.canvas.width / cols;
    const cellH = this.canvas.height / rows;
    return { rows, cols, cellW, cellH };
  }

  clear() {
    const { width, height } = this.canvas;
    this.ctx.fillStyle = "#0b1021";
    this.ctx.fillRect(0, 0, width, height);
  }

  drawMaze() {
    const { rows, cols, cellW, cellH } = this.getMetrics();
    const { WALL, START, EXIT } = this.CELL;
    const ctx = this.ctx;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const value = this.grid[r][c];
        const x = c * cellW;
        const y = r * cellH;

        if (value === WALL) {
          ctx.fillStyle = "#1f2a57";
          ctx.fillRect(x, y, cellW, cellH);
          ctx.fillStyle = "#2b376e";
          ctx.fillRect(x + 2, y + 2, cellW - 4, cellH - 4);
          ctx.strokeStyle = "rgba(156, 123, 255, 0.35)";
          ctx.lineWidth = 1;
          ctx.strokeRect(x + 0.5, y + 0.5, cellW - 1, cellH - 1);
        } else {
          ctx.fillStyle = "#0d142b";
          ctx.fillRect(x, y, cellW, cellH);
          ctx.strokeStyle = "rgba(255, 246, 229, 0.06)";
          ctx.lineWidth = 1;
          ctx.strokeRect(x + 0.5, y + 0.5, cellW - 1, cellH - 1);

          if (value === START) {
            this.drawStartMarker(x, y, cellW, cellH);
          } else if (value === EXIT) {
            this.drawExitMarker(x, y, cellW, cellH);
          }
        }
      }
    }
  }

  drawStartMarker(x, y, cellW, cellH) {
    const cx = x + cellW / 2;
    const cy = y + cellH / 2;
    const radius = Math.min(cellW, cellH) * 0.32;
    const ctx = this.ctx;

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, radius * 1.25, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255, 107, 87, 0.24)";
    ctx.fill();

    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fillStyle = "#ff6b57";
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = "#fff6e5";
    ctx.stroke();

    ctx.fillStyle = "#0b1021";
    ctx.font = `800 ${Math.max(9, Math.round(radius * 0.7))}px system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("P", cx, cy + 0.5);
    ctx.restore();
  }

  drawExitMarker(x, y, cellW, cellH) {
    const pad = Math.min(cellW, cellH) * 0.14;
    const w = cellW - pad * 2;
    const h = cellH - pad * 2;
    const ctx = this.ctx;

    ctx.save();
    ctx.fillStyle = "rgba(110, 63, 243, 0.25)";
    ctx.fillRect(x + 2, y + 2, cellW - 4, cellH - 4);

    ctx.fillStyle = "#6e3ff3";
    ctx.strokeStyle = "#fff6e5";
    ctx.lineWidth = 2.5;
    ctx.fillRect(x + pad, y + pad, w, h);
    ctx.strokeRect(x + pad, y + pad, w, h);

    ctx.fillStyle = "#fff6e5";
    ctx.font = `800 ${Math.max(8, Math.round(Math.min(w, h) * 0.3))}px system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("EXIT", x + cellW / 2, y + cellH / 2 + 0.5);
    ctx.restore();
  }

  render() {
    this.clear();
    this.drawMaze();
  }
}

window.DrumMaze.MazeRenderer = MazeRenderer;
