import type { AlgorithmInfo } from '../types';

export const GENERATOR_INFO: AlgorithmInfo[] = [
  {
    id: 'recursive-backtracker',
    name: 'Recursive Backtracker',
    type: 'generator',
    description:
      'Uses depth-first search with backtracking. Carves long winding passages by randomly extending the current path, backtracking only when stuck. Creates mazes with long corridors and few dead ends.',
    complexity: 'O(n) time & space',
    characteristics: ['Long winding passages', 'High "river" factor', 'Few dead ends', 'DFS based'],
  },
  {
    id: 'prims',
    name: "Prim's Algorithm",
    type: 'generator',
    description:
      "Adapted from Prim's minimum spanning tree algorithm. Maintains a frontier of candidate cells and randomly picks from them, creating organic branching structures.",
    complexity: 'O(n log n) time',
    characteristics: ['Dense branching', 'Many short dead ends', 'Uniform texture', 'MST based'],
  },
  {
    id: 'kruskals',
    name: "Kruskal's Algorithm",
    type: 'generator',
    description:
      "Adapted from Kruskal's MST algorithm. Randomly removes walls as long as the two cells aren't already connected. Uses union-find for fast connectivity checks.",
    complexity: 'O(n α(n)) time',
    characteristics: [
      'Very uniform texture',
      'Many isolated regions early',
      'Union-Find based',
      'Unbiased',
    ],
  },
  {
    id: 'wilsons',
    name: "Wilson's Algorithm",
    type: 'generator',
    description:
      'Uses loop-erased random walks to generate mazes with a perfectly uniform distribution over all possible spanning trees. Slow to start but picks up speed.',
    complexity: 'O(n²) expected time',
    characteristics: [
      'Unbiased & uniform',
      'Loop-erased walks',
      'Slow startup',
      'Theoretically perfect',
    ],
  },
  {
    id: 'aldous-broder',
    name: 'Aldous-Broder',
    type: 'generator',
    description:
      'Pure random walk that removes walls when landing on unvisited cells. Like Wilson\'s, produces a uniform spanning tree, but is generally slower due to revisiting cells.',
    complexity: 'O(n²) expected time',
    characteristics: [
      'Uniform spanning tree',
      'Very slow convergence',
      'Simple random walk',
      'Many revisits',
    ],
  },
];

export const SOLVER_INFO: AlgorithmInfo[] = [
  {
    id: 'bfs',
    name: 'Breadth-First Search',
    type: 'solver',
    description:
      'Explores cells in order of distance from start, guaranteeing the shortest path. Radiates outward in waves.',
    complexity: 'O(n) time & space',
    characteristics: [
      'Guarantees shortest path',
      'Expands uniformly',
      'High memory usage',
      'Complete',
    ],
  },
  {
    id: 'dfs',
    name: 'Depth-First Search',
    type: 'solver',
    description:
      'Dives deep down one path before backtracking. Fast to find a path but does not guarantee the shortest one.',
    complexity: 'O(n) time & space',
    characteristics: [
      'Not shortest path',
      'Low memory (stack)',
      'Deep diving behavior',
      'Fast in practice',
    ],
  },
  {
    id: 'astar',
    name: 'A* Search',
    type: 'solver',
    description:
      'Uses Manhattan distance as a heuristic to guide search toward the goal. Guarantees shortest path and is much faster than BFS in practice.',
    complexity: 'O(n) time & space',
    characteristics: [
      'Guarantees shortest path',
      'Heuristic guided',
      'Efficient & fast',
      'Best for mazes',
    ],
  },
  {
    id: 'dijkstra',
    name: "Dijkstra's Algorithm",
    type: 'solver',
    description:
      "Explores cells in order of their total cost from start. Equivalent to BFS on unweighted grids but uses a priority queue. Useful for weighted graphs.",
    complexity: 'O(n log n) time',
    characteristics: [
      'Guarantees shortest path',
      'Priority queue based',
      'Works with weights',
      'Slower than A*',
    ],
  },
];
