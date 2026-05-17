import { useCallback, useRef, useState } from 'react';
import type {
  DisplayState,
  GeneratorType,
  GenStep,
  Maze,
  MazeStats,
  Phase,
  SolverType,
  SolveStep,
  SpeedOption,
  Theme,
} from '../types';
import { createMaze as buildFreshMaze, cellKey, OPPOSITE } from '../lib/maze';
import { runGenerator } from '../lib/generators';
import { runSolver } from '../lib/solvers';
import { renderMaze } from '../lib/renderer';
import { THEMES } from '../lib/themes';

export interface MazeConfig {
  generatorType: GeneratorType;
  solverType: SolverType;
  mazeSize: number;
  animSpeed: SpeedOption;
  themeIndex: number;
}

const DEFAULT_CONFIG: MazeConfig = {
  generatorType: 'recursive-backtracker',
  solverType: 'bfs',
  mazeSize: 20,
  animSpeed: 20,
  themeIndex: 0,
};

const DEFAULT_STATS: MazeStats = {
  genSteps: 0,
  solveSteps: 0,
  pathLength: 0,
  cellsExplored: 0,
  genTimeMs: 0,
  solveTimeMs: 0,
  totalCells: 0,
};

function applyGenStep(
  step: GenStep,
  maze: Maze,
  visited: Set<string>,
  frontier: Set<string>
): [number, number] | null {
  switch (step.type) {
    case 'carve':
      maze.cells[step.fromRow][step.fromCol].walls[step.dir] = false;
      maze.cells[step.toRow][step.toCol].walls[OPPOSITE[step.dir]] = false;
      return null;
    case 'move':
      return [step.row, step.col];
    case 'visit':
      visited.add(cellKey(step.row, step.col));
      return null;
    case 'frontier':
      step.add.forEach(([r, c]) => frontier.add(cellKey(r, c)));
      step.remove.forEach(([r, c]) => frontier.delete(cellKey(r, c)));
      return null;
  }
}

function applySolveStep(
  step: SolveStep,
  explored: Set<string>,
  inQueue: Set<string>,
  pathRef: { current: [number, number][] }
): { current: [number, number] } | { solved: true } | null {
  switch (step.type) {
    case 'explore':
      explored.add(cellKey(step.row, step.col));
      inQueue.delete(cellKey(step.row, step.col));
      return { current: [step.row, step.col] };
    case 'queue':
      step.add.forEach(([r, c]) => inQueue.add(cellKey(r, c)));
      step.remove.forEach(([r, c]) => inQueue.delete(cellKey(r, c)));
      return null;
    case 'path':
      pathRef.current = step.cells;
      return { solved: true };
  }
}

