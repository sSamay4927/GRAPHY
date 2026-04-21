/**
 * Depth-First Search (DFS) Algorithm
 * Time Complexity: O(V + E)
 * Space Complexity: O(V)
 */

import Algorithm from './Algorithm.js';

export class DFS extends Algorithm {
  constructor(graph, options = {}) {
    super(graph, options);
    this.startNode = options.startNode;
    this.iterative = options.iterative || false;
  }

  execute() {
    return this.iterative ? this.executeIterative() : this.executeRecursive();
  }

  executeRecursive() {
    this.startExecution();

    const visited = new Set();
    const parent = new Map();
    const discoveryTime = new Map();
    const finishTime = new Map();
    const traversalOrder = [];
    let time = 0;

    const startNode = this.startNode ?? Array.from(this.graph.nodes.keys())[0];

    if (!this.graph.nodes.has(startNode)) {
      this.endExecution();
      return { ...this.getResult(), error: 'Start node not found' };
    }

    this.recordStep('init', {
      description: `Initialize DFS from node ${startNode}`,
      currentNode: startNode,
      visited: [],
      nodeStates: this.getNodeStates(visited, new Set(), new Set()),
    });

    const dfs = (node) => {
      this.metrics.iterations++;
      visited.add(node);
      time++;
      discoveryTime.set(node, time);
      traversalOrder.push(node);

      this.recordStep('discover', {
        description: `Discover node ${node} at time ${time}`,
        currentNode: node,
        discoveryTime: time,
        visited: Array.from(visited),
        nodeStates: this.getNodeStates(visited, new Set([node]), new Set()),
      });

      const neighbors = this.graph.getNeighbors(node);
      
      for (const { target, weight } of neighbors) {
        this.metrics.comparisons++;

        if (!visited.has(target)) {
          parent.set(target, node);

          this.recordStep('explore-edge', {
            description: `Explore edge ${node} → ${target}`,
            currentNode: node,
            edge: { source: node, target, weight },
            visited: Array.from(visited),
            nodeStates: this.getNodeStates(visited, new Set([node]), new Set([target])),
          });

          dfs(target);
        } else {
          this.recordStep('back-edge', {
            description: `Back edge found: ${node} → ${target}`,
            currentNode: node,
            edge: { source: node, target, weight, type: 'back' },
            visited: Array.from(visited),
            nodeStates: this.getNodeStates(visited, new Set([node]), new Set()),
          });
        }
      }

      time++;
      finishTime.set(node, time);

      this.recordStep('finish', {
        description: `Finish node ${node} at time ${time}`,
        currentNode: node,
        finishTime: time,
        visited: Array.from(visited),
        nodeStates: this.getNodeStates(visited, new Set(), new Set([node])),
      });
    };

    // Start DFS from the specified start node
    dfs(startNode);

    // Continue with any unvisited nodes (for disconnected graphs)
    for (const nodeId of this.graph.nodes.keys()) {
      if (!visited.has(nodeId)) {
        dfs(nodeId);
      }
    }

    this.recordStep('complete', {
      description: 'DFS traversal complete',
      traversalOrder,
      discoveryTimes: Object.fromEntries(discoveryTime),
      finishTimes: Object.fromEntries(finishTime),
      nodeStates: this.getNodeStates(visited, new Set(), new Set()),
    });

    this.endExecution();

    return {
      ...this.getResult(),
      traversalOrder,
      discoveryTimes: Object.fromEntries(discoveryTime),
      finishTimes: Object.fromEntries(finishTime),
      parents: Object.fromEntries(parent),
    };
  }

  executeIterative() {
    this.startExecution();

    const visited = new Set();
    const parent = new Map();
    const traversalOrder = [];
    const stack = [];

    const startNode = this.startNode ?? Array.from(this.graph.nodes.keys())[0];

    if (!this.graph.nodes.has(startNode)) {
      this.endExecution();
      return { ...this.getResult(), error: 'Start node not found' };
    }

    stack.push(startNode);

    this.recordStep('init', {
      description: `Initialize iterative DFS from node ${startNode}`,
      currentNode: startNode,
      stack: [...stack],
      visited: [],
      nodeStates: this.getNodeStates(visited, new Set([startNode]), new Set()),
    });

    while (stack.length > 0) {
      this.metrics.iterations++;
      this.metrics.queueOperations++;

      const current = stack.pop();

      if (visited.has(current)) continue;

      visited.add(current);
      traversalOrder.push(current);

      this.recordStep('visit', {
        description: `Pop and visit node ${current}`,
        currentNode: current,
        stack: [...stack],
        visited: Array.from(visited),
        nodeStates: this.getNodeStates(visited, new Set([current]), new Set()),
      });

      const neighbors = this.graph.getNeighbors(current);
      
      // Add neighbors in reverse order so they're processed in original order
      for (let i = neighbors.length - 1; i >= 0; i--) {
        const { target, weight } = neighbors[i];
        this.metrics.comparisons++;

        if (!visited.has(target)) {
          stack.push(target);
          parent.set(target, current);
          this.metrics.queueOperations++;

          this.recordStep('push', {
            description: `Push node ${target} to stack`,
            currentNode: current,
            pushedNode: target,
            edge: { source: current, target, weight },
            stack: [...stack],
            visited: Array.from(visited),
            nodeStates: this.getNodeStates(visited, new Set([current]), new Set([target])),
          });
        }
      }
    }

    this.recordStep('complete', {
      description: 'Iterative DFS traversal complete',
      traversalOrder,
      nodeStates: this.getNodeStates(visited, new Set(), new Set()),
    });

    this.endExecution();

    return {
      ...this.getResult(),
      traversalOrder,
      parents: Object.fromEntries(parent),
    };
  }

  getNodeStates(visited, current, processing) {
    const states = {};
    for (const nodeId of this.graph.nodes.keys()) {
      if (current.has(nodeId)) {
        states[nodeId] = 'visiting';
      } else if (processing.has(nodeId)) {
        states[nodeId] = 'processing';
      } else if (visited.has(nodeId)) {
        states[nodeId] = 'visited';
      } else {
        states[nodeId] = 'unvisited';
      }
    }
    return states;
  }

  static get metadata() {
    return {
      name: 'DFS',
      fullName: 'Depth-First Search',
      category: 'traversal',
      timeComplexity: 'O(V + E)',
      spaceComplexity: 'O(V)',
      description: 'Explores as far as possible along each branch before backtracking.',
      useCases: [
        'Topological sorting',
        'Detecting cycles',
        'Path finding',
        'Solving puzzles with one solution',
      ],
    };
  }
}

export default DFS;
