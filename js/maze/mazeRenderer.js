/**
 * HTML5 Canvas renderer for the Drum Maze gameplay screen.
 * Renders predefined 2D level maps using distinct visuals for WALL, PATH, START, EXIT,
 * and an animated visible player marker.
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

  findStartCell() {
    const { START } = this.CELL;
    for (let r = 0; r < this.grid.length; r++) {
      for (let c = 0; c < this.grid[r].length; c++) {
        if (this.grid[r][c] === START) {
          return { col: c, row: r };
        }
      }
    }
    return { col: 1, row: 1 };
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
            ctx.fillStyle = "rgba(255, 107, 87, 0.16)";
            ctx.fillRect(x + 2, y + 2, cellW - 4, cellH - 4);
          } else if (value === EXIT) {
            this.drawExitMarker(x, y, cellW, cellH);
          }
        }
      }
    }
  }

  drawExitMarker(x, y, cellW, cellH) {
    const pad = Math.min(cellW, cellH) * 0.14;
    const w = cellW - pad * 2;
    const h = cellH - pad * 2;
    const ctx = this.ctx;

    ctx.save();
    const pulse = 0.22 + 0.08 * Math.sin(performance.now() * 0.004);
    ctx.fillStyle = `rgba(156, 123, 255, ${pulse.toFixed(3)})`;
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

  drawPlayer(playerPos) {
    const { cellW, cellH } = this.getMetrics();
    const cx = (playerPos.col + 0.5) * cellW;
    const cy = (playerPos.row + 0.5) * cellH;
    const r = Math.min(cellW, cellH) * 0.34;
    const ctx = this.ctx;

    ctx.save();

    // Soft outer glow
    ctx.beginPath();
    ctx.arc(cx, cy, r * 1.32, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255, 107, 87, 0.25)";
    ctx.fill();

    // Headphone band
    ctx.beginPath();
    ctx.arc(cx, cy - r * 0.06, r * 0.96, Math.PI * 1.08, Math.PI * 1.92);
    ctx.strokeStyle = "#fff6e5";
    ctx.lineWidth = Math.max(2, r * 0.2);
    ctx.lineCap = "round";
    ctx.stroke();

    // Left & right headphone earcups
    ctx.fillStyle = "#6e3ff3";
    ctx.strokeStyle = "#fff6e5";
    ctx.lineWidth = Math.max(1.2, r * 0.09);

    ctx.beginPath();
    ctx.ellipse(cx - r * 0.9, cy + r * 0.02, r * 0.22, r * 0.34, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(cx + r * 0.9, cy + r * 0.02, r * 0.22, r * 0.34, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Avatar head/body
    ctx.beginPath();
    ctx.arc(cx, cy + r * 0.05, r * 0.82, 0, Math.PI * 2);
    ctx.fillStyle = "#ff6b57";
    ctx.fill();
    ctx.lineWidth = Math.max(1.5, r * 0.13);
    ctx.strokeStyle = "#fff6e5";
    ctx.stroke();

    // Eyes
    const eyeOffsetX = r * 0.28;
    const eyeY = cy - r * 0.06;
    const eyeR = Math.max(1.6, r * 0.14);
    ctx.fillStyle = "#0b1021";
    ctx.beginPath();
    ctx.arc(cx - eyeOffsetX, eyeY, eyeR, 0, Math.PI * 2);
    ctx.arc(cx + eyeOffsetX, eyeY, eyeR, 0, Math.PI * 2);
    ctx.fill();

    // Eye highlights
    ctx.fillStyle = "#fff6e5";
    ctx.beginPath();
    ctx.arc(cx - eyeOffsetX - eyeR * 0.3, eyeY - eyeR * 0.3, eyeR * 0.35, 0, Math.PI * 2);
    ctx.arc(cx + eyeOffsetX - eyeR * 0.3, eyeY - eyeR * 0.3, eyeR * 0.35, 0, Math.PI * 2);
    ctx.fill();

    // Smile
    ctx.beginPath();
    ctx.arc(cx, cy + r * 0.14, r * 0.28, 0.18 * Math.PI, 0.82 * Math.PI);
    ctx.strokeStyle = "#0b1021";
    ctx.lineWidth = Math.max(1.4, r * 0.1);
    ctx.lineCap = "round";
    ctx.stroke();

    ctx.restore();
  }

  drawBlockers(blockers) {
    if (!blockers || blockers.length === 0) return;
    const { cellW, cellH } = this.getMetrics();
    const ctx = this.ctx;

    blockers.forEach((b) => {
      const cx = (b.col + 0.5) * cellW;
      const cy = (b.row + 0.5) * cellH;
      const r = Math.min(cellW, cellH) * 0.3;

      ctx.save();
      // Subtle glow
      ctx.beginPath();
      ctx.arc(cx, cy, r * 1.25, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(156, 123, 255, 0.28)";
      ctx.fill();

      // Rotating-diamond hazard body
      ctx.translate(cx, cy);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = "#6e3ff3";
      ctx.strokeStyle = "#fff6e5";
      ctx.lineWidth = Math.max(1.5, r * 0.14);
      ctx.fillRect(-r * 0.72, -r * 0.72, r * 1.44, r * 1.44);
      ctx.strokeRect(-r * 0.72, -r * 0.72, r * 1.44, r * 1.44);

      // Inner coral core
      ctx.fillStyle = "#ff6b57";
      ctx.fillRect(-r * 0.26, -r * 0.26, r * 0.52, r * 0.52);
      ctx.restore();
    });
  }

  render(playerPos, blockers) {
    this.clear();
    this.drawMaze();
    this.drawBlockers(blockers);
    this.drawPlayer(playerPos || this.findStartCell());
  }
}

window.DrumMaze.MazeRenderer = MazeRenderer;