export function useMazeEngine(canvasRef: React.RefObject<HTMLCanvasElement>) {
  const [phase, setPhase] = useState<Phase>('idle');
  const [stats, setStats] = useState<MazeStats>(DEFAULT_STATS);
  const [config, setConfigState] = useState<MazeConfig>(DEFAULT_CONFIG);

  // Keep a ref for animation loop access without stale closures
  const configRef = useRef<MazeConfig>(DEFAULT_CONFIG);

  const updateConfig = useCallback((updates: Partial<MazeConfig>) => {
    const next = { ...configRef.current, ...updates };
    configRef.current = next;
    setConfigState(next);
  }, []);

  // Maze + animation refs (never trigger re-renders)
  const mazeRef = useRef<Maze | null>(null);
  const genStepsRef = useRef<GenStep[]>([]);
  const solveStepsRef = useRef<SolveStep[]>([]);
  const frameIdxRef = useRef(0);
  const rafRef = useRef<number | null>(null);

  // Visual state refs
  const visitedRef = useRef(new Set<string>());
  const frontierRef = useRef(new Set<string>());
  const currentGenRef = useRef<[number, number] | null>(null);
  const exploredRef = useRef(new Set<string>());
  const inQueueRef = useRef(new Set<string>());
  const currentSolveRef = useRef<[number, number] | null>(null);
  const solutionPathRef = useRef<[number, number][]>([]);

  const getTheme = (): Theme => THEMES[configRef.current.themeIndex];

  const buildDisplay = (): DisplayState => ({
    visited: visitedRef.current,
    frontier: frontierRef.current,
    currentGen: currentGenRef.current,
    explored: exploredRef.current,
    inQueue: inQueueRef.current,
    currentSolve: currentSolveRef.current,
    solutionPath: solutionPathRef.current,
  });

  const render = useCallback(() => {
    const canvas = canvasRef.current;
    const maze = mazeRef.current;
    if (!canvas || !maze) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    renderMaze(ctx, canvas.width, canvas.height, maze, buildDisplay(), getTheme());
  }, [canvasRef]); // eslint-disable-line react-hooks/exhaustive-deps

  const cancelAnimation = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const generate = useCallback(() => {
    cancelAnimation();
    const { generatorType, mazeSize, animSpeed } = configRef.current;

    const t0 = performance.now();
    const { maze: finalMaze, steps } = runGenerator(generatorType, mazeSize, mazeSize);
    const genTimeMs = Math.round(performance.now() - t0);

    // Create a fresh animation maze — all walls present; steps will remove them
    const animMaze = buildFreshMaze(mazeSize, mazeSize);
    mazeRef.current = animMaze;
    genStepsRef.current = steps;
    frameIdxRef.current = 0;

    visitedRef.current = new Set();
    frontierRef.current = new Set();
    currentGenRef.current = null;
    exploredRef.current = new Set();
    inQueueRef.current = new Set();
    currentSolveRef.current = null;
    solutionPathRef.current = [];

    setPhase('generating');
    setStats({
      genSteps: steps.length,
      solveSteps: 0,
      pathLength: 0,
      cellsExplored: 0,
      genTimeMs,
      solveTimeMs: 0,
      totalCells: mazeSize * mazeSize,
    });

    if (animSpeed >= 999999) {
      // Instant mode: apply all steps at once
      for (const step of steps) {
        const newCurrent = applyGenStep(step, animMaze, visitedRef.current, frontierRef.current);
        if (newCurrent !== null) currentGenRef.current = newCurrent;
      }
      // Ensure final maze matches
      mazeRef.current = finalMaze;
      currentGenRef.current = null;
      setPhase('generated');
      render();
      return;
    }

    const animate = () => {
      const stepsArr = genStepsRef.current;
      const speed = configRef.current.animSpeed;

      for (let i = 0; i < speed && frameIdxRef.current < stepsArr.length; i++) {
        const step = stepsArr[frameIdxRef.current++];
        const newCurrent = applyGenStep(
          step,
          mazeRef.current!,
          visitedRef.current,
          frontierRef.current
        );
        if (newCurrent !== null) currentGenRef.current = newCurrent;
      }

      render();

      if (frameIdxRef.current >= stepsArr.length) {
        // Replace with final maze (wall state should match, but use final to be safe)
        mazeRef.current = finalMaze;
        currentGenRef.current = null;
        setPhase('generated');
        render();
        return;
      }

      rafRef.current = requestAnimationFrame(animate);
    };

    rafRef.current = requestAnimationFrame(animate);
  }, [cancelAnimation, render]);

  const solve = useCallback(() => {
    if (!mazeRef.current) return;
    cancelAnimation();

    const { solverType, mazeSize, animSpeed } = configRef.current;
    const endRow = mazeSize - 1;
    const endCol = mazeSize - 1;

    const t0 = performance.now();
    const { steps, path } = runSolver(solverType, mazeRef.current, 0, 0, endRow, endCol);
    const solveTimeMs = Math.round(performance.now() - t0);

    solveStepsRef.current = steps;
    frameIdxRef.current = 0;
    exploredRef.current = new Set();
    inQueueRef.current = new Set();
    currentSolveRef.current = null;
    solutionPathRef.current = [];

    setPhase('solving');
    setStats((prev) => ({
      ...prev,
      solveSteps: steps.length,
      solveTimeMs,
      pathLength: path.length,
      cellsExplored: 0,
    }));

    if (animSpeed >= 999999) {
      exploredRef.current = new Set(
        steps
          .filter((s): s is Extract<typeof s, { type: 'explore' }> => s.type === 'explore')
          .map((s) => cellKey(s.row, s.col))
      );
      solutionPathRef.current = path;
      currentSolveRef.current = null;
      setPhase('solved');
      setStats((prev) => ({ ...prev, pathLength: path.length, cellsExplored: exploredRef.current.size }));
      render();
      return;
    }

    const pathWrapper = { current: solutionPathRef.current };

    const animate = () => {
      const stepsArr = solveStepsRef.current;
      const speed = configRef.current.animSpeed;
      let done = false;

      for (let i = 0; i < speed && frameIdxRef.current < stepsArr.length && !done; i++) {
        const step = stepsArr[frameIdxRef.current++];
        const result = applySolveStep(step, exploredRef.current, inQueueRef.current, pathWrapper);
        if (result && 'current' in result) {
          currentSolveRef.current = result.current;
        }
        if (result && 'solved' in result) {
          solutionPathRef.current = pathWrapper.current;
          done = true;
        }
      }

      render();

      if (done || frameIdxRef.current >= stepsArr.length) {
        currentSolveRef.current = null;
        setPhase('solved');
        setStats((prev) => ({
          ...prev,
          pathLength: solutionPathRef.current.length,
          cellsExplored: exploredRef.current.size,
        }));
        render();
        return;
      }

      rafRef.current = requestAnimationFrame(animate);
    };

    rafRef.current = requestAnimationFrame(animate);
  }, [cancelAnimation, render]);

  const reset = useCallback(() => {
    cancelAnimation();
    mazeRef.current = null;
    visitedRef.current = new Set();
    frontierRef.current = new Set();
    currentGenRef.current = null;
    exploredRef.current = new Set();
    inQueueRef.current = new Set();
    currentSolveRef.current = null;
    solutionPathRef.current = [];
    setPhase('idle');
    setStats(DEFAULT_STATS);

    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = getTheme().background;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
    }
  }, [cancelAnimation, canvasRef]); // eslint-disable-line react-hooks/exhaustive-deps

  // Re-render when theme changes (called from control panel)
  const rerenderWithTheme = useCallback(() => {
    render();
  }, [render]);

  return {
    phase,
    stats,
    config,
    updateConfig,
    generate,
    solve,
    reset,
    rerenderWithTheme,
  };
}
