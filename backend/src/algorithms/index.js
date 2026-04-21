/**
 * Algorithm Registry
 * Central registry for all algorithm implementations
 */

import BFS from './BFS.js';
import DFS from './DFS.js';
import Dijkstra from './Dijkstra.js';
import BellmanFord from './BellmanFord.js';
import FloydWarshall from './FloydWarshall.js';
import Prim from './Prim.js';
import Kruskal from './Kruskal.js';
import { CycleDetection, ConnectedComponents, BipartiteCheck, TopologicalSort } from './GraphAnalysis.js';

export const algorithms = {
  // Traversal
  bfs: BFS,
  dfs: DFS,

  // Shortest Path
  dijkstra: Dijkstra,
  bellmanFord: BellmanFord,
  floydWarshall: FloydWarshall,

  // Minimum Spanning Tree
  prim: Prim,
  kruskal: Kruskal,

  // Graph Analysis
  cycleDetection: CycleDetection,
  connectedComponents: ConnectedComponents,
  bipartiteCheck: BipartiteCheck,
  topologicalSort: TopologicalSort,
};

export const algorithmCategories = {
  traversal: ['bfs', 'dfs'],
  'shortest-path': ['dijkstra', 'bellmanFord', 'floydWarshall'],
  mst: ['prim', 'kruskal'],
  analysis: ['cycleDetection', 'connectedComponents', 'bipartiteCheck', 'topologicalSort'],
};

/**
 * Get algorithm class by name
 */
export function getAlgorithm(name) {
  const key = name.toLowerCase().replace(/[-_\s]/g, '');
  
  for (const [algKey, AlgClass] of Object.entries(algorithms)) {
    if (algKey.toLowerCase() === key || AlgClass.name.toLowerCase() === key) {
      return AlgClass;
    }
  }
  
  return null;
}

/**
 * Get all algorithm metadata
 */
export function getAllMetadata() {
  const metadata = {};
  for (const [key, AlgClass] of Object.entries(algorithms)) {
    metadata[key] = AlgClass.metadata;
  }
  return metadata;
}

/**
 * Get algorithms by category
 */
export function getAlgorithmsByCategory(category) {
  const algNames = algorithmCategories[category] || [];
  return algNames.map(name => ({
    name,
    ...algorithms[name].metadata,
  }));
}

export default {
  algorithms,
  algorithmCategories,
  getAlgorithm,
  getAllMetadata,
  getAlgorithmsByCategory,
};
