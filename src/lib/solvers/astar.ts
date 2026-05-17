import type { Maze, SolveStep } from '../../types';
import { getAccessibleNeighbors, cellKey } from '../maze';

function heuristic(row: number, col: number, endRow: number, endCol: number): number {
  return Math.abs(row - endRow) + Math.abs(col - endCol);
}

export function astar(
  maze: Maze,
  startRow: number,
  startCol: number,
  endRow: number,
  endCol: number
): { steps: SolveStep[]; path: [number, number][] } {
  const steps: SolveStep[] = [];
  const gScore = new Map<string, number>();
  const fScore = new Map<string, number>();
  const parent = new Map<string, [number, number] | null>();
  const openSet = new Set<string>();
  const closedSet = new Set<string>();

  const startKey = cellKey(startRow, startCol);
  gScore.set(startKey, 0);
  fScore.set(startKey, heuristic(startRow, startCol, endRow, endCol));
  parent.set(startKey, null);
  openSet.add(startKey);
  steps.push({ type: 'queue', add: [[startRow, startCol]], remove: [] });

  while (openSet.size > 0) {
    // Find node with lowest fScore in open set
    let current: string | null = null;
    let lowestF = Infinity;
    for (const k of openSet) {
      const f = fScore.get(k) ?? Infinity;
      if (f < lowestF) { lowestF = f; current = k; }
    }

    if (!current) break;

    const [cr, cc] = current.split(',').map(Number) as [number, number];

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

    openSet.delete(current);
    closedSet.add(current);
    steps.push({ type: 'explore', row: cr, col: cc });

    const added: [number, number][] = [];
    for (const { row: nr, col: nc } of getAccessibleNeighbors(maze, cr, cc)) {
      const nKey = cellKey(nr, nc);
      if (closedSet.has(nKey)) continue;

      const tentativeG = (gScore.get(current) ?? Infinity) + 1;
      if (tentativeG < (gScore.get(nKey) ?? Infinity)) {
        parent.set(nKey, [cr, cc]);
        gScore.set(nKey, tentativeG);
        fScore.set(nKey, tentativeG + heuristic(nr, nc, endRow, endCol));
        if (!openSet.has(nKey)) {
          openSet.add(nKey);
          added.push([nr, nc]);
        }
      }
    }
    if (added.length > 0) {
      steps.push({ type: 'queue', add: added, remove: [] });
    }
  }

  return { steps, path: [] };
}
