import { describe, it, expect } from 'vitest';
import { runGenerator } from '../src/lib/generators';
import { runSolver } from '../src/lib/solvers';
import { getAccessibleNeighbors, cellKey } from '../src/lib/maze';
import type { SolverType } from '../src/types';

const SOLVERS: SolverType[] = ['bfs', 'dfs', 'astar', 'dijkstra'];

function isValidPath(path: [number, number][], maze: ReturnType<typeof runGenerator>['maze']): boolean {
  if (path.length === 0) return false;
  for (let i = 0; i < path.length - 1; i++) {
    const [r1, c1] = path[i];
    const [r2, c2] = path[i + 1];
    const accessible = getAccessibleNeighbors(maze, r1, c1);
    const connected = accessible.some((n) => n.row === r2 && n.col === c2);
    if (!connected) return false;
  }
  return true;
}

describe('Maze solvers', () => {
  for (const solver of SOLVERS) {
    describe(solver, () => {
      it('finds a path from start to end', () => {
        const { maze } = runGenerator('recursive-backtracker', 10, 10);
        const { path } = runSolver(solver, maze, 0, 0, 9, 9);
        expect(path.length).toBeGreaterThan(0);
        expect(path[0]).toEqual([0, 0]);
        expect(path[path.length - 1]).toEqual([9, 9]);
      });

      it('produces a valid path (each step uses an open passage)', () => {
        const { maze } = runGenerator('recursive-backtracker', 10, 10);
        const { path } = runSolver(solver, maze, 0, 0, 9, 9);
        expect(isValidPath(path, maze)).toBe(true);
      });

      it('produces animation steps', () => {
        const { maze } = runGenerator('recursive-backtracker', 8, 8);
        const { steps } = runSolver(solver, maze, 0, 0, 7, 7);
        expect(steps.length).toBeGreaterThan(0);
      });

      it('steps contain a path event', () => {
        const { maze } = runGenerator('recursive-backtracker', 8, 8);
        const { steps } = runSolver(solver, maze, 0, 0, 7, 7);
        const pathEvent = steps.find((s) => s.type === 'path');
        expect(pathEvent).toBeDefined();
      });

      it('works on a tiny 2x2 maze', () => {
        const { maze } = runGenerator('recursive-backtracker', 2, 2);
        const { path } = runSolver(solver, maze, 0, 0, 1, 1);
        expect(path.length).toBeGreaterThan(0);
        expect(path[0]).toEqual([0, 0]);
        expect(path[path.length - 1]).toEqual([1, 1]);
      });

      it('works on a 1x1 maze (start equals end)', () => {
        const { maze } = runGenerator('recursive-backtracker', 1, 1);
        const { path } = runSolver(solver, maze, 0, 0, 0, 0);
        // Path should contain at least the single cell
        expect(path.length).toBeGreaterThan(0);
        expect(path[0]).toEqual([0, 0]);
      });
    });
  }

  describe('BFS shortest path guarantee', () => {
    it('finds shortest path on a linear maze', () => {
      const { maze } = runGenerator('recursive-backtracker', 5, 1);
      const { path: bfsPath } = runSolver('bfs', maze, 0, 0, 0, 4);
      const { path: dfsPath } = runSolver('dfs', maze, 0, 0, 0, 4);

      // BFS guarantees minimum path length; DFS path must be >= BFS path
      expect(bfsPath.length).toBeGreaterThan(0);
      expect(dfsPath.length).toBeGreaterThanOrEqual(bfsPath.length);
    });

    it('BFS and A* find same length path', () => {
      const { maze } = runGenerator('recursive-backtracker', 10, 10);
      const { path: bfsPath } = runSolver('bfs', maze, 0, 0, 9, 9);
      const { path: astarPath } = runSolver('astar', maze, 0, 0, 9, 9);
      // Both guarantee shortest path
      expect(bfsPath.length).toBe(astarPath.length);
    });
  });

  describe('Explored cell counting', () => {
    it('BFS explores more cells than A* in general', () => {
      // A* should be more efficient than BFS (visits fewer cells on average)
      // This is a statistical tendency, not a guarantee, so we run multiple times
      let astarWins = 0;
      for (let i = 0; i < 5; i++) {
        const { maze } = runGenerator('recursive-backtracker', 15, 15);
        const bfsSteps = runSolver('bfs', maze, 0, 0, 14, 14).steps.filter(
          (s) => s.type === 'explore'
        ).length;
        const astarSteps = runSolver('astar', maze, 0, 0, 14, 14).steps.filter(
          (s) => s.type === 'explore'
        ).length;
        if (astarSteps <= bfsSteps) astarWins++;
      }
      // A* should be at least as efficient in at least 3 of 5 runs
      expect(astarWins).toBeGreaterThanOrEqual(3);
    });
  });
});
