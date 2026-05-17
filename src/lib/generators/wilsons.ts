import type { GenStep, Maze } from '../../types';
import { createMaze, getNeighbors, removeWall, cellKey, randomInt } from '../maze';

export function wilsonsAlgorithm(width: number, height: number): { maze: Maze; steps: GenStep[] } {
  const maze = createMaze(width, height);
  const steps: GenStep[] = [];
  const inMaze = new Set<string>();

  // Add a random cell to start
  const startRow = randomInt(height);
  const startCol = randomInt(width);
  inMaze.add(cellKey(startRow, startCol));
  steps.push({ type: 'visit', row: startRow, col: startCol });

  let remaining = width * height - 1;

  while (remaining > 0) {
    // Find an unvisited cell to start a random walk
    let walkStart: [number, number] | null = null;
    outerSearch: for (let r = 0; r < height; r++) {
      for (let c = 0; c < width; c++) {
        if (!inMaze.has(cellKey(r, c))) {
          walkStart = [r, c];
          break outerSearch;
        }
      }
    }
    if (!walkStart) break;

    // Loop-erased random walk
    const [wr, wc] = walkStart;
    const walkPath: [number, number][] = [[wr, wc]];
    const walkIndex = new Map<string, number>();
    walkIndex.set(cellKey(wr, wc), 0);

    steps.push({ type: 'move', row: wr, col: wc });

    let currentRow = wr;
    let currentCol = wc;

    while (!inMaze.has(cellKey(currentRow, currentCol))) {
      const neighbors = getNeighbors(maze, currentRow, currentCol);
      const { row: nr, col: nc } = neighbors[randomInt(neighbors.length)];

      steps.push({ type: 'move', row: nr, col: nc });

      const nKey = cellKey(nr, nc);
      if (walkIndex.has(nKey)) {
        // Loop detected — erase the loop
        const loopStart = walkIndex.get(nKey)!;
        for (let i = loopStart + 1; i < walkPath.length; i++) {
          walkIndex.delete(cellKey(walkPath[i][0], walkPath[i][1]));
        }
        walkPath.splice(loopStart + 1);
      } else {
        walkIndex.set(nKey, walkPath.length);
        walkPath.push([nr, nc]);
      }

      currentRow = nr;
      currentCol = nc;
    }

    // Incorporate the walk path into the maze
    for (let i = 0; i < walkPath.length - 1; i++) {
      const [fr, fc] = walkPath[i];
      const [tr, tc] = walkPath[i + 1];

      const dr = tr - fr;
      const dc = tc - fc;
      const dir = dr === -1 ? 'top' : dr === 1 ? 'bottom' : dc === 1 ? 'right' : 'left';

      removeWall(maze, fr, fc, tr, tc, dir);
      inMaze.add(cellKey(fr, fc));
      remaining--;

      steps.push({ type: 'carve', fromRow: fr, fromCol: fc, toRow: tr, toCol: tc, dir });
      steps.push({ type: 'visit', row: fr, col: fc });
    }
    // The last cell of walkPath is already in maze
    inMaze.add(cellKey(walkPath[walkPath.length - 1][0], walkPath[walkPath.length - 1][1]));
  }

  return { maze, steps };
}
