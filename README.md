# ⬡ Maze Engine

![TypeScript](https://img.shields.io/badge/TypeScript-5.3-3178C6?style=flat-square&logo=typescript)
![React](https://img.shields.io/badge/React-18.2-61DAFB?style=flat-square&logo=react)
![Vite](https://img.shields.io/badge/Vite-5.1-646CFF?style=flat-square&logo=vite)
![Tests](https://img.shields.io/badge/Tests-84%20passing-22C55E?style=flat-square)
![License](https://img.shields.io/badge/License-MIT-yellow?style=flat-square)

> Watch mazes generate and solve in real-time — 5 generation algorithms, 4 pathfinding algorithms, interactive neon visualizations, and live algorithm comparison.

---

## The Problem

Maze generation and pathfinding are foundational computer science topics taught in almost every algorithms course — but they're almost always experienced as dry pseudocode on a whiteboard. There's no good way to _see_ how Prim's algorithm creates a branching, organic structure while Wilson's algorithm traces loop-erased random walks, or how BFS expands in perfect concentric rings while A* darts toward the goal like it knows where it's going.

Maze Engine solves this by turning these algorithms into living, breathing animations. Every cell highlight, every frontier expansion, every backtrack is rendered in real-time on a canvas, giving you an intuitive visual understanding that no amount of pseudocode can provide.

---

## Features

- **5 Maze Generation Algorithms** — Recursive Backtracker, Prim's, Kruskal's, Wilson's, and Aldous-Broder, each with its own characteristic structure and texture
- **4 Pathfinding Algorithms** — BFS (optimal), DFS (fast, non-optimal), A* (optimal + heuristic-guided), Dijkstra's (optimal, priority-queue based)
- **Step-by-step Animation** — Watch each algorithm's decision process frame-by-frame; see which cells are visited, which are in the frontier, and which are being carved
- **5 Animation Speeds** — Very Slow (1 step/frame) to Instant (no animation), great for learning vs. quick demos
- **5 Color Themes** — Neon, Ocean, Forest, Sunset, Ghost — each with a cohesive color language for generation vs. solving states
- **Algorithm Info Panels** — Click the info button next to any algorithm to see its description, complexity, and key characteristics
- **Live Statistics** — Track generation steps, solve steps, path length, cells explored, algo computation time, and path efficiency
- **6 Grid Sizes** — From 10×10 (100 cells) to 50×50 (2,500 cells)
- **Export PNG** — Save any maze state as a high-resolution PNG
- **Solution Path Line** — The solution is drawn as a smooth polyline through cell centers, overlaid on the explored region

---

## Tech Stack

| Technology | Purpose | Why Chosen |
|---|---|---|
| React 18 | UI components and state | Hooks + concurrent features; simple re-render model for controls |
| TypeScript 5.3 | Full strict typing | Catches algorithm bugs at compile time; self-documenting types |
| Vite 5 | Build tooling & HMR | Fastest dev experience; ESM-native; trivial TS support |
| Canvas API | Maze rendering | Direct pixel control; no DOM overhead; 60fps redraw |
| Framer Motion | UI animations | Declarative, physics-based animations for modals and buttons |
| Tailwind CSS | UI styling | Utility-first; works well alongside inline canvas styles |
| Vitest | Testing | Vite-native; identical config; fast parallel test execution |

---

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                       BROWSER                               │
│  ┌──────────┐   ┌────────────────────┐   ┌──────────────┐  │
│  │ Control  │   │   MazeCanvas       │   │  StatsPanel  │  │
│  │  Panel   │   │  (Canvas API)      │   │  (live data) │  │
│  │  240px   │   │  requestAnimFrame  │   │   176px      │  │
│  └────┬─────┘   └────────────────────┘   └──────────────┘  │
│       │                  ↑                                   │
│       └──────────────────┤                                  │
│                    useMazeEngine                            │
│              (refs-based state machine)                     │
│                          │                                  │
│           ┌──────────────┴─────────────────┐               │
│           │                                │               │
│    runGenerator(type)            runSolver(type)           │
│    ┌──────────────────┐    ┌──────────────────────────┐    │
│    │ recursiveBacktr  │    │ bfs / dfs / astar        │    │
│    │ prims            │    │ dijkstra                 │    │
│    │ kruskals         │    │                          │    │
│    │ wilsons          │    │ returns SolveStep[]      │    │
│    │ aldousBroder     │    │ + optimal path           │    │
│    │                  │    └──────────────────────────┘    │
│    │ returns Maze     │                                    │
│    │ + GenStep[]      │                                    │
│    └──────────────────┘                                    │
│                                                             │
│    renderer.ts — renderMaze(ctx, maze, displayState, theme) │
└─────────────────────────────────────────────────────────────┘
```

### Key Design Principle: Refs-Based Animation

All animation state lives in React refs (not state) to prevent re-renders from interrupting the canvas render loop. Only `phase`, `config`, and `stats` (UI-visible data) use React state.

```
React State:    phase | config | stats        → triggers UI re-renders
Refs:           maze | genSteps | frameIdx    → modified by RAF loop
                visited | frontier | explored → canvas color lookup
```

---

## Project Structure

```
maze-engine/
├── src/
│   ├── types/
│   │   └── index.ts              # All TypeScript interfaces and union types
│   ├── lib/
│   │   ├── maze.ts               # Cell/maze creation, wall ops, connectivity check
│   │   ├── themes.ts             # 5 color themes with full palette definitions
│   │   ├── renderer.ts           # Canvas rendering: cells, walls, path line, markers
│   │   ├── algoInfo.ts           # Algorithm descriptions, complexity, characteristics
│   │   ├── generators/
│   │   │   ├── index.ts          # runGenerator() dispatcher
│   │   │   ├── recursiveBacktracker.ts  # DFS + backtracking
│   │   │   ├── prims.ts          # Prim's MST adaptation
│   │   │   ├── kruskals.ts       # Kruskal's + union-find
│   │   │   ├── wilsons.ts        # Loop-erased random walk
│   │   │   └── aldousBroder.ts   # Pure random walk
│   │   └── solvers/
│   │       ├── index.ts          # runSolver() dispatcher
│   │       ├── bfs.ts            # Breadth-first search
│   │       ├── dfs.ts            # Depth-first search
│   │       ├── astar.ts          # A* with Manhattan distance heuristic
│   │       └── dijkstra.ts       # Dijkstra's with priority selection
│   ├── hooks/
│   │   └── useMazeEngine.ts      # Main state machine: generate, solve, reset, animate
│   ├── components/
│   │   ├── Header.tsx            # Top bar with title and algorithm abbreviations
│   │   ├── MazeCanvas.tsx        # Canvas wrapper with ResizeObserver
│   │   ├── ControlPanel.tsx      # Left sidebar: all user controls
│   │   ├── StatsPanel.tsx        # Right sidebar: live stats and legend
│   │   └── AlgoInfoModal.tsx     # Glassmorphism modal with algorithm details
│   ├── App.tsx                   # Three-column layout, canvas ref, modal state
│   ├── main.tsx                  # React root mount
│   └── index.css                 # Tailwind directives + font + scrollbar + canvas
├── tests/
│   ├── setup.ts                  # Vitest + jest-dom setup
│   ├── maze.test.ts              # 21 tests: cell creation, neighbors, walls, connectivity
│   ├── generators.test.ts        # 36 tests: connectivity, dimensions, randomness
│   └── solvers.test.ts           # 27 tests: valid paths, BFS optimality, A* efficiency
├── index.html                    # Vite entry point
├── Dockerfile                    # Multi-stage: Node builder → nginx runner
├── docker-compose.yml            # Production: port 3000
├── docker-compose.dev.yml        # Dev with hot reload: port 5173
├── nginx.conf                    # Gzip + SPA routing + cache headers
├── vite.config.ts                # Vite + React + Vitest config
├── tailwind.config.js            # Dark mode, custom font, animation keyframes
├── tsconfig.json                 # Strict mode, DOM lib, bundler module resolution
├── .eslintrc.js                  # TypeScript + React + hooks rules
└── .prettierrc                   # Single quotes, 100 char width
```

---

## Quick Start (Docker)

```bash
git clone https://github.com/AgastyaTeja1/project-2026-05-17-maze-engine.git
cd project-2026-05-17-maze-engine
docker-compose up -d
```

Open **http://localhost:3000**

---

## Local Dev Setup

### Prerequisites

- Node.js 18+ (recommend 20)
- npm 9+

### Install & Run

```bash
# Install dependencies
npm install

# Start dev server with hot reload
npm run dev
# → http://localhost:5173

# TypeScript type-check only (no emit)
npm run typecheck

# Run all 84 tests
npm test

# Watch mode for TDD
npm run test:watch

# Lint source files
npm run lint

# Production build
npm run build

# Preview production build locally
npm run preview
```

---

## Environment Variables

No environment variables are required. All configuration is handled in the UI.

| Variable | Required | Default | Description |
|---|---|---|---|
| `VITE_PORT` | No | `5173` | Override dev server port |

---

## Algorithm Reference

### Generation Algorithms

| Algorithm | Time | Characteristic | Best For |
|---|---|---|---|
| Recursive Backtracker | O(n) | Long winding corridors, few dead ends | Learning DFS, dramatic generation animation |
| Prim's | O(n log n) | Dense branching, many short dead ends | Organic, tree-like structures |
| Kruskal's | O(n α(n)) | Very uniform texture, uniform distribution | Statistical uniformity |
| Wilson's | O(n²) avg | Uniform spanning tree, loop-erased walks | Perfect theoretical randomness |
| Aldous-Broder | O(n²) avg | Uniform spanning tree, many revisits | Simplest uniform spanning tree |

### Solving Algorithms

| Algorithm | Optimal? | Strategy | Best For |
|---|---|---|---|
| BFS | ✅ Yes | Queue, expand by distance | Shortest path guaranteed |
| DFS | ❌ No | Stack, deep diving | Fast path finding, low memory |
| A* | ✅ Yes | Priority queue + Manhattan heuristic | Best overall; fewest cells explored |
| Dijkstra's | ✅ Yes | Priority queue, no heuristic | Weighted graphs (all weights=1 here) |

---

## Design System

### Color Themes

Each theme uses a dedicated color palette across 13 semantic roles:

| Role | Purpose |
|---|---|
| `background` | Canvas and panel background |
| `wall` | Maze wall lines and UI accents |
| `passage` | Unvisited cells during generation |
| `visitedGen` | Cells incorporated into the maze during generation |
| `frontierGen` | Frontier cells (Prim's algorithm) |
| `currentGen` | Currently active generation cell |
| `exploredSolve` | Cells visited by the solver |
| `queueSolve` | Cells currently in the solver's queue/stack |
| `currentSolve` | Cell being processed by solver |
| `path` | Final solution path |
| `start` | Start marker (top-left) |
| `end` | End marker (bottom-right) |
| `text` | All UI text and labels |

### UI Trends Implemented

1. **Glassmorphism** — Algorithm info modal uses `backdrop-filter: blur` with translucent dark panels and border glow
2. **Motion UI** — Framer Motion powers: button press/hover scale transforms, modal enter/exit transitions, stat value update animations with y-offset
3. **Micro-interactions** — Every button has `whileHover: scale(1.02)` and `whileTap: scale(0.97)`; theme swatches have aggressive scale on hover
4. **Neon/Glow aesthetic** — Canvas shadows glow in the current theme wall color; start/end markers use `shadowBlur` for neon halos
5. **Dark mode** — Every theme is dark-native; the entire UI lives in a dark design language

---

## Rendering Architecture

The canvas renderer (`src/lib/renderer.ts`) draws in four ordered passes:

1. **Background fill** — Single `fillRect` for the entire canvas
2. **Cell backgrounds** — Per-cell `fillRect` based on state priority: path > currentSolve > inQueue > explored > currentGen > frontier > visited > default
3. **Wall lines** — Single batched `beginPath()`/`stroke()` for all wall segments; wall thickness scales with cell size (12% of cell width)
4. **Solution path line** — Smooth polyline through cell centers at 35% of cell width, 75% opacity
5. **Start/end markers** — Glowing circles with `shadowBlur: 10` in theme accent colors

---

## Performance

- **Canvas rendering**: Single-pass batched wall drawing; zero DOM manipulation after initial mount
- **Animation**: RAF-based loop processes N steps per frame (configurable 1–∞); refs prevent React re-renders during animation
- **Algorithm precomputation**: Generators and solvers run synchronously before animation starts, storing event arrays (O(n) space)
- **Step arrays**: Events are minimal diffs (carve, visit, move) rather than full maze snapshots — memory is O(steps) not O(steps × cells)
- **Instant mode**: All steps applied in a single synchronous loop, no RAF overhead

### Maze Size Performance

| Grid | Cells | Gen Steps (DFS) | At 20/frame | Perceived time |
|---|---|---|---|---|
| 10×10 | 100 | ~200 | ~10 frames | ~167ms |
| 20×20 | 400 | ~800 | ~40 frames | ~667ms |
| 30×30 | 900 | ~1800 | ~90 frames | ~1.5s |
| 50×50 | 2500 | ~5000 | ~250 frames | ~4.2s |

Use "Fast" speed (60/frame) or "Instant" for larger grids.

---

## Security

- Pure client-side app: no server, no API, no user data collection
- No external API calls (fonts loaded from Google Fonts CDN; no user data transmitted)
- No `eval` or dynamic code execution
- CSP-compatible: no inline scripts

---

## Known Limitations

- **Wilson's & Aldous-Broder** are theoretically unbiased but very slow on large grids (O(n²) expected). Use "Instant" mode for 30×30+
- **Dijkstra's** has the same result as BFS on unweighted grids (all edge costs = 1); it's included for educational comparison
- **Canvas rendering** is pixelated on HiDPI/Retina displays (uses `image-rendering: pixelated`). For crisp rendering, multiply canvas dimensions by `devicePixelRatio` — not yet implemented
- **No interactive manual solving** — the user cannot navigate the maze with keyboard/touch; only automated solvers are implemented
- **No maze persistence** — maze state is lost on page refresh (no localStorage save)

---

## Contributing

1. Fork the repo
2. Create a feature branch: `git checkout -b feat/my-algorithm`
3. Follow the existing patterns:
   - New generator: implement in `src/lib/generators/`, add to `index.ts` dispatcher, add to `GENERATORS` array in tests
   - New solver: implement in `src/lib/solvers/`, add to `index.ts` dispatcher, add to `SOLVERS` array in tests
4. Ensure `npm test` passes (all 84+ tests green) and `npm run lint` shows 0 errors
5. Open a PR with description of algorithm characteristics

### Coding Standards

- TypeScript strict mode — no `any`, no implicit types
- No comments on obvious code — only WHY comments for non-obvious invariants
- All generators must return `{ maze: Maze; steps: GenStep[] }` where `isConnected(maze)` is true
- All solvers must return `{ steps: SolveStep[]; path: [number, number][] }` where path starts at (startRow, startCol) and ends at (endRow, endCol)

---

## Deployment

### Railway

```bash
railway login
railway new
railway up
```

Railway auto-detects the Dockerfile and deploys. Set the exposed port to `80`.

### Fly.io

```bash
fly launch --dockerfile Dockerfile
fly deploy
```

### DigitalOcean App Platform

1. Connect GitHub repo
2. Select "Dockerfile" as build method
3. Set port to `80`
4. Deploy

### VPS (any Linux)

```bash
# On your server
git clone <repo>
cd maze-engine
docker-compose up -d
# App is live on port 3000
```

---

## License

MIT © 2026 Daily Project Builder
