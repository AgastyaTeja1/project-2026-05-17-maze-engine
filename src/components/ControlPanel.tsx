import { motion } from 'framer-motion';
import { Play, Zap, RotateCcw, Download, Info } from 'lucide-react';
import type { GeneratorType, MazeStats, Phase, SolverType, SpeedOption, Theme } from '../types';
import type { MazeConfig } from '../hooks/useMazeEngine';
import { GENERATOR_INFO, SOLVER_INFO } from '../lib/algoInfo';
import { THEMES } from '../lib/themes';
import { exportCanvasToPNG } from '../lib/renderer';

const SPEED_OPTIONS: { label: string; value: SpeedOption }[] = [
  { label: 'Very Slow', value: 1 },
  { label: 'Slow', value: 5 },
  { label: 'Normal', value: 20 },
  { label: 'Fast', value: 60 },
  { label: 'Instant', value: 999999 },
];

const SIZE_OPTIONS = [10, 15, 20, 25, 30, 40, 50];

interface ControlPanelProps {
  config: MazeConfig;
  phase: Phase;
  stats: MazeStats;
  theme: Theme;
  canvasRef: React.RefObject<HTMLCanvasElement>;
  onUpdateConfig: (u: Partial<MazeConfig>) => void;
  onGenerate: () => void;
  onSolve: () => void;
  onReset: () => void;
  onRerenderTheme: () => void;
  onShowInfo: (id: string) => void;
}

