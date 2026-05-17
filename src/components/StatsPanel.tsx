import { motion } from 'framer-motion';
import type { MazeStats, Phase, Theme } from '../types';

interface StatsPanelProps {
  stats: MazeStats;
  phase: Phase;
  theme: Theme;
}

function StatRow({
  label,
  value,
  theme,
  highlight,
}: {
  label: string;
  value: string | number;
  theme: Theme;
  highlight?: boolean;
}) {
  return (
    <div
      className="flex flex-col gap-0.5 px-3 py-2 rounded"
      style={{ background: theme.visitedGen, border: `1px solid ${theme.border}` }}
    >
      <span className="text-xs opacity-50 font-mono uppercase tracking-wider" style={{ color: theme.text }}>
        {label}
      </span>
      <motion.span
        key={String(value)}
        initial={{ opacity: 0, y: -4 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-lg font-mono font-bold leading-tight"
        style={{ color: highlight ? theme.path : theme.text }}
      >
        {value}
      </motion.span>
    </div>
  );
}

export function StatsPanel({ stats, phase, theme }: StatsPanelProps) {
  const efficiency =
    stats.totalCells > 0 && stats.cellsExplored > 0
      ? Math.round((stats.pathLength / stats.cellsExplored) * 100)
      : 0;

  return (
    <div
      className="flex flex-col gap-3 p-4 overflow-y-auto"
      style={{ background: theme.panelBg, borderLeft: `1px solid ${theme.border}` }}
    >
      <h3 className="text-xs font-mono uppercase tracking-wider font-bold opacity-70" style={{ color: theme.text }}>
        Statistics
      </h3>

      <section className="flex flex-col gap-2">
        <span className="text-xs font-mono uppercase opacity-40" style={{ color: theme.text }}>
          Generation
        </span>
        <StatRow
          label="Grid Size"
          value={stats.totalCells > 0 ? `${Math.sqrt(stats.totalCells)}×${Math.sqrt(stats.totalCells)}` : '—'}
          theme={theme}
        />
        <StatRow
          label="Total Cells"
          value={stats.totalCells > 0 ? stats.totalCells.toLocaleString() : '—'}
          theme={theme}
        />
        <StatRow
          label="Gen Steps"
          value={stats.genSteps > 0 ? stats.genSteps.toLocaleString() : '—'}
          theme={theme}
        />
        <StatRow
          label="Algo Time"
          value={stats.genTimeMs > 0 ? `${stats.genTimeMs}ms` : '—'}
          theme={theme}
        />
      </section>

      {(phase === 'solving' || phase === 'solved') && (
        <motion.section
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col gap-2"
        >
          <span className="text-xs font-mono uppercase opacity-40" style={{ color: theme.text }}>
            Solving
          </span>
          <StatRow
            label="Cells Explored"
            value={stats.cellsExplored > 0 ? stats.cellsExplored.toLocaleString() : '—'}
            theme={theme}
          />
          <StatRow
            label="Path Length"
            value={stats.pathLength > 0 ? stats.pathLength : '—'}
            theme={theme}
            highlight={phase === 'solved'}
          />
          <StatRow
            label="Solve Steps"
            value={stats.solveSteps > 0 ? stats.solveSteps.toLocaleString() : '—'}
            theme={theme}
          />
          <StatRow
            label="Algo Time"
            value={stats.solveTimeMs > 0 ? `${stats.solveTimeMs}ms` : '—'}
            theme={theme}
          />
        </motion.section>
      )}

      {phase === 'solved' && stats.pathLength > 0 && (
        <motion.section
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col gap-2"
        >
          <span className="text-xs font-mono uppercase opacity-40" style={{ color: theme.text }}>
            Analysis
          </span>
          <StatRow
            label="Path Efficiency"
            value={`${efficiency}%`}
            theme={theme}
            highlight
          />
          <StatRow
            label="Coverage"
            value={`${Math.round((stats.cellsExplored / stats.totalCells) * 100)}%`}
            theme={theme}
          />
        </motion.section>
      )}

      {/* Legend */}
      <div className="mt-auto">
        <div style={{ borderTop: `1px solid ${theme.border}` }} className="pt-3">
          <span className="text-xs font-mono uppercase opacity-40 block mb-2" style={{ color: theme.text }}>
            Legend
          </span>
          <div className="flex flex-col gap-1">
            {[
              { color: theme.visitedGen, label: 'Visited (gen)' },
              { color: theme.frontierGen, label: 'Frontier' },
              { color: theme.currentGen, label: 'Current' },
              { color: theme.exploredSolve, label: 'Explored' },
              { color: theme.queueSolve, label: 'In Queue' },
              { color: theme.path, label: 'Solution Path' },
              { color: theme.start, label: 'Start' },
              { color: theme.end, label: 'End' },
            ].map(({ color, label }) => (
              <div key={label} className="flex items-center gap-2">
                <div
                  className="w-3 h-3 rounded-sm flex-shrink-0"
                  style={{ background: color, border: `1px solid ${theme.border}` }}
                />
                <span className="text-xs font-mono opacity-60" style={{ color: theme.text }}>
                  {label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
