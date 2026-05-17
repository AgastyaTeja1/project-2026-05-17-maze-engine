/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
      },
      keyframes: {
        glow: {
          from: { boxShadow: '0 0 5px currentColor' },
          to: { boxShadow: '0 0 20px currentColor, 0 0 40px currentColor' },
        },
      },
      colors: {
        neon: {
          cyan: '#00ffff',
          green: '#00ff66',
          purple: '#9900ff',
          pink: '#ff0066',
          yellow: '#ffff00',
        },
      },
    },
  },
  plugins: [],
};
