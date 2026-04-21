/**
 * Floyd-Warshall Algorithm
 * All-pairs shortest paths
 * Time Complexity: O(V³)
 * Space Complexity: O(V²)
 */

import Algorithm from './Algorithm.js';

export class FloydWarshall extends Algorithm {
  constructor(graph, options = {}) {
    super(graph, options);
  }

  execute() {
    this.startExecution();

    const nodes = Array.from(this.graph.nodes.keys());
    const n = nodes.length;
    const nodeIndex = new Map(nodes.map((node, i) => [node, i]));
    const indexNode = new Map(nodes.map((node, i) => [i, node]));

    // Initialize distance matrix
    const dist = Array(n).fill(null).map(() => Array(n).fill(Infinity));
    const next = Array(n).fill(null).map(() => Array(n).fill(null));

    // Set diagonal to 0
    for (let i = 0; i < n; i++) {
      dist[i][i] = 0;
    }

    // Set initial distances from edges
    for (const edge of this.graph.getEdges()) {
      const i = nodeIndex.get(edge.source);
      const j = nodeIndex.get(edge.target);
      dist[i][j] = edge.weight;
      next[i][j] = j;

      if (!this.graph.directed) {
        dist[j][i] = edge.weight;
        next[j][i] = i;
      }
    }

    this.recordStep('init', {
      description: 'Initialize distance matrix with direct edges',
      distanceMatrix: this.matrixToObject(dist, nodes),
      nodeStates: this.getAllUnvisited(nodes),
    });

    // Floyd-Warshall main loop
    for (let k = 0; k < n; k++) {
      const kNode = indexNode.get(k);
      this.metrics.iterations++;

      this.recordStep('intermediate-start', {
        description: `Using node ${kNode} as intermediate vertex`,
        intermediateNode: kNode,
        iteration: k + 1,
        distanceMatrix: this.matrixToObject(dist, nodes),
        nodeStates: this.getNodeStatesWithIntermediate(nodes, kNode),
      });

      for (let i = 0; i < n; i++) {
        for (let j = 0; j < n; j++) {
          this.metrics.comparisons++;

          const throughK = dist[i][k] + dist[k][j];

          if (dist[i][k] !== Infinity && dist[k][j] !== Infinity && throughK < dist[i][j]) {
            this.metrics.edgeRelaxations++;
            const oldDist = dist[i][j];
            dist[i][j] = throughK;
            next[i][j] = next[i][k];

            this.recordStep('update', {
              description: `Path ${indexNode.get(i)} → ${indexNode.get(j)} improved via ${kNode}: ${oldDist === Infinity ? '∞' : oldDist} → ${throughK}`,
              fromNode: indexNode.get(i),
              toNode: indexNode.get(j),
              intermediateNode: kNode,
              oldDistance: oldDist,
              newDistance: throughK,
              distanceMatrix: this.matrixToObject(dist, nodes),
              nodeStates: this.getNodeStatesWithPath(nodes, indexNode.get(i), indexNode.get(j), kNode),
            });
          }
        }
      }

      this.recordStep('intermediate-end', {
        description: `Completed using ${kNode} as intermediate`,
        intermediateNode: kNode,
        iteration: k + 1,
        distanceMatrix: this.matrixToObject(dist, nodes),
        nodeStates: this.getAllVisited(nodes, k + 1, n),
      });
    }

    // Check for negative cycles
    let hasNegativeCycle = false;
    for (let i = 0; i < n; i++) {
      if (dist[i][i] < 0) {
        hasNegativeCycle = true;
        break;
      }
    }

    this.recordStep('complete', {
      description: hasNegativeCycle 
        ? 'Floyd-Warshall complete - negative cycle detected'
        : 'Floyd-Warshall complete',
      distanceMatrix: this.matrixToObject(dist, nodes),
      hasNegativeCycle,
      nodeStates: this.getAllVisited(nodes, n, n),
    });

    this.endExecution();

    return {
      ...this.getResult(),
      distanceMatrix: this.matrixToObject(dist, nodes),
      nextMatrix: this.matrixToObject(next, nodes),
      hasNegativeCycle,
      getPath: (from, to) => this.reconstructPath(next, nodeIndex, indexNode, from, to),
    };
  }

  matrixToObject(matrix, nodes) {
    const result = {};
    for (let i = 0; i < nodes.length; i++) {
      result[nodes[i]] = {};
      for (let j = 0; j < nodes.length; j++) {
        result[nodes[i]][nodes[j]] = matrix[i][j];
      }
    }
    return result;
  }

  reconstructPath(next, nodeIndex, indexNode, from, to) {
    const i = nodeIndex.get(from);
    const j = nodeIndex.get(to);

    if (next[i][j] === null) return [];

    const path = [from];
    let current = i;

    while (current !== j) {
      current = next[current][j];
      if (current === null) return [];
      path.push(indexNode.get(current));
    }

    return path;
  }

  getAllUnvisited(nodes) {
    const states = {};
    nodes.forEach(n => states[n] = 'unvisited');
    return states;
  }

  getAllVisited(nodes, completed, total) {
    const states = {};
    nodes.forEach((n, i) => {
      states[n] = i < completed ? 'visited' : 'unvisited';
    });
    return states;
  }

  getNodeStatesWithIntermediate(nodes, intermediate) {
    const states = {};
    nodes.forEach(n => {
      states[n] = n === intermediate ? 'visiting' : 'unvisited';
    });
    return states;
  }

  getNodeStatesWithPath(nodes, from, to, intermediate) {
    const states = {};
    nodes.forEach(n => {
      if (n === intermediate) states[n] = 'visiting';
      else if (n === from || n === to) states[n] = 'discovered';
      else states[n] = 'unvisited';
    });
    return states;
  }

  static get metadata() {
    return {
      name: 'FloydWarshall',
      fullName: 'Floyd-Warshall Algorithm',
      category: 'shortest-path',
      timeComplexity: 'O(V³)',
      spaceComplexity: 'O(V²)',
      description: 'Finds shortest paths between all pairs of vertices.',
      requirements: ['No negative cycles'],
      useCases: [
        'All-pairs shortest paths',
        'Transitive closure',
        'Finding graph diameter',
        'Dense graphs',
      ],
    };
  }
}

export default FloydWarshall;
