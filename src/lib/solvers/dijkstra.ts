import type { Maze, SolveStep } from '../../types';
import { getAccessibleNeighbors, cellKey } from '../maze';

export function dijkstra(
  maze: Maze,
  startRow: number,
  startCol: number,
  endRow: number,
  endCol: number
): { steps: SolveStep[]; path: [number, number][] } {
  const steps: SolveStep[] = [];
  const dist = new Map<string, number>();
  const parent = new Map<string, [number, number] | null>();
  const unvisited = new Set<string>();

  // Initialize all distances to Infinity
  for (let r = 0; r < maze.height; r++) {
    for (let c = 0; c < maze.width; c++) {
      const k = cellKey(r, c);
      dist.set(k, Infinity);
      unvisited.add(k);
    }
  }

  const startKey = cellKey(startRow, startCol);
  dist.set(startKey, 0);
  parent.set(startKey, null);
  steps.push({ type: 'queue', add: [[startRow, startCol]], remove: [] });

  while (unvisited.size > 0) {
    // Find minimum distance unvisited node
    let minDist = Infinity;
    let current: string | null = null;
    for (const k of unvisited) {
      const d = dist.get(k) ?? Infinity;
      if (d < minDist) { minDist = d; current = k; }
    }

    if (!current || minDist === Infinity) break;

    const [cr, cc] = current.split(',').map(Number) as [number, number];
    unvisited.delete(current);
    steps.push({ type: 'explore', row: cr, col: cc });

    if (cr === endRow && cc === endCol) {
      const path: [number, number][] = [];
      let cur: [number, number] | null = [cr, cc];
      while (cur !== null) {
        path.unshift(cur);
        cur = parent.get(cellKey(cur[0], cur[1]))!;
      }
      steps.push({ type: 'path', cells: path });
      return { steps, path };
    }

    const added: [number, number][] = [];
    for (const { row: nr, col: nc } of getAccessibleNeighbors(maze, cr, cc)) {
      const nKey = cellKey(nr, nc);
      if (!unvisited.has(nKey)) continue;
      const alt = (dist.get(current) ?? Infinity) + 1;
      if (alt < (dist.get(nKey) ?? Infinity)) {
        dist.set(nKey, alt);
        parent.set(nKey, [cr, cc]);
        added.push([nr, nc]);
      }
    }
    if (added.length > 0) {
      steps.push({ type: 'queue', add: added, remove: [] });
    }
  }

  return { steps, path: [] };
}
