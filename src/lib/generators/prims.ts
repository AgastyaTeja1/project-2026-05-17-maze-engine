import type { GenStep, Maze } from '../../types';
import { createMaze, getNeighbors, removeWall, cellKey, randomInt } from '../maze';

export function primsAlgorithm(width: number, height: number): { maze: Maze; steps: GenStep[] } {
  const maze = createMaze(width, height);
  const steps: GenStep[] = [];
  const visited = new Set<string>();
  const frontier = new Map<string, [number, number]>();

  const startRow = randomInt(height);
  const startCol = randomInt(width);

  const key0 = cellKey(startRow, startCol);
  visited.add(key0);
  steps.push({ type: 'visit', row: startRow, col: startCol });
  steps.push({ type: 'move', row: startRow, col: startCol });

  const addToFrontier = (row: number, col: number): boolean => {
    const k = cellKey(row, col);
    if (!visited.has(k) && !frontier.has(k)) {
      frontier.set(k, [row, col]);
      return true;
    }
    return false;
  };

  const initialAdded: [number, number][] = [];
  for (const { row: nr, col: nc } of getNeighbors(maze, startRow, startCol)) {
    if (addToFrontier(nr, nc)) initialAdded.push([nr, nc]);
  }
  if (initialAdded.length > 0) {
    steps.push({ type: 'frontier', add: initialAdded, remove: [] });
  }

  while (frontier.size > 0) {
    const keys = [...frontier.keys()];
    const chosenKey = keys[randomInt(keys.length)];
    const [row, col] = frontier.get(chosenKey)!;
    frontier.delete(chosenKey);

    steps.push({ type: 'frontier', add: [], remove: [[row, col]] });
    steps.push({ type: 'move', row, col });

    // Find a visited neighbor to connect to
    const visitedNeighbors = getNeighbors(maze, row, col).filter(({ row: nr, col: nc }) =>
      visited.has(cellKey(nr, nc))
    );

    if (visitedNeighbors.length > 0) {
      // dir is FROM frontier cell (row,col) TO visited neighbor (nr,nc)
      const { row: toRow, col: toCol, dir } = visitedNeighbors[randomInt(visitedNeighbors.length)];
      removeWall(maze, row, col, toRow, toCol, dir);
      visited.add(chosenKey);

      steps.push({ type: 'carve', fromRow: row, fromCol: col, toRow, toCol, dir });
      steps.push({ type: 'visit', row, col });

      const added: [number, number][] = [];
      for (const { row: nr, col: nc } of getNeighbors(maze, row, col)) {
        if (addToFrontier(nr, nc)) added.push([nr, nc]);
      }
      if (added.length > 0) {
        steps.push({ type: 'frontier', add: added, remove: [] });
      }
    }
  }

  return { maze, steps };
}
