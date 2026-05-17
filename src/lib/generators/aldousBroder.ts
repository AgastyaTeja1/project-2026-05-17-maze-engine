import type { GenStep, Maze } from '../../types';
import { createMaze, getNeighbors, removeWall, cellKey, randomInt } from '../maze';

export function aldousBroder(width: number, height: number): { maze: Maze; steps: GenStep[] } {
  const maze = createMaze(width, height);
  const steps: GenStep[] = [];
  const visited = new Set<string>();

  let row = randomInt(height);
  let col = randomInt(width);

  visited.add(cellKey(row, col));
  steps.push({ type: 'visit', row, col });
  steps.push({ type: 'move', row, col });

  let remaining = width * height - 1;

  while (remaining > 0) {
    const neighbors = getNeighbors(maze, row, col);
    const { row: nr, col: nc, dir } = neighbors[randomInt(neighbors.length)];

    if (!visited.has(cellKey(nr, nc))) {
      removeWall(maze, row, col, nr, nc, dir);
      visited.add(cellKey(nr, nc));
      remaining--;

      steps.push({ type: 'carve', fromRow: row, fromCol: col, toRow: nr, toCol: nc, dir });
      steps.push({ type: 'visit', row: nr, col: nc });
    }

    row = nr;
    col = nc;
    steps.push({ type: 'move', row, col });
  }

  return { maze, steps };
}
