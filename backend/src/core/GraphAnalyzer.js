/**
 * Graph Analyzer
 * Analyzes graph properties for agent decision making
 */

export class GraphAnalyzer {
  constructor(graph) {
    this.graph = graph;
  }

  /**
   * Analyze all graph properties
   */
  analyze() {
    const startTime = performance.now();

    const analysis = {
      // Basic properties
      nodeCount: this.graph.nodeCount,
      edgeCount: this.graph.edgeCount,
      directed: this.graph.directed,
      weighted: this.graph.weighted,

      // Computed properties
      density: this.graph.getDensity(),
      densityClass: this.classifyDensity(this.graph.getDensity()),
      hasNegativeEdges: this.graph.hasNegativeEdges(),
      isConnected: this.checkConnected(),
      hasCycle: this.detectCycle(),
      isBipartite: this.checkBipartite(),
      isDAG: this.graph.directed && !this.detectCycle(),
      
      // Complexity hints
      complexity: this.estimateComplexity(),
      
      // Analysis metadata
      analyzedAt: new Date().toISOString(),
      analysisTimeMs: 0,
    };

    analysis.analysisTimeMs = performance.now() - startTime;
    return analysis;
  }

  /**
   * Classify density as sparse, moderate, or dense
   */
  classifyDensity(density) {
    if (density < 0.15) return 'sparse';
    if (density < 0.5) return 'moderate';
    return 'dense';
  }

  /**
   * Check if graph is connected (or weakly connected for directed)
   */
  checkConnected() {
    if (this.graph.nodeCount === 0) return true;

    const nodes = Array.from(this.graph.nodes.keys());
    const visited = new Set();
    const queue = [nodes[0]];
    visited.add(nodes[0]);

    // For directed graphs, treat as undirected for weak connectivity
    while (queue.length > 0) {
      const current = queue.shift();
      const neighbors = this.graph.getNeighbors(current);

      for (const { target } of neighbors) {
        if (!visited.has(target)) {
          visited.add(target);
          queue.push(target);
        }
      }

      // For directed graphs, also check reverse edges
      if (this.graph.directed) {
        for (const [nodeId, edges] of this.graph.adjacencyList) {
          for (const { target } of edges) {
            if (target === current && !visited.has(nodeId)) {
              visited.add(nodeId);
              queue.push(nodeId);
            }
          }
        }
      }
    }

    return visited.size === this.graph.nodeCount;
  }

  /**
   * Detect if graph has a cycle
   */
  detectCycle() {
    if (this.graph.directed) {
      return this.detectCycleDirected();
    }
    return this.detectCycleUndirected();
  }

  detectCycleDirected() {
    const WHITE = 0, GRAY = 1, BLACK = 2;
    const color = new Map();

    for (const nodeId of this.graph.nodes.keys()) {
      color.set(nodeId, WHITE);
    }

    const dfs = (node) => {
      color.set(node, GRAY);

      for (const { target } of this.graph.getNeighbors(node)) {
        if (color.get(target) === GRAY) return true;
        if (color.get(target) === WHITE && dfs(target)) return true;
      }

      color.set(node, BLACK);
      return false;
    };

    for (const nodeId of this.graph.nodes.keys()) {
      if (color.get(nodeId) === WHITE && dfs(nodeId)) {
        return true;
      }
    }

    return false;
  }

  detectCycleUndirected() {
    const visited = new Set();

    const dfs = (node, parent) => {
      visited.add(node);

      for (const { target } of this.graph.getNeighbors(node)) {
        if (!visited.has(target)) {
          if (dfs(target, node)) return true;
        } else if (target !== parent) {
          return true;
        }
      }

      return false;
    };

    for (const nodeId of this.graph.nodes.keys()) {
      if (!visited.has(nodeId) && dfs(nodeId, null)) {
        return true;
      }
    }

    return false;
  }

  /**
   * Check if graph is bipartite
   */
  checkBipartite() {
    if (this.graph.nodeCount === 0) return true;

    const color = new Map();
    const nodes = Array.from(this.graph.nodes.keys());

    for (const startNode of nodes) {
      if (color.has(startNode)) continue;

      const queue = [startNode];
      color.set(startNode, 0);

      while (queue.length > 0) {
        const current = queue.shift();
        const currentColor = color.get(current);

        for (const { target } of this.graph.getNeighbors(current)) {
          if (!color.has(target)) {
            color.set(target, 1 - currentColor);
            queue.push(target);
          } else if (color.get(target) === currentColor) {
            return false;
          }
        }
      }
    }

    return true;
  }

  /**
   * Estimate computational complexity based on graph size
   */
  estimateComplexity() {
    const n = this.graph.nodeCount;
    const m = this.graph.edgeCount;

    return {
      linear: n + m,
      quadratic: n * n,
      cubic: n * n * n,
      nLogN: n * Math.log2(n || 1),
      mLogN: m * Math.log2(n || 1),
      recommendation: this.getComplexityRecommendation(n, m),
    };
  }

  getComplexityRecommendation(n, m) {
    if (n > 1000) return 'large';
    if (n > 100) return 'medium';
    return 'small';
  }
}

export default GraphAnalyzer;
