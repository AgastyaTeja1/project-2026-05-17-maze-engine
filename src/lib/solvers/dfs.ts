import type { Maze, SolveStep } from '../../types';
import { getAccessibleNeighbors, cellKey } from '../maze';

export function dfs(
  maze: Maze,
  startRow: number,
  startCol: number,
  endRow: number,
  endCol: number
): { steps: SolveStep[]; path: [number, number][] } {
  const steps: SolveStep[] = [];
  const visited = new Set<string>();
  const parent = new Map<string, [number, number] | null>();
  const stack: [number, number][] = [[startRow, startCol]];

  const startKey = cellKey(startRow, startCol);
  parent.set(startKey, null);
  steps.push({ type: 'queue', add: [[startRow, startCol]], remove: [] });

  while (stack.length > 0) {
    const [row, col] = stack.pop()!;
    const key = cellKey(row, col);

    if (visited.has(key)) continue;
    visited.add(key);
    steps.push({ type: 'explore', row, col });

    if (row === endRow && col === endCol) {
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
        if (!parent.has(nKey)) parent.set(nKey, [row, col]);
        stack.push([nr, nc]);
        added.push([nr, nc]);
      }
    }
    if (added.length > 0) {
      steps.push({ type: 'queue', add: added, remove: [] });
    }
  }

  return { steps, path: [] };
}
