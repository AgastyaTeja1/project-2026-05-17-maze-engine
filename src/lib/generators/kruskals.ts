import type { Direction, GenStep, Maze } from '../../types';
import { createMaze, cellKey, removeWall, shuffle } from '../maze';

function makeUnionFind(size: number) {
  const parent = Array.from({ length: size }, (_, i) => i);
  const rank = new Array<number>(size).fill(0);

  const find = (x: number): number => {
    if (parent[x] !== x) parent[x] = find(parent[x]);
    return parent[x];
  };

  const union = (x: number, y: number): boolean => {
    const rx = find(x);
    const ry = find(y);
    if (rx === ry) return false;
    if (rank[rx] < rank[ry]) parent[rx] = ry;
    else if (rank[rx] > rank[ry]) parent[ry] = rx;
    else { parent[ry] = rx; rank[rx]++; }
    return true;
  };

  return { find, union };
}

interface Edge {
  row: number;
  col: number;
  dir: Direction;
  toRow: number;
  toCol: number;
}

export function kruskalsAlgorithm(width: number, height: number): { maze: Maze; steps: GenStep[] } {
  const maze = createMaze(width, height);
  const steps: GenStep[] = [];
  const { union } = makeUnionFind(width * height);

  const edges: Edge[] = [];
  for (let row = 0; row < height; row++) {
    for (let col = 0; col < width; col++) {
      if (col + 1 < width) edges.push({ row, col, dir: 'right', toRow: row, toCol: col + 1 });
      if (row + 1 < height) edges.push({ row, col, dir: 'bottom', toRow: row + 1, toCol: col });
    }
  }

  const shuffled = shuffle(edges);
  const visited = new Set<string>();

  for (const { row, col, dir, toRow, toCol } of shuffled) {
    const cellId = row * width + col;
    const neighId = toRow * width + toCol;

    if (union(cellId, neighId)) {
      removeWall(maze, row, col, toRow, toCol, dir);
      visited.add(cellKey(row, col));
      visited.add(cellKey(toRow, toCol));

      steps.push({ type: 'move', row, col });
      steps.push({ type: 'carve', fromRow: row, fromCol: col, toRow, toCol, dir });
      steps.push({ type: 'visit', row, col });
      steps.push({ type: 'visit', row: toRow, col: toCol });
    }
  }

  return { maze, steps };
}
