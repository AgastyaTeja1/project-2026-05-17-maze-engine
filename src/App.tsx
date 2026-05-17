import { useCallback, useRef, useState } from 'react';
import { useMazeEngine } from './hooks/useMazeEngine';
import { THEMES } from './lib/themes';
import { Header } from './components/Header';
import { MazeCanvas } from './components/MazeCanvas';
import { ControlPanel } from './components/ControlPanel';
import { StatsPanel } from './components/StatsPanel';
import { AlgoInfoModal } from './components/AlgoInfoModal';

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [infoAlgoId, setInfoAlgoId] = useState<string | null>(null);

  const { phase, stats, config, updateConfig, generate, solve, reset, rerenderWithTheme } =
    useMazeEngine(canvasRef);

  const theme = THEMES[config.themeIndex];

  const handleResize = useCallback(() => {
    rerenderWithTheme();
  }, [rerenderWithTheme]);

  return (
    <div
      className="flex flex-col h-screen overflow-hidden"
      style={{ background: theme.background, fontFamily: 'JetBrains Mono, monospace' }}
    >
      <Header theme={theme} />

      <div className="flex flex-1 min-h-0">
        {/* Left Control Panel */}
        <div className="w-52 flex-shrink-0 flex flex-col overflow-hidden">
          <ControlPanel
            config={config}
            phase={phase}
            stats={stats}
            theme={theme}
            canvasRef={canvasRef}
            onUpdateConfig={updateConfig}
            onGenerate={generate}
            onSolve={solve}
            onReset={reset}
            onRerenderTheme={rerenderWithTheme}
            onShowInfo={setInfoAlgoId}
          />
        </div>

        {/* Center Canvas */}
        <div className="flex-1 min-w-0 p-4">
          <MazeCanvas
            canvasRef={canvasRef as React.RefObject<HTMLCanvasElement>}
            theme={theme}
            onResize={handleResize}
          />
        </div>

        {/* Right Stats Panel */}
        <div className="w-44 flex-shrink-0 flex flex-col overflow-hidden">
          <StatsPanel stats={stats} phase={phase} theme={theme} />
        </div>
      </div>

      <AlgoInfoModal
        algoId={infoAlgoId}
        theme={theme}
        onClose={() => setInfoAlgoId(null)}
      />
    </div>
  );
}
