import type { GenStep, Maze } from '../../types';
import { createMaze, getNeighbors, removeWall, cellKey, randomInt } from '../maze';

export function recursiveBacktracker(
  width: number,
  height: number
): { maze: Maze; steps: GenStep[] } {
  const maze = createMaze(width, height);
  const steps: GenStep[] = [];
  const visited = new Set<string>();
  const stack: [number, number][] = [];

  const startRow = randomInt(height);
  const startCol = randomInt(width);

  visited.add(cellKey(startRow, startCol));
  stack.push([startRow, startCol]);
  steps.push({ type: 'visit', row: startRow, col: startCol });
  steps.push({ type: 'move', row: startRow, col: startCol });

  while (stack.length > 0) {
    const [row, col] = stack[stack.length - 1];
    const unvisited = getNeighbors(maze, row, col).filter(
      ({ row: nr, col: nc }) => !visited.has(cellKey(nr, nc))
    );

    if (unvisited.length > 0) {
      const { row: nextRow, col: nextCol, dir } = unvisited[randomInt(unvisited.length)];
      removeWall(maze, row, col, nextRow, nextCol, dir);
      visited.add(cellKey(nextRow, nextCol));
      stack.push([nextRow, nextCol]);

      steps.push({ type: 'carve', fromRow: row, fromCol: col, toRow: nextRow, toCol: nextCol, dir });
      steps.push({ type: 'visit', row: nextRow, col: nextCol });
      steps.push({ type: 'move', row: nextRow, col: nextCol });
    } else {
      stack.pop();
      if (stack.length > 0) {
        steps.push({ type: 'move', row: stack[stack.length - 1][0], col: stack[stack.length - 1][1] });
      }
    }
  }

  return { maze, steps };
}
