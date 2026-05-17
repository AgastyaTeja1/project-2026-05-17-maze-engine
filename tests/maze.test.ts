import { describe, it, expect } from 'vitest';
import {
  createMaze,
  createCell,
  cellKey,
  getNeighbors,
  getAccessibleNeighbors,
  removeWall,
  isConnected,
  shuffle,
  randomInt,
} from '../src/lib/maze';

describe('createCell', () => {
  it('creates a cell with all walls present', () => {
    const cell = createCell(3, 5);
    expect(cell.row).toBe(3);
    expect(cell.col).toBe(5);
    expect(cell.walls.top).toBe(true);
    expect(cell.walls.right).toBe(true);
    expect(cell.walls.bottom).toBe(true);
    expect(cell.walls.left).toBe(true);
  });
});

describe('createMaze', () => {
  it('creates maze with correct dimensions', () => {
    const maze = createMaze(7, 5);
    expect(maze.width).toBe(7);
    expect(maze.height).toBe(5);
    expect(maze.cells.length).toBe(5);
    expect(maze.cells[0].length).toBe(7);
  });

  it('all cells start with all walls', () => {
    const maze = createMaze(4, 4);
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const { walls } = maze.cells[r][c];
        expect(walls.top && walls.right && walls.bottom && walls.left).toBe(true);
      }
    }
  });

  it('cells have correct row and col', () => {
    const maze = createMaze(3, 3);
    expect(maze.cells[2][1].row).toBe(2);
    expect(maze.cells[2][1].col).toBe(1);
  });
});

describe('cellKey', () => {
  it('generates unique keys for all cells in a grid', () => {
    const keys = new Set<string>();
    for (let r = 0; r < 10; r++) {
      for (let c = 0; c < 10; c++) {
        keys.add(cellKey(r, c));
      }
    }
    expect(keys.size).toBe(100);
  });

  it('formats key as row,col', () => {
    expect(cellKey(3, 7)).toBe('3,7');
    expect(cellKey(0, 0)).toBe('0,0');
  });
});

describe('getNeighbors', () => {
  it('returns 2 neighbors for a corner cell', () => {
    const maze = createMaze(5, 5);
    const neighbors = getNeighbors(maze, 0, 0);
    expect(neighbors.length).toBe(2);
    const dirs = neighbors.map((n) => n.dir);
    expect(dirs).toContain('right');
    expect(dirs).toContain('bottom');
  });

  it('returns 3 neighbors for an edge cell', () => {
    const maze = createMaze(5, 5);
    const neighbors = getNeighbors(maze, 0, 2);
    expect(neighbors.length).toBe(3);
  });

  it('returns 4 neighbors for a center cell', () => {
    const maze = createMaze(5, 5);
    const neighbors = getNeighbors(maze, 2, 2);
    expect(neighbors.length).toBe(4);
  });

  it('returns neighbors with correct coordinates', () => {
    const maze = createMaze(5, 5);
    const neighbors = getNeighbors(maze, 2, 2);
    const coords = neighbors.map((n) => [n.row, n.col]);
    expect(coords).toContainEqual([1, 2]); // top
    expect(coords).toContainEqual([2, 3]); // right
    expect(coords).toContainEqual([3, 2]); // bottom
    expect(coords).toContainEqual([2, 1]); // left
  });
});

describe('removeWall', () => {
  it('removes walls on both sides of the passage', () => {
    const maze = createMaze(5, 5);
    removeWall(maze, 2, 2, 2, 3, 'right');
    expect(maze.cells[2][2].walls.right).toBe(false);
    expect(maze.cells[2][3].walls.left).toBe(false);
  });

  it('does not affect other walls', () => {
    const maze = createMaze(5, 5);
    removeWall(maze, 1, 1, 2, 1, 'bottom');
    expect(maze.cells[1][1].walls.top).toBe(true);
    expect(maze.cells[1][1].walls.right).toBe(true);
    expect(maze.cells[1][1].walls.left).toBe(true);
    expect(maze.cells[2][1].walls.top).toBe(false);
  });
});

describe('getAccessibleNeighbors', () => {
  it('returns no accessible neighbors on fresh maze', () => {
    const maze = createMaze(5, 5);
    const accessible = getAccessibleNeighbors(maze, 2, 2);
    expect(accessible.length).toBe(0);
  });

  it('returns accessible neighbor after wall removal', () => {
    const maze = createMaze(5, 5);
    removeWall(maze, 2, 2, 2, 3, 'right');
    const accessible = getAccessibleNeighbors(maze, 2, 2);
    expect(accessible.length).toBe(1);
    expect(accessible[0].row).toBe(2);
    expect(accessible[0].col).toBe(3);
  });
});

describe('isConnected', () => {
  it('fresh maze (all walls) is not connected', () => {
    const maze = createMaze(5, 5);
    expect(isConnected(maze)).toBe(false);
  });

  it('1x1 maze is connected', () => {
    const maze = createMaze(1, 1);
    expect(isConnected(maze)).toBe(true);
  });

  it('fully carved 2x2 maze is connected', () => {
    const maze = createMaze(2, 2);
    removeWall(maze, 0, 0, 0, 1, 'right');
    removeWall(maze, 0, 1, 1, 1, 'bottom');
    removeWall(maze, 1, 0, 1, 1, 'right');
    expect(isConnected(maze)).toBe(true);
  });
});

describe('shuffle', () => {
  it('returns array with same length', () => {
    const arr = [1, 2, 3, 4, 5];
    expect(shuffle(arr).length).toBe(5);
  });

  it('contains same elements', () => {
    const arr = [1, 2, 3, 4, 5];
    const shuffled = shuffle(arr);
    expect(shuffled.sort()).toEqual([1, 2, 3, 4, 5]);
  });

  it('does not mutate original array', () => {
    const arr = [1, 2, 3];
    shuffle(arr);
    expect(arr).toEqual([1, 2, 3]);
  });
});

describe('randomInt', () => {
  it('returns integer in [0, max)', () => {
    for (let i = 0; i < 100; i++) {
      const val = randomInt(10);
      expect(val).toBeGreaterThanOrEqual(0);
      expect(val).toBeLessThan(10);
      expect(Number.isInteger(val)).toBe(true);
    }
  });
});
