/**
 * Agent Orchestrator
 * Rule-based decision system for algorithm selection
 * NO ML - Pure deterministic logic
 */

import { algorithms, algorithmCategories, getAlgorithmsByCategory } from '../algorithms/index.js';

export class AgentOrchestrator {
  constructor() {
    this.decisionLog = [];
  }

  /**
   * Main decision method
   * Analyzes graph properties and user goal to select the best algorithm
   */
  decide(graphAnalysis, userGoal, options = {}) {
    this.decisionLog = [];
    const startTime = performance.now();

    this.log('ANALYSIS', 'Starting agent decision process');
    this.log('INPUT', `User goal: ${userGoal}`);
    this.log('INPUT', `Graph: ${graphAnalysis.nodeCount} nodes, ${graphAnalysis.edgeCount} edges`);
    this.log('INPUT', `Properties: ${graphAnalysis.directed ? 'directed' : 'undirected'}, ${graphAnalysis.weighted ? 'weighted' : 'unweighted'}`);

    let decision;

    switch (userGoal) {
      case 'traversal':
        decision = this.decideTraversal(graphAnalysis, options);
        break;
      case 'shortest-path':
        decision = this.decideShortestPath(graphAnalysis, options);
        break;
      case 'mst':
        decision = this.decideMST(graphAnalysis, options);
        break;
      case 'analysis':
        decision = this.decideAnalysis(graphAnalysis, options);
        break;
      case 'auto':
        decision = this.decideAuto(graphAnalysis, options);
        break;
      default:
        decision = this.handleUnknownGoal(userGoal, graphAnalysis);
    }

    decision.decisionTimeMs = performance.now() - startTime;
    decision.decisionLog = [...this.decisionLog];

    return decision;
  }

  /**
   * Log decision reasoning
   */
  log(type, message, data = null) {
    this.decisionLog.push({
      timestamp: new Date().toISOString(),
      type,
      message,
      data,
    });
  }

  /**
   * Decide traversal algorithm
   */
  decideTraversal(analysis, options) {
    this.log('RULE', 'Evaluating traversal algorithms: BFS vs DFS');

    const { levelOrder, findShortestPath, exploreDeep } = options;

    // Rule 1: If shortest path in unweighted graph, use BFS
    if (findShortestPath && !analysis.weighted) {
      this.log('DECISION', 'BFS selected: Shortest path needed in unweighted graph');
      return this.createDecision('bfs', 'BFS guarantees shortest path in unweighted graphs', analysis);
    }

    // Rule 2: If level-order traversal needed, use BFS
    if (levelOrder) {
      this.log('DECISION', 'BFS selected: Level-order traversal requested');
      return this.createDecision('bfs', 'BFS naturally produces level-order traversal', analysis);
    }

    // Rule 3: If deep exploration or cycle detection preferred, use DFS
    if (exploreDeep || analysis.hasCycle) {
      this.log('DECISION', 'DFS selected: Deep exploration or cycle detection');
      return this.createDecision('dfs', 'DFS is more memory-efficient for deep graphs and useful for cycle detection', analysis);
    }

    // Rule 4: For sparse graphs, DFS is often more memory efficient
    if (analysis.densityClass === 'sparse') {
      this.log('DECISION', 'DFS selected: Sparse graph - better memory efficiency');
      return this.createDecision('dfs', 'DFS uses less memory on sparse graphs due to smaller stack vs queue', analysis);
    }

    // Default: BFS for general traversal
    this.log('DECISION', 'BFS selected: Default for general traversal');
    return this.createDecision('bfs', 'BFS provides systematic level-by-level exploration', analysis);
  }

