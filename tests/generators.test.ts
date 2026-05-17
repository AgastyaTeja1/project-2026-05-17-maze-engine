import { describe, it, expect } from 'vitest';
import { runGenerator } from '../src/lib/generators';
import { isConnected } from '../src/lib/maze';
import type { GeneratorType } from '../src/types';

const GENERATORS: GeneratorType[] = [
  'recursive-backtracker',
  'prims',
  'kruskals',
  'wilsons',
  'aldous-broder',
];

describe('Maze generators', () => {
  for (const gen of GENERATORS) {
    describe(gen, () => {
      it('produces a fully connected maze', () => {
        const { maze } = runGenerator(gen, 10, 10);
        expect(isConnected(maze)).toBe(true);
      });

      it('produces correct dimensions', () => {
        const { maze } = runGenerator(gen, 8, 6);
        expect(maze.width).toBe(8);
        expect(maze.height).toBe(6);
        expect(maze.cells.length).toBe(6);
        expect(maze.cells[0].length).toBe(8);
      });

      it('produces animation steps', () => {
        const { steps } = runGenerator(gen, 5, 5);
        expect(steps.length).toBeGreaterThan(0);
      });

      it('steps contain at least one carve event', () => {
        const { steps } = runGenerator(gen, 5, 5);
        const carveSteps = steps.filter((s) => s.type === 'carve');
        // A 5x5 maze needs at least 24 carve operations (n*m - 1 = 24 edges in spanning tree)
        expect(carveSteps.length).toBeGreaterThanOrEqual(24);
      });

      it('works on a 1x1 maze', () => {
        const { maze, steps } = runGenerator(gen, 1, 1);
        expect(maze.width).toBe(1);
        expect(maze.height).toBe(1);
        expect(isConnected(maze)).toBe(true);
        // 1x1 maze needs no carves
        expect(steps).toBeDefined();
      });

      it('works on a 1xN maze', () => {
        const { maze } = runGenerator(gen, 5, 1);
        expect(isConnected(maze)).toBe(true);
      });

      it('works on an Nx1 maze', () => {
        const { maze } = runGenerator(gen, 1, 5);
        expect(isConnected(maze)).toBe(true);
      });
    });
  }

  it('produces different mazes on repeated runs (statistical test)', () => {
    const results = Array.from({ length: 5 }, () =>
      runGenerator('recursive-backtracker', 5, 5)
    );
    // At least 2 of the 5 mazes should differ (virtually guaranteed with randomness)
    const serialized = results.map(({ maze }) =>
      maze.cells
        .flat()
        .map((c) => `${+c.walls.top}${+c.walls.right}${+c.walls.bottom}${+c.walls.left}`)
        .join('')
    );
    const unique = new Set(serialized);
    expect(unique.size).toBeGreaterThan(1);
  });
});
