import type { DisplayState, Maze, Theme } from '../types';
import { cellKey } from './maze';

export function renderMaze(
  ctx: CanvasRenderingContext2D,
  canvasWidth: number,
  canvasHeight: number,
  maze: Maze,
  display: DisplayState,
  theme: Theme
): void {
  const { width: cols, height: rows } = maze;
  const cellW = canvasWidth / cols;
  const cellH = canvasHeight / rows;

  // Build path lookup for O(1) access
  const pathSet = new Set(display.solutionPath.map(([r, c]) => cellKey(r, c)));
  const currentGenKey = display.currentGen ? cellKey(display.currentGen[0], display.currentGen[1]) : null;
  const currentSolveKey = display.currentSolve
    ? cellKey(display.currentSolve[0], display.currentSolve[1])
    : null;

  // Fill background
  ctx.fillStyle = theme.background;
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);

  // Draw cell backgrounds
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const k = cellKey(row, col);
      const x = Math.floor(col * cellW);
      const y = Math.floor(row * cellH);
      const w = Math.ceil(cellW);
      const h = Math.ceil(cellH);

      let color = theme.passage;

      if (pathSet.has(k)) {
        color = theme.path;
      } else if (k === currentSolveKey) {
        color = theme.currentSolve;
      } else if (display.inQueue.has(k)) {
        color = theme.queueSolve;
      } else if (display.explored.has(k)) {
        color = theme.exploredSolve;
      } else if (k === currentGenKey) {
        color = theme.currentGen;
      } else if (display.frontier.has(k)) {
        color = theme.frontierGen;
      } else if (display.visited.has(k)) {
        color = theme.visitedGen;
      }

      ctx.fillStyle = color;
      ctx.fillRect(x, y, w, h);
    }
  }

  // Draw walls
  const wallThickness = Math.max(1, Math.min(cellW, cellH) * 0.12);
  ctx.strokeStyle = theme.wall;
  ctx.lineWidth = wallThickness;
  ctx.lineCap = 'square';

  ctx.beginPath();
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const cell = maze.cells[row][col];
      const x = col * cellW;
      const y = row * cellH;

      if (cell.walls.top) {
        ctx.moveTo(x, y);
        ctx.lineTo(x + cellW, y);
      }
      if (cell.walls.right) {
        ctx.moveTo(x + cellW, y);
        ctx.lineTo(x + cellW, y + cellH);
      }
      if (cell.walls.bottom) {
        ctx.moveTo(x, y + cellH);
        ctx.lineTo(x + cellW, y + cellH);
      }
      if (cell.walls.left) {
        ctx.moveTo(x, y);
        ctx.lineTo(x, y + cellH);
      }
    }
  }
  ctx.stroke();

  // Draw solution path as a smooth line
  if (display.solutionPath.length > 1) {
    ctx.strokeStyle = theme.path;
    ctx.lineWidth = Math.min(cellW, cellH) * 0.35;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.globalAlpha = 0.75;
    ctx.beginPath();
    for (let i = 0; i < display.solutionPath.length; i++) {
      const [r, c] = display.solutionPath[i];
      const px = c * cellW + cellW / 2;
      const py = r * cellH + cellH / 2;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  // Draw start and end markers
  const radius = Math.min(cellW, cellH) * 0.28;

  // Start (top-left)
  const sx = cellW / 2;
  const sy = cellH / 2;
  ctx.fillStyle = theme.start;
  ctx.shadowColor = theme.start;
  ctx.shadowBlur = 10;
  ctx.beginPath();
  ctx.arc(sx, sy, radius, 0, Math.PI * 2);
  ctx.fill();

  // End (bottom-right)
  const ex = (cols - 1) * cellW + cellW / 2;
  const ey = (rows - 1) * cellH + cellH / 2;
  ctx.fillStyle = theme.end;
  ctx.shadowColor = theme.end;
  ctx.shadowBlur = 10;
  ctx.beginPath();
  ctx.arc(ex, ey, radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.shadowBlur = 0;
}

export function exportCanvasToPNG(canvas: HTMLCanvasElement): void {
  const link = document.createElement('a');
  link.download = `maze-${Date.now()}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