  /**
   * Decide shortest path algorithm
   */
  decideShortestPath(analysis, options) {
    this.log('RULE', 'Evaluating shortest path algorithms');

    const { allPairs, singleSource } = options;
    const { weighted, hasNegativeEdges, densityClass, nodeCount, edgeCount } = analysis;

    // Rule 1: If all-pairs shortest path needed, use Floyd-Warshall
    if (allPairs) {
      this.log('DECISION', 'Floyd-Warshall selected: All-pairs shortest paths requested');
      return this.createDecision('floydWarshall', 'Floyd-Warshall computes all pairs in O(V³)', analysis, {
        warning: nodeCount > 500 ? 'Large graph - O(V³) may be slow' : null,
      });
    }

    // Rule 2: If graph is unweighted, use BFS
    if (!weighted) {
      this.log('DECISION', 'BFS selected: Unweighted graph - BFS is optimal');
      return this.createDecision('bfs', 'For unweighted graphs, BFS finds shortest path in O(V+E)', analysis);
    }

    // Rule 3: If negative edges exist, must use Bellman-Ford
    if (hasNegativeEdges) {
      this.log('RULE', 'Negative edges detected - Dijkstra cannot be used');
      this.log('DECISION', 'Bellman-Ford selected: Handles negative edge weights');
      return this.createDecision('bellmanFord', 'Bellman-Ford can handle negative edges and detect negative cycles', analysis, {
        warning: 'Slower than Dijkstra: O(VE) vs O((V+E)logV)',
      });
    }

    // Rule 4: For dense graphs with many queries, consider Floyd-Warshall
    if (densityClass === 'dense' && nodeCount < 200) {
      this.log('RULE', 'Dense graph with small node count - Floyd-Warshall might be efficient');
      // Still prefer Dijkstra for single-source
      if (!singleSource) {
        this.log('DECISION', 'Floyd-Warshall selected: Dense graph, precompute all pairs');
        return this.createDecision('floydWarshall', 'Dense graph - precomputing all pairs may be beneficial', analysis);
      }
    }

    // Rule 5: Default to Dijkstra for weighted graphs without negative edges
    this.log('DECISION', 'Dijkstra selected: Weighted graph without negative edges');
    const complexity = `O((V+E)logV) = O((${nodeCount}+${edgeCount})log${nodeCount})`;
    return this.createDecision('dijkstra', `Dijkstra is optimal for non-negative weighted graphs. Complexity: ${complexity}`, analysis);
  }

  /**
   * Decide MST algorithm
   */
  decideMST(analysis, options) {
    this.log('RULE', 'Evaluating MST algorithms: Prim vs Kruskal');

    const { densityClass, edgeCount, nodeCount, directed, isConnected } = analysis;

    // Rule 0: MST requires undirected graph
    if (directed) {
      this.log('ERROR', 'MST algorithms require undirected graph');
      return this.createDecision(null, 'MST algorithms require an undirected graph', analysis, {
        error: 'Graph is directed - MST not applicable',
        suggestion: 'Consider using shortest path algorithms instead',
      });
    }

    // Rule 1: Check connectivity
    if (!isConnected) {
      this.log('WARNING', 'Graph is not connected - will find minimum spanning forest');
    }

    // Rule 2: For sparse graphs, Kruskal is typically better
    if (densityClass === 'sparse') {
      this.log('DECISION', 'Kruskal selected: Sparse graph - edge sorting is efficient');
      return this.createDecision('kruskal', `Kruskal is efficient for sparse graphs. Sorting ${edgeCount} edges: O(E log E)`, analysis);
    }

    // Rule 3: For dense graphs, Prim with adjacency matrix is better
    if (densityClass === 'dense') {
      this.log('DECISION', 'Prim selected: Dense graph - adjacency-based approach is efficient');
      return this.createDecision('prim', 'Prim performs better on dense graphs with O((V+E)logV) using binary heap', analysis);
    }

    // Rule 4: For moderate density, choose based on E vs V
    const edgeToNodeRatio = edgeCount / nodeCount;
    if (edgeToNodeRatio < 4) {
      this.log('DECISION', 'Kruskal selected: Lower edge-to-node ratio');
      return this.createDecision('kruskal', `Edge-to-node ratio (${edgeToNodeRatio.toFixed(2)}) favors Kruskal`, analysis);
    }

    // Default: Prim for moderate to dense
    this.log('DECISION', 'Prim selected: Default for moderate density');
    return this.createDecision('prim', 'Prim is efficient for moderate to dense graphs', analysis);
  }

  /**
   * Decide analysis algorithm
   */
  decideAnalysis(analysis, options) {
    this.log('RULE', 'Evaluating graph analysis algorithms');

    const { analysisType } = options;

    switch (analysisType) {
      case 'cycle':
        this.log('DECISION', 'Cycle Detection selected');
        return this.createDecision('cycleDetection', 'Detect cycles using DFS-based coloring', analysis);

      case 'components':
        this.log('DECISION', 'Connected Components selected');
        return this.createDecision('connectedComponents', 'Find all connected components using BFS', analysis);

      case 'bipartite':
        this.log('DECISION', 'Bipartite Check selected');
        return this.createDecision('bipartiteCheck', 'Check 2-colorability using BFS', analysis);

      case 'topological':
        if (!analysis.directed) {
          return this.createDecision(null, 'Topological sort requires directed graph', analysis, {
            error: 'Graph must be directed for topological sort',
          });
        }
        if (analysis.hasCycle) {
          return this.createDecision('topologicalSort', 'Topological sort - will detect cycle', analysis, {
            warning: 'Graph has cycle - topological sort will fail but detect it',
          });
        }
        this.log('DECISION', 'Topological Sort selected');
        return this.createDecision('topologicalSort', 'Linear ordering for DAG', analysis);

      default:
        // Auto-detect useful analysis
        this.log('RULE', 'Auto-detecting useful analysis');
        if (analysis.directed) {
          return this.createDecision('cycleDetection', 'Checking for cycles in directed graph', analysis);
        }
        return this.createDecision('connectedComponents', 'Finding connected components', analysis);
    }
  }

