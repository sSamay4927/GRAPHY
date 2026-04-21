/**
 * Dijkstra's Algorithm
 * Single-source shortest path for non-negative weighted graphs
 * Time Complexity: O((V + E) log V) with binary heap
 * Space Complexity: O(V)
 */

import Algorithm from './Algorithm.js';

export class Dijkstra extends Algorithm {
  constructor(graph, options = {}) {
    super(graph, options);
    this.startNode = options.startNode;
    this.endNode = options.endNode;
  }

  execute() {
    this.startExecution();

    const distances = new Map();
    const parent = new Map();
    const visited = new Set();
    const pq = new MinHeap();

    const startNode = this.startNode ?? Array.from(this.graph.nodes.keys())[0];

    if (!this.graph.nodes.has(startNode)) {
      this.endExecution();
      return { ...this.getResult(), error: 'Start node not found' };
    }

    // Check for negative edges
    if (this.graph.hasNegativeEdges()) {
      this.endExecution();
      return { 
        ...this.getResult(), 
        error: 'Dijkstra cannot handle negative edge weights. Use Bellman-Ford instead.' 
      };
    }

    // Initialize distances
    for (const nodeId of this.graph.nodes.keys()) {
      distances.set(nodeId, nodeId === startNode ? 0 : Infinity);
      parent.set(nodeId, null);
    }

    pq.insert(startNode, 0);
    this.metrics.heapOperations++;

    this.recordStep('init', {
      description: `Initialize Dijkstra from node ${startNode}`,
      currentNode: startNode,
      distances: Object.fromEntries(distances),
      nodeStates: this.getNodeStates(visited, new Set([startNode]), distances),
    });

    while (!pq.isEmpty()) {
      this.metrics.iterations++;
      this.metrics.heapOperations++;

      const { node: current, priority: currentDist } = pq.extractMin();

      if (visited.has(current)) continue;
      visited.add(current);

      this.recordStep('extract', {
        description: `Extract node ${current} with distance ${currentDist}`,
        currentNode: current,
        currentDistance: currentDist,
        visited: Array.from(visited),
        distances: Object.fromEntries(distances),
        nodeStates: this.getNodeStates(visited, new Set([current]), distances),
      });

      // Early termination if we reached the target
      if (this.endNode && current === this.endNode) {
        this.recordStep('target-reached', {
          description: `Target node ${this.endNode} reached with distance ${currentDist}`,
          currentNode: current,
          finalDistance: currentDist,
          path: this.reconstructPath(parent, this.endNode),
          nodeStates: this.getNodeStates(visited, new Set([current]), distances),
        });
        break;
      }

      const neighbors = this.graph.getNeighbors(current);

      for (const { target, weight } of neighbors) {
        this.metrics.comparisons++;

        if (visited.has(target)) continue;

        const newDist = distances.get(current) + weight;

        if (newDist < distances.get(target)) {
          this.metrics.edgeRelaxations++;
          distances.set(target, newDist);
          parent.set(target, current);
          pq.insert(target, newDist);
          this.metrics.heapOperations++;

          this.recordStep('relax', {
            description: `Relax edge ${current} → ${target}: ${distances.get(target)} updated to ${newDist}`,
            currentNode: current,
            relaxedNode: target,
            edge: { source: current, target, weight },
            oldDistance: distances.get(target) === newDist ? Infinity : distances.get(target),
            newDistance: newDist,
            distances: Object.fromEntries(distances),
            nodeStates: this.getNodeStates(visited, new Set([current]), distances),
          });
        } else {
          this.recordStep('no-relax', {
            description: `Edge ${current} → ${target} not relaxed (${newDist} >= ${distances.get(target)})`,
            currentNode: current,
            targetNode: target,
            edge: { source: current, target, weight },
            nodeStates: this.getNodeStates(visited, new Set([current]), distances),
          });
        }
      }

      this.recordStep('finalize', {
        description: `Node ${current} finalized with distance ${currentDist}`,
        currentNode: current,
        visited: Array.from(visited),
        distances: Object.fromEntries(distances),
        nodeStates: this.getNodeStates(visited, new Set(), distances),
      });
    }

    this.recordStep('complete', {
      description: 'Dijkstra algorithm complete',
      distances: Object.fromEntries(distances),
      parents: Object.fromEntries(parent),
      nodeStates: this.getNodeStates(visited, new Set(), distances),
    });

    this.endExecution();

    const result = {
      ...this.getResult(),
      distances: Object.fromEntries(distances),
      parents: Object.fromEntries(parent),
    };

    if (this.endNode) {
      result.path = this.reconstructPath(parent, this.endNode);
      result.pathDistance = distances.get(this.endNode);
    }

    return result;
  }

  reconstructPath(parent, target) {
    const path = [];
    let current = target;
    while (current !== null) {
      path.unshift(current);
      current = parent.get(current);
    }
    return path;
  }

  getNodeStates(visited, current, distances) {
    const states = {};
    for (const nodeId of this.graph.nodes.keys()) {
      if (current.has(nodeId)) {
        states[nodeId] = 'visiting';
      } else if (visited.has(nodeId)) {
        states[nodeId] = 'visited';
      } else if (distances.get(nodeId) < Infinity) {
        states[nodeId] = 'discovered';
      } else {
        states[nodeId] = 'unvisited';
      }
    }
    return states;
  }

  static get metadata() {
    return {
      name: 'Dijkstra',
      fullName: "Dijkstra's Algorithm",
      category: 'shortest-path',
      timeComplexity: 'O((V + E) log V)',
      spaceComplexity: 'O(V)',
      description: 'Finds shortest paths from a source to all vertices in a weighted graph with non-negative edges.',
      requirements: ['Non-negative edge weights'],
      useCases: [
        'GPS navigation systems',
        'Network routing protocols',
        'Finding shortest paths in maps',
      ],
    };
  }
}

/**
 * MinHeap implementation for priority queue
 */
class MinHeap {
  constructor() {
    this.heap = [];
  }

  insert(node, priority) {
    this.heap.push({ node, priority });
    this.bubbleUp(this.heap.length - 1);
  }

  extractMin() {
    if (this.isEmpty()) return null;
    const min = this.heap[0];
    const last = this.heap.pop();
    if (this.heap.length > 0) {
      this.heap[0] = last;
      this.bubbleDown(0);
    }
    return min;
  }

  isEmpty() {
    return this.heap.length === 0;
  }

  bubbleUp(index) {
    while (index > 0) {
      const parentIndex = Math.floor((index - 1) / 2);
      if (this.heap[parentIndex].priority <= this.heap[index].priority) break;
      [this.heap[parentIndex], this.heap[index]] = [this.heap[index], this.heap[parentIndex]];
      index = parentIndex;
    }
  }

  bubbleDown(index) {
    const length = this.heap.length;
    while (true) {
      const leftChild = 2 * index + 1;
      const rightChild = 2 * index + 2;
      let smallest = index;

      if (leftChild < length && this.heap[leftChild].priority < this.heap[smallest].priority) {
        smallest = leftChild;
      }
      if (rightChild < length && this.heap[rightChild].priority < this.heap[smallest].priority) {
        smallest = rightChild;
      }
      if (smallest === index) break;

      [this.heap[smallest], this.heap[index]] = [this.heap[index], this.heap[smallest]];
      index = smallest;
    }
  }
}

export default Dijkstra;
