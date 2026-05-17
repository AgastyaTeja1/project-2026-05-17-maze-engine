import type { Theme } from '../types';

interface HeaderProps {
  theme: Theme;
}

export function Header({ theme }: HeaderProps) {
  return (
    <header
      className="flex items-center justify-between px-6 py-3 flex-shrink-0"
      style={{
        background: theme.panelBg,
        borderBottom: `1px solid ${theme.border}`,
        backdropFilter: 'blur(8px)',
      }}
    >
      <div className="flex items-center gap-3">
        <div
          className="w-8 h-8 rounded flex items-center justify-center text-lg font-bold"
          style={{ background: theme.wall + '33', border: `1px solid ${theme.wall}55` }}
        >
          ⬡
        </div>
        <div>
          <h1 className="text-base font-mono font-bold leading-none" style={{ color: theme.text }}>
            MAZE ENGINE
          </h1>
          <p className="text-xs font-mono opacity-50 leading-none mt-0.5" style={{ color: theme.text }}>
            5 generators · 4 solvers · real-time visualization
          </p>
        </div>
      </div>

      <div className="flex items-center gap-4">
        {[
          ['RBT', 'Recursive Backtracker'],
          ["PRIM'S", "Prim's Algorithm"],
          ['KRUS', "Kruskal's Algorithm"],
          ['WLS', "Wilson's Algorithm"],
          ['A-B', 'Aldous-Broder'],
        ].map(([abbr, full]) => (
          <span
            key={abbr}
            title={full}
            className="hidden lg:block text-xs font-mono opacity-30 cursor-default"
            style={{ color: theme.text }}
          >
            {abbr}
          </span>
        ))}
      </div>
    </header>
  );
}
