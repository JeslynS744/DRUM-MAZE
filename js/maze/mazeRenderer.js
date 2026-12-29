/**
 * HTML5 Canvas renderer for the Drum Maze gameplay screen.
 * Draws the themed maze grid, walls, clear player start marker, and exit marker.
 */
window.DrumMaze = window.DrumMaze || {};

class MazeRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.config = window.DrumMaze.CONFIG;

    // Preview maze layout (1 = wall, 0 = path) for visual stage
    this.grid = [
      [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
      [1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1],
      [1, 0, 1, 0, 1, 0, 1, 1, 1, 1, 0, 1],
      [1, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 1],
      [1, 0, 1, 1, 1, 1, 1, 0, 1, 0, 1, 1],
      [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
      [1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 0, 1],
      [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
      [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    ];
    this.startCell = { col: 1, row: 1 };
    this.exitCell = { col: 10, row: 7 };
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
    const ctx = this.ctx;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = c * cellW;
        const y = r * cellH;
        if (this.grid[r][c] === 1) {
          ctx.fillStyle = "#1b244c";
          ctx.fillRect(x, y, cellW, cellH);
          ctx.strokeStyle = "rgba(156, 123, 255, 0.32)";
          ctx.lineWidth = 1;
          ctx.strokeRect(x + 0.5, y + 0.5, cellW - 1, cellH - 1);
        } else {
          ctx.fillStyle = "#0e152c";
          ctx.fillRect(x, y, cellW, cellH);
          ctx.strokeStyle = "rgba(255, 246, 229, 0.06)";
          ctx.lineWidth = 1;
          ctx.strokeRect(x + 0.5, y + 0.5, cellW - 1, cellH - 1);
        }
      }
    }
  }

  drawStartMarker() {
    const { cellW, cellH } = this.getMetrics();
    const cx = (this.startCell.col + 0.5) * cellW;
    const cy = (this.startCell.row + 0.5) * cellH;
    const radius = Math.min(cellW, cellH) * 0.32;
    const ctx = this.ctx;

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, radius * 1.25, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255, 107, 87, 0.22)";
    ctx.fill();

    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fillStyle = "#ff6b57";
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = "#fff6e5";
    ctx.stroke();

    ctx.fillStyle = "#0b1021";
    ctx.font = `800 ${Math.max(9, Math.round(radius * 0.65))}px system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("P", cx, cy + 0.5);
    ctx.restore();
  }

  drawExitMarker() {
    const { cellW, cellH } = this.getMetrics();
    const x = this.exitCell.col * cellW;
    const y = this.exitCell.row * cellH;
    const pad = Math.min(cellW, cellH) * 0.16;
    const w = cellW - pad * 2;
    const h = cellH - pad * 2;
    const ctx = this.ctx;

    ctx.save();
    ctx.fillStyle = "rgba(156, 123, 255, 0.24)";
    ctx.fillRect(x + 2, y + 2, cellW - 4, cellH - 4);

    ctx.strokeStyle = "#fff6e5";
    ctx.lineWidth = 2.5;
    ctx.fillStyle = "#6e3ff3";
    ctx.fillRect(x + pad, y + pad, w, h);
    ctx.strokeRect(x + pad, y + pad, w, h);

    ctx.fillStyle = "#fff6e5";
    ctx.font = `800 ${Math.max(9, Math.round(Math.min(w, h) * 0.28))}px system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("EXIT", x + cellW / 2, y + cellH / 2 + 0.5);
    ctx.restore();
  }

  render() {
    this.clear();
    this.drawMaze();
    this.drawStartMarker();
    this.drawExitMarker();
  }
}

window.DrumMaze.MazeRenderer = MazeRenderer;
