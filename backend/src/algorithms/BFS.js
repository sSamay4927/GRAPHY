/**
 * Breadth-First Search (BFS) Algorithm
 * Time Complexity: O(V + E)
 * Space Complexity: O(V)
 */

import Algorithm from './Algorithm.js';

export class BFS extends Algorithm {
  constructor(graph, options = {}) {
    super(graph, options);
    this.startNode = options.startNode;
  }

  execute() {
    this.startExecution();

    const visited = new Set();
    const parent = new Map();
    const distance = new Map();
    const queue = [];
    const traversalOrder = [];

    // Initialize start node
    const startNode = this.startNode ?? Array.from(this.graph.nodes.keys())[0];
    
    if (!this.graph.nodes.has(startNode)) {
      this.endExecution();
      return { ...this.getResult(), error: 'Start node not found' };
    }

    queue.push(startNode);
    visited.add(startNode);
    distance.set(startNode, 0);
    parent.set(startNode, null);

    this.recordStep('init', {
      description: `Initialize BFS from node ${startNode}`,
      currentNode: startNode,
      queue: [...queue],
      visited: Array.from(visited),
      nodeStates: this.getNodeStates(visited, new Set([startNode]), new Set()),
    });

    while (queue.length > 0) {
      this.metrics.iterations++;
      this.metrics.queueOperations++;

      const current = queue.shift();
      traversalOrder.push(current);

      this.recordStep('visit', {
        description: `Dequeue and visit node ${current}`,
        currentNode: current,
        queue: [...queue],
        visited: Array.from(visited),
        distance: distance.get(current),
        nodeStates: this.getNodeStates(visited, new Set([current]), new Set()),
      });

      const neighbors = this.graph.getNeighbors(current);
      
      for (const { target, weight } of neighbors) {
        this.metrics.comparisons++;

        if (!visited.has(target)) {
          visited.add(target);
          parent.set(target, current);
          distance.set(target, distance.get(current) + 1);
          queue.push(target);
          this.metrics.queueOperations++;

          this.recordStep('discover', {
            description: `Discover node ${target} from ${current}`,
            currentNode: current,
            discoveredNode: target,
            edge: { source: current, target, weight },
            queue: [...queue],
            visited: Array.from(visited),
            distance: distance.get(target),
            nodeStates: this.getNodeStates(visited, new Set([current]), new Set([target])),
          });
        }
      }

      this.recordStep('finalize', {
        description: `Finished processing node ${current}`,
        currentNode: current,
        queue: [...queue],
        visited: Array.from(visited),
        nodeStates: this.getNodeStates(visited, new Set(), new Set()),
      });
    }

    this.recordStep('complete', {
      description: 'BFS traversal complete',
      traversalOrder,
      distances: Object.fromEntries(distance),
      nodeStates: this.getNodeStates(visited, new Set(), new Set()),
    });

    this.endExecution();

    return {
      ...this.getResult(),
      traversalOrder,
      distances: Object.fromEntries(distance),
      parents: Object.fromEntries(parent),
    };
  }

  /**
   * Get node states for visualization
   */
  getNodeStates(visited, current, discovering) {
    const states = {};
    for (const nodeId of this.graph.nodes.keys()) {
      if (current.has(nodeId)) {
        states[nodeId] = 'visiting';
      } else if (discovering.has(nodeId)) {
        states[nodeId] = 'discovering';
      } else if (visited.has(nodeId)) {
        states[nodeId] = 'visited';
      } else {
        states[nodeId] = 'unvisited';
      }
    }
    return states;
  }

  /**
   * Get shortest path to a target node
   */
  getPath(target, parents) {
    const path = [];
    let current = target;
    while (current !== null) {
      path.unshift(current);
      current = parents.get(current);
    }
    return path;
  }

  static get metadata() {
    return {
      name: 'BFS',
      fullName: 'Breadth-First Search',
      category: 'traversal',
      timeComplexity: 'O(V + E)',
      spaceComplexity: 'O(V)',
      description: 'Explores all vertices at the present depth before moving on to vertices at the next depth level.',
      useCases: [
        'Finding shortest path in unweighted graphs',
        'Level-order traversal',
        'Finding connected components',
        'Testing bipartiteness',
      ],
    };
  }
}

export default BFS;