function Select<T extends string>({
  label,
  value,
  options,
  onChange,
  theme,
}: {
  label: string;
  value: T;
  options: { label: string; value: T }[];
  onChange: (v: T) => void;
  theme: Theme;
}) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs font-mono uppercase tracking-wider opacity-60" style={{ color: theme.text }}>
        {label}
      </label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as T)}
        className="w-full px-3 py-2 rounded text-sm font-mono cursor-pointer outline-none focus:ring-2"
        style={{
          background: theme.visitedGen,
          color: theme.text,
          border: `1px solid ${theme.border}`,
        }}
      >
        {options.map((o) => (
          <option key={String(o.value)} value={String(o.value)}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}

function Btn({
  onClick,
  disabled,
  theme,
  variant = 'default',
  children,
}: {
  onClick: () => void;
  disabled?: boolean;
  theme: Theme;
  variant?: 'default' | 'primary' | 'success';
  children: React.ReactNode;
}) {
  const colors: Record<string, { bg: string; hover: string }> = {
    default: { bg: theme.visitedGen, hover: theme.frontierGen },
    primary: { bg: theme.wall + '33', hover: theme.wall + '55' },
    success: { bg: theme.path + '33', hover: theme.path + '55' },
  };

  return (
    <motion.button
      onClick={onClick}
      disabled={disabled}
      whileHover={{ scale: disabled ? 1 : 1.02 }}
      whileTap={{ scale: disabled ? 1 : 0.97 }}
      className="w-full px-3 py-2.5 rounded text-sm font-mono font-bold flex items-center justify-center gap-2 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
      style={{
        background: colors[variant].bg,
        color: theme.text,
        border: `1px solid ${theme.border}`,
      }}
    >
      {children}
    </motion.button>
  );
}

export function ControlPanel({
  config,
  phase,
  theme,
  canvasRef,
  onUpdateConfig,
  onGenerate,
  onSolve,
  onReset,
  onRerenderTheme,
  onShowInfo,
}: ControlPanelProps) {
  const isAnimating = phase === 'generating' || phase === 'solving';
  const canSolve = phase === 'generated' || phase === 'solved';

  return (
    <div
      className="flex flex-col gap-4 p-4 overflow-y-auto"
      style={{ background: theme.panelBg, borderRight: `1px solid ${theme.border}` }}
    >
      {/* Generator */}
      <section className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-mono uppercase tracking-wider font-bold" style={{ color: theme.text }}>
            Generator
          </span>
          <button
            onClick={() => onShowInfo(config.generatorType)}
            className="opacity-50 hover:opacity-100 transition-opacity"
          >
            <Info size={14} style={{ color: theme.text }} />
          </button>
        </div>
        <Select
          label=""
          value={config.generatorType}
          options={GENERATOR_INFO.map((g) => ({ label: g.name, value: g.id as GeneratorType }))}
          onChange={(v) => onUpdateConfig({ generatorType: v })}
          theme={theme}
        />
      </section>

      {/* Solver */}
      <section className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-mono uppercase tracking-wider font-bold" style={{ color: theme.text }}>
            Solver
          </span>
          <button
            onClick={() => onShowInfo(config.solverType)}
            className="opacity-50 hover:opacity-100 transition-opacity"
          >
            <Info size={14} style={{ color: theme.text }} />
          </button>
        </div>
        <Select
          label=""
          value={config.solverType}
          options={SOLVER_INFO.map((s) => ({ label: s.name, value: s.id as SolverType }))}
          onChange={(v) => onUpdateConfig({ solverType: v })}
          theme={theme}
        />
      </section>

      {/* Maze size */}
      <Select
        label="Maze Size"
        value={String(config.mazeSize) as unknown as string}
        options={SIZE_OPTIONS.map((s) => ({ label: `${s} × ${s}`, value: String(s) as unknown as string }))}
        onChange={(v) => onUpdateConfig({ mazeSize: Number(v) })}
        theme={theme}
      />

      {/* Speed */}
      <Select
        label="Animation Speed"
        value={String(config.animSpeed) as unknown as string}
        options={SPEED_OPTIONS.map((s) => ({
          label: s.label,
          value: String(s.value) as unknown as string,
        }))}
        onChange={(v) => onUpdateConfig({ animSpeed: Number(v) as SpeedOption })}
        theme={theme}
      />

      {/* Theme */}
      <div className="flex flex-col gap-2">
        <span className="text-xs font-mono uppercase tracking-wider opacity-60" style={{ color: theme.text }}>
          Theme
        </span>
        <div className="grid grid-cols-5 gap-1">
          {THEMES.map((t, i) => (
            <motion.button
              key={t.name}
              whileHover={{ scale: 1.15 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => {
                onUpdateConfig({ themeIndex: i });
                onRerenderTheme();
              }}
              title={t.name}
              className="w-full aspect-square rounded text-lg flex items-center justify-center"
              style={{
                background: t.background,
                border: `2px solid ${config.themeIndex === i ? t.wall : 'transparent'}`,
                boxShadow: config.themeIndex === i ? `0 0 8px ${t.wall}` : 'none',
              }}
            >
              {t.emoji}
            </motion.button>
          ))}
        </div>
      </div>

      {/* Divider */}
      <div style={{ borderTop: `1px solid ${theme.border}` }} />

      {/* Action buttons */}
      <div className="flex flex-col gap-2">
        <Btn
          onClick={onGenerate}
          disabled={isAnimating}
          theme={theme}
          variant="primary"
        >
          <Play size={14} />
          Generate
        </Btn>

        <Btn
          onClick={onSolve}
          disabled={!canSolve || isAnimating}
          theme={theme}
          variant="success"
        >
          <Zap size={14} />
          Solve
        </Btn>

        <Btn onClick={onReset} disabled={isAnimating} theme={theme}>
          <RotateCcw size={14} />
          Reset
        </Btn>

        <Btn
          onClick={() => canvasRef.current && exportCanvasToPNG(canvasRef.current)}
          disabled={phase === 'idle'}
          theme={theme}
        >
          <Download size={14} />
          Export PNG
        </Btn>
      </div>

      {/* Phase indicator */}
      <div
        className="text-center text-xs font-mono py-1 rounded"
        style={{ color: theme.text, background: theme.visitedGen, border: `1px solid ${theme.border}` }}
      >
        {phase === 'idle' && '● Select options and generate'}
        {phase === 'generating' && '⟳ Generating maze...'}
        {phase === 'generated' && '✓ Ready to solve'}
        {phase === 'solving' && '⟳ Solving...'}
        {phase === 'solved' && '✓ Solved!'}
      </div>
    </div>
  );
}
