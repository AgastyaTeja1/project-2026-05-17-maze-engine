import type { Maze, SolveStep, SolverType } from '../../types';
import { bfs } from './bfs';
import { dfs } from './dfs';
import { astar } from './astar';
import { dijkstra } from './dijkstra';

export function runSolver(
  type: SolverType,
  maze: Maze,
  startRow: number,
  startCol: number,
  endRow: number,
  endCol: number
): { steps: SolveStep[]; path: [number, number][] } {
  switch (type) {
    case 'bfs':
      return bfs(maze, startRow, startCol, endRow, endCol);
    case 'dfs':
      return dfs(maze, startRow, startCol, endRow, endCol);
    case 'astar':
      return astar(maze, startRow, startCol, endRow, endCol);
    case 'dijkstra':
      return dijkstra(maze, startRow, startCol, endRow, endCol);
  }
}

export { bfs, dfs, astar, dijkstra };
