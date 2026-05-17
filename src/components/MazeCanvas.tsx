import { useEffect, useRef } from 'react';
import type { Theme } from '../types';

interface MazeCanvasProps {
  canvasRef: React.RefObject<HTMLCanvasElement>;
  theme: Theme;
  onResize?: () => void;
}

export function MazeCanvas({ canvasRef, theme, onResize }: MazeCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const updateSize = () => {
      const { width, height } = container.getBoundingClientRect();
      const size = Math.floor(Math.min(width, height));
      canvas.width = size;
      canvas.height = size;
      onResize?.();
    };

    updateSize();

    const observer = new ResizeObserver(updateSize);
    observer.observe(container);
    return () => observer.disconnect();
  }, [canvasRef, onResize]);

  return (
    <div
      ref={containerRef}
      className="flex items-center justify-center w-full h-full min-h-0"
    >
      <canvas
        ref={canvasRef}
        style={{
          background: theme.background,
          borderRadius: '4px',
          boxShadow: `0 0 30px ${theme.wall}33, 0 0 60px ${theme.wall}11`,
          border: `1px solid ${theme.border}`,
        }}
      />
    </div>
  );
}
