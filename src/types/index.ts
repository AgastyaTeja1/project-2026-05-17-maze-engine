export type Direction = 'top' | 'right' | 'bottom' | 'left';

export interface CellWalls {
  top: boolean;
  right: boolean;
  bottom: boolean;
  left: boolean;
}

export interface Cell {
  row: number;
  col: number;
  walls: CellWalls;
}

export interface Maze {
  cells: Cell[][];
  width: number;
  height: number;
}

// Generation animation steps
export type GenStep =
  | { type: 'carve'; fromRow: number; fromCol: number; toRow: number; toCol: number; dir: Direction }
  | { type: 'move'; row: number; col: number }
  | { type: 'visit'; row: number; col: number }
  | { type: 'frontier'; add: [number, number][]; remove: [number, number][] };

// Solving animation steps
export type SolveStep =
  | { type: 'explore'; row: number; col: number }
  | { type: 'queue'; add: [number, number][]; remove: [number, number][] }
  | { type: 'path'; cells: [number, number][] };

export type GeneratorType =
  | 'recursive-backtracker'
  | 'prims'
  | 'kruskals'
  | 'wilsons'
  | 'aldous-broder';

export type SolverType = 'bfs' | 'dfs' | 'astar' | 'dijkstra';

export type Phase = 'idle' | 'generating' | 'generated' | 'solving' | 'solved';

export type SpeedOption = 1 | 5 | 20 | 60 | 999999;

export interface Theme {
  name: string;
  emoji: string;
  background: string;
  wall: string;
  passage: string;
  visitedGen: string;
  frontierGen: string;
  currentGen: string;
  exploredSolve: string;
  queueSolve: string;
  currentSolve: string;
  path: string;
  start: string;
  end: string;
  text: string;
  panelBg: string;
  border: string;
}

export interface MazeStats {
  genSteps: number;
  solveSteps: number;
  pathLength: number;
  cellsExplored: number;
  genTimeMs: number;
  solveTimeMs: number;
  totalCells: number;
}

export interface AlgorithmInfo {
  id: string;
  name: string;
  type: 'generator' | 'solver';
  description: string;
  complexity: string;
  characteristics: string[];
}

export interface NeighborInfo {
  row: number;
  col: number;
  dir: Direction;
}

export interface DisplayState {
  visited: Set<string>;
  frontier: Set<string>;
  currentGen: [number, number] | null;
  explored: Set<string>;
  inQueue: Set<string>;
  currentSolve: [number, number] | null;
  solutionPath: [number, number][];
}
