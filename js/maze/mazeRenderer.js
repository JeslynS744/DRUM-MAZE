/**
 * HTML5 Canvas renderer scaffold for the Drum Maze.
 * Draws a neutral background grid and placeholder message (no gameplay yet).
 */
window.DrumMaze = window.DrumMaze || {};

class MazeRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.config = window.DrumMaze.CONFIG;
    this.cols = this.config.maze.cols;
    this.rows = this.config.maze.rows;
  }

  clear() {
    const { width, height } = this.canvas;
    this.ctx.fillStyle = this.config.colors.background;
    this.ctx.fillRect(0, 0, width, height);
  }

  drawGrid() {
    const { width, height } = this.canvas;
    const cellW = width / this.cols;
    const cellH = height / this.rows;

    this.ctx.strokeStyle = this.config.colors.gridLine;
    this.ctx.lineWidth = 1;

    for (let c = 0; c <= this.cols; c++) {
      const x = Math.round(c * cellW) + 0.5;
      this.ctx.beginPath();
      this.ctx.moveTo(x, 0);
      this.ctx.lineTo(x, height);
      this.ctx.stroke();
    }

    for (let r = 0; r <= this.rows; r++) {
      const y = Math.round(r * cellH) + 0.5;
      this.ctx.beginPath();
      this.ctx.moveTo(0, y);
      this.ctx.lineTo(width, y);
      this.ctx.stroke();
    }
  }

  drawPlaceholder() {
    const { width, height } = this.canvas;
    this.ctx.fillStyle = this.config.colors.label;
    this.ctx.font = "16px system-ui, -apple-system, sans-serif";
    this.ctx.textAlign = "center";
    this.ctx.textBaseline = "middle";
    this.ctx.fillText("Drum Maze Canvas Ready", width / 2, height / 2 - 12);

    this.ctx.fillStyle = this.config.colors.accent;
    this.ctx.font = "13px system-ui, -apple-system, sans-serif";
    this.ctx.fillText("Gameplay not implemented yet", width / 2, height / 2 + 14);
  }

  render() {
    this.clear();
    this.drawGrid();
    this.drawPlaceholder();
  }
}

window.DrumMaze.MazeRenderer = MazeRenderer;