  /**
   * Auto-decide based on graph properties
   */
  decideAuto(analysis, options) {
    this.log('RULE', 'Auto-detecting best algorithm category based on graph properties');

    const { weighted, directed, hasCycle, isConnected, densityClass } = analysis;

    // If graph has interesting structural properties, analyze them
    if (!isConnected) {
      this.log('INSIGHT', 'Graph is disconnected - components analysis recommended');
      return this.decideAnalysis(analysis, { analysisType: 'components' });
    }

    // For DAGs, topological sort is often useful
    if (directed && !hasCycle) {
      this.log('INSIGHT', 'Graph is a DAG - topological sort applicable');
      return this.decideAnalysis(analysis, { analysisType: 'topological' });
    }

    // For weighted undirected connected graphs, MST is interesting
    if (weighted && !directed && isConnected) {
      this.log('INSIGHT', 'Connected weighted undirected graph - MST is applicable');
      return this.decideMST(analysis, options);
    }

    // Default: traversal
    this.log('INSIGHT', 'Defaulting to traversal analysis');
    return this.decideTraversal(analysis, options);
  }

  /**
   * Handle unknown goal
   */
  handleUnknownGoal(goal, analysis) {
    this.log('WARNING', `Unknown goal: ${goal}`);
    return this.createDecision(null, 'Unknown goal specified', analysis, {
      error: `Goal "${goal}" is not recognized`,
      validGoals: ['traversal', 'shortest-path', 'mst', 'analysis', 'auto'],
    });
  }

  /**
   * Create decision object
   */
  createDecision(algorithm, reasoning, analysis, extra = {}) {
    const decision = {
      algorithm,
      reasoning,
      graphSummary: {
        nodes: analysis.nodeCount,
        edges: analysis.edgeCount,
        directed: analysis.directed,
        weighted: analysis.weighted,
        density: analysis.densityClass,
        hasNegativeEdges: analysis.hasNegativeEdges,
        isConnected: analysis.isConnected,
        hasCycle: analysis.hasCycle,
      },
      confidence: algorithm ? 'high' : 'none',
      ...extra,
    };

    if (algorithm && algorithms[algorithm]) {
      decision.metadata = algorithms[algorithm].metadata;
      decision.metricsToCollect = this.getMetricsForAlgorithm(algorithm);
    }

    return decision;
  }

  /**
   * Get relevant metrics for an algorithm
   */
  getMetricsForAlgorithm(algorithm) {
    const baseMetrics = ['executionTimeMs', 'iterations', 'comparisons'];

    const algorithmMetrics = {
      bfs: [...baseMetrics, 'queueOperations'],
      dfs: [...baseMetrics, 'queueOperations'],
      dijkstra: [...baseMetrics, 'heapOperations', 'edgeRelaxations'],
      bellmanFord: [...baseMetrics, 'edgeRelaxations'],
      floydWarshall: [...baseMetrics, 'edgeRelaxations'],
      prim: [...baseMetrics, 'heapOperations', 'edgeRelaxations'],
      kruskal: [...baseMetrics, 'edgeRelaxations'],
      cycleDetection: baseMetrics,
      connectedComponents: baseMetrics,
      bipartiteCheck: baseMetrics,
      topologicalSort: baseMetrics,
    };

    return algorithmMetrics[algorithm] || baseMetrics;
  }

  /**
   * Compare multiple algorithms
   */
  suggestComparison(analysis, goal) {
    const comparisons = {
      traversal: {
        algorithms: ['bfs', 'dfs'],
        reason: 'Compare level-order vs depth-first exploration patterns',
      },
      'shortest-path': {
        algorithms: analysis.hasNegativeEdges 
          ? ['bellmanFord'] 
          : ['dijkstra', 'bellmanFord'],
        reason: analysis.hasNegativeEdges
          ? 'Only Bellman-Ford handles negative edges'
          : 'Compare Dijkstra (faster) vs Bellman-Ford (handles negative edges)',
      },
      mst: {
        algorithms: ['prim', 'kruskal'],
        reason: `Compare for ${analysis.densityClass} graph (${analysis.edgeCount} edges)`,
      },
    };

    return comparisons[goal] || null;
  }
}

export default AgentOrchestrator;
