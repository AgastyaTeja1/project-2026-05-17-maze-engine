import type { Cell, Direction, Maze, NeighborInfo } from '../types';

export const OPPOSITE: Record<Direction, Direction> = {
  top: 'bottom',
  right: 'left',
  bottom: 'top',
  left: 'right',
};

export const DIR_OFFSETS: Record<Direction, [number, number]> = {
  top: [-1, 0],
  right: [0, 1],
  bottom: [1, 0],
  left: [0, -1],
};

export const ALL_DIRS: Direction[] = ['top', 'right', 'bottom', 'left'];

export function createCell(row: number, col: number): Cell {
  return {
    row,
    col,
    walls: { top: true, right: true, bottom: true, left: true },
  };
}

export function createMaze(width: number, height: number): Maze {
  const cells = Array.from({ length: height }, (_, row) =>
    Array.from({ length: width }, (_, col) => createCell(row, col))
  );
  return { cells, width, height };
}

export function getNeighbors(maze: Maze, row: number, col: number): NeighborInfo[] {
  const result: NeighborInfo[] = [];
  for (const dir of ALL_DIRS) {
    const [dr, dc] = DIR_OFFSETS[dir];
    const nr = row + dr;
    const nc = col + dc;
    if (nr >= 0 && nr < maze.height && nc >= 0 && nc < maze.width) {
      result.push({ row: nr, col: nc, dir });
    }
  }
  return result;
}

export function getAccessibleNeighbors(maze: Maze, row: number, col: number): NeighborInfo[] {
  return getNeighbors(maze, row, col).filter(({ dir }) => !maze.cells[row][col].walls[dir]);
}

export function removeWall(
  maze: Maze,
  fromRow: number,
  fromCol: number,
  toRow: number,
  toCol: number,
  dir: Direction
): void {
  maze.cells[fromRow][fromCol].walls[dir] = false;
  maze.cells[toRow][toCol].walls[OPPOSITE[dir]] = false;
}

export function cellKey(row: number, col: number): string {
  return `${row},${col}`;
}

export function randomInt(max: number): number {
  return Math.floor(Math.random() * max);
}

export function shuffle<T>(arr: T[]): T[] {
  const result = [...arr];
  for (let i = result.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function isConnected(maze: Maze): boolean {
  const visited = new Set<string>();
  const queue: [number, number][] = [[0, 0]];
  visited.add(cellKey(0, 0));

  while (queue.length > 0) {
    const [row, col] = queue.shift()!;
    for (const { row: nr, col: nc, dir } of getNeighbors(maze, row, col)) {
      if (!maze.cells[row][col].walls[dir] && !visited.has(cellKey(nr, nc))) {
        visited.add(cellKey(nr, nc));
        queue.push([nr, nc]);
      }
    }
  }

  return visited.size === maze.width * maze.height;
}
