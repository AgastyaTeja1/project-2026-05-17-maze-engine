import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import type { AlgorithmInfo, Theme } from '../types';
import { GENERATOR_INFO, SOLVER_INFO } from '../lib/algoInfo';

interface AlgoInfoModalProps {
  algoId: string | null;
  theme: Theme;
  onClose: () => void;
}

export function AlgoInfoModal({ algoId, theme, onClose }: AlgoInfoModalProps) {
  const info: AlgorithmInfo | undefined = algoId
    ? ([...GENERATOR_INFO, ...SOLVER_INFO].find((a) => a.id === algoId))
    : undefined;

  return (
    <AnimatePresence>
      {info && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)' }}
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.9, y: 20 }}
            onClick={(e) => e.stopPropagation()}
            className="max-w-md w-full rounded-lg p-6 relative"
            style={{
              background: theme.panelBg,
              border: `1px solid ${theme.wall}55`,
              boxShadow: `0 0 40px ${theme.wall}22`,
              backdropFilter: 'blur(16px)',
            }}
          >
            <button
              onClick={onClose}
              className="absolute top-4 right-4 opacity-50 hover:opacity-100 transition-opacity"
            >
              <X size={18} style={{ color: theme.text }} />
            </button>

            <div className="mb-1">
              <span
                className="text-xs font-mono uppercase tracking-wider opacity-50"
                style={{ color: theme.text }}
              >
                {info.type === 'generator' ? 'Generator' : 'Solver'} Algorithm
              </span>
            </div>

            <h2 className="text-xl font-mono font-bold mb-1" style={{ color: theme.wall }}>
              {info.name}
            </h2>

            <div
              className="text-xs font-mono px-2 py-1 rounded inline-block mb-4"
              style={{ background: theme.visitedGen, color: theme.text, border: `1px solid ${theme.border}` }}
            >
              {info.complexity}
            </div>

            <p className="text-sm font-mono leading-relaxed mb-4 opacity-80" style={{ color: theme.text }}>
              {info.description}
            </p>

            <div className="flex flex-col gap-1">
              <span className="text-xs font-mono uppercase opacity-50" style={{ color: theme.text }}>
                Characteristics
              </span>
              <div className="flex flex-wrap gap-2 mt-1">
                {info.characteristics.map((c) => (
                  <span
                    key={c}
                    className="text-xs font-mono px-2 py-1 rounded"
                    style={{
                      background: theme.frontierGen,
                      color: theme.text,
                      border: `1px solid ${theme.border}`,
                    }}
                  >
                    {c}
                  </span>
                ))}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
