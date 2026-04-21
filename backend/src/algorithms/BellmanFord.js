/**
 * Bellman-Ford Algorithm
 * Single-source shortest path that handles negative weights
 * Time Complexity: O(V * E)
 * Space Complexity: O(V)
 */

import Algorithm from './Algorithm.js';

export class BellmanFord extends Algorithm {
  constructor(graph, options = {}) {
    super(graph, options);
    this.startNode = options.startNode;
    this.endNode = options.endNode;
  }

  execute() {
    this.startExecution();

    const distances = new Map();
    const parent = new Map();
    const nodes = Array.from(this.graph.nodes.keys());
    const edges = this.graph.getEdges();

    const startNode = this.startNode ?? nodes[0];

    if (!this.graph.nodes.has(startNode)) {
      this.endExecution();
      return { ...this.getResult(), error: 'Start node not found' };
    }

    // Initialize distances
    for (const nodeId of nodes) {
      distances.set(nodeId, nodeId === startNode ? 0 : Infinity);
      parent.set(nodeId, null);
    }

    this.recordStep('init', {
      description: `Initialize Bellman-Ford from node ${startNode}`,
      currentNode: startNode,
      distances: Object.fromEntries(distances),
      nodeStates: this.getNodeStates(distances),
    });

    // Relax all edges V-1 times
    for (let i = 0; i < nodes.length - 1; i++) {
      this.metrics.iterations++;
      let anyRelaxation = false;

      this.recordStep('iteration-start', {
        description: `Starting iteration ${i + 1} of ${nodes.length - 1}`,
        iteration: i + 1,
        distances: Object.fromEntries(distances),
        nodeStates: this.getNodeStates(distances),
      });

      for (const edge of edges) {
        const { source, target, weight } = edge;
        this.metrics.comparisons++;

        const newDist = distances.get(source) + weight;

        if (distances.get(source) !== Infinity && newDist < distances.get(target)) {
          this.metrics.edgeRelaxations++;
          const oldDist = distances.get(target);
          distances.set(target, newDist);
          parent.set(target, source);
          anyRelaxation = true;

          this.recordStep('relax', {
            description: `Relax edge ${source} → ${target}: ${oldDist === Infinity ? '∞' : oldDist} → ${newDist}`,
            edge: { source, target, weight },
            oldDistance: oldDist,
            newDistance: newDist,
            iteration: i + 1,
            distances: Object.fromEntries(distances),
            nodeStates: this.getNodeStates(distances, new Set([source, target])),
          });
        }

        // For undirected graphs, also relax reverse edge
        if (!this.graph.directed) {
          const reverseDist = distances.get(target) + weight;
          if (distances.get(target) !== Infinity && reverseDist < distances.get(source)) {
            this.metrics.edgeRelaxations++;
            const oldDist = distances.get(source);
            distances.set(source, reverseDist);
            parent.set(source, target);
            anyRelaxation = true;

            this.recordStep('relax', {
              description: `Relax edge ${target} → ${source}: ${oldDist === Infinity ? '∞' : oldDist} → ${reverseDist}`,
              edge: { source: target, target: source, weight },
              oldDistance: oldDist,
              newDistance: reverseDist,
              iteration: i + 1,
              distances: Object.fromEntries(distances),
              nodeStates: this.getNodeStates(distances, new Set([source, target])),
            });
          }
        }
      }

      this.recordStep('iteration-end', {
        description: `Iteration ${i + 1} complete. ${anyRelaxation ? 'Relaxations occurred.' : 'No relaxations - early termination possible.'}`,
        iteration: i + 1,
        anyRelaxation,
        distances: Object.fromEntries(distances),
        nodeStates: this.getNodeStates(distances),
      });

      // Early termination if no relaxations
      if (!anyRelaxation) {
        this.recordStep('early-termination', {
          description: `Early termination at iteration ${i + 1} - no more improvements possible`,
          finalIteration: i + 1,
          distances: Object.fromEntries(distances),
          nodeStates: this.getNodeStates(distances),
        });
        break;
      }
    }

    // Check for negative cycles
    let hasNegativeCycle = false;
    const negativeCycleEdges = [];

    for (const edge of edges) {
      const { source, target, weight } = edge;
      
      if (distances.get(source) !== Infinity && 
          distances.get(source) + weight < distances.get(target)) {
        hasNegativeCycle = true;
        negativeCycleEdges.push(edge);
      }
    }

    if (hasNegativeCycle) {
      this.recordStep('negative-cycle', {
        description: 'Negative cycle detected! Shortest paths are undefined.',
        negativeCycleEdges,
        distances: Object.fromEntries(distances),
        nodeStates: this.getNodeStates(distances),
      });
    }

    this.recordStep('complete', {
      description: hasNegativeCycle 
        ? 'Bellman-Ford complete - negative cycle detected'
        : 'Bellman-Ford complete',
      distances: Object.fromEntries(distances),
      parents: Object.fromEntries(parent),
      hasNegativeCycle,
      nodeStates: this.getNodeStates(distances),
    });

    this.endExecution();

    const result = {
      ...this.getResult(),
      distances: Object.fromEntries(distances),
      parents: Object.fromEntries(parent),
      hasNegativeCycle,
    };

    if (this.endNode && !hasNegativeCycle) {
      result.path = this.reconstructPath(parent, this.endNode);
      result.pathDistance = distances.get(this.endNode);
    }

    return result;
  }

  reconstructPath(parent, target) {
    const path = [];
    let current = target;
    const visited = new Set();

    while (current !== null && !visited.has(current)) {
      visited.add(current);
      path.unshift(current);
      current = parent.get(current);
    }

    return path;
  }

  getNodeStates(distances, active = new Set()) {
    const states = {};
    for (const nodeId of this.graph.nodes.keys()) {
      if (active.has(nodeId)) {
        states[nodeId] = 'visiting';
      } else if (distances.get(nodeId) < Infinity) {
        states[nodeId] = 'visited';
      } else {
        states[nodeId] = 'unvisited';
      }
    }
    return states;
  }

  static get metadata() {
    return {
      name: 'BellmanFord',
      fullName: 'Bellman-Ford Algorithm',
      category: 'shortest-path',
      timeComplexity: 'O(V × E)',
      spaceComplexity: 'O(V)',
      description: 'Finds shortest paths from a source to all vertices, handling negative edge weights and detecting negative cycles.',
      requirements: ['No negative cycles (for valid shortest paths)'],
      useCases: [
        'Graphs with negative edge weights',
        'Detecting negative cycles',
        'Currency arbitrage detection',
        'Network routing with costs',
      ],
    };
  }
}

export default BellmanFord;
