import type { Maze, SolveStep } from '../../types';
import { getAccessibleNeighbors, cellKey } from '../maze';

export function bfs(
  maze: Maze,
  startRow: number,
  startCol: number,
  endRow: number,
  endCol: number
): { steps: SolveStep[]; path: [number, number][] } {
  const steps: SolveStep[] = [];
  const visited = new Set<string>();
  const parent = new Map<string, [number, number] | null>();
  const queue: [number, number][] = [[startRow, startCol]];

  const startKey = cellKey(startRow, startCol);
  visited.add(startKey);
  parent.set(startKey, null);
  steps.push({ type: 'queue', add: [[startRow, startCol]], remove: [] });

  while (queue.length > 0) {
    const [row, col] = queue.shift()!;
    steps.push({ type: 'explore', row, col });

    if (row === endRow && col === endCol) {
      // Reconstruct path
      const path: [number, number][] = [];
      let cur: [number, number] | null = [row, col];
      while (cur !== null) {
        path.unshift(cur);
        cur = parent.get(cellKey(cur[0], cur[1]))!;
      }
      steps.push({ type: 'path', cells: path });
      return { steps, path };
    }

    const added: [number, number][] = [];
    for (const { row: nr, col: nc } of getAccessibleNeighbors(maze, row, col)) {
      const nKey = cellKey(nr, nc);
      if (!visited.has(nKey)) {
        visited.add(nKey);
        parent.set(nKey, [row, col]);
        queue.push([nr, nc]);
        added.push([nr, nc]);
      }
    }
    if (added.length > 0) {
      steps.push({ type: 'queue', add: added, remove: [] });
    }
  }

  return { steps, path: [] };
}
