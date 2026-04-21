/**
 * Prim's Algorithm
 * Minimum Spanning Tree for connected weighted graphs
 * Time Complexity: O((V + E) log V) with binary heap
 * Space Complexity: O(V)
 */

import Algorithm from './Algorithm.js';

export class Prim extends Algorithm {
  constructor(graph, options = {}) {
    super(graph, options);
    this.startNode = options.startNode;
  }

  execute() {
    this.startExecution();

    if (this.graph.directed) {
      this.endExecution();
      return { ...this.getResult(), error: "Prim's algorithm requires an undirected graph" };
    }

    const nodes = Array.from(this.graph.nodes.keys());
    const startNode = this.startNode ?? nodes[0];

    if (!this.graph.nodes.has(startNode)) {
      this.endExecution();
      return { ...this.getResult(), error: 'Start node not found' };
    }

    const inMST = new Set();
    const key = new Map(); // Minimum weight edge to reach each node
    const parent = new Map();
    const mstEdges = [];
    let totalWeight = 0;
    const pq = new MinHeap();

    // Initialize
    for (const nodeId of nodes) {
      key.set(nodeId, Infinity);
      parent.set(nodeId, null);
    }
    key.set(startNode, 0);
    pq.insert(startNode, 0);

    this.recordStep('init', {
      description: `Initialize Prim's algorithm from node ${startNode}`,
      currentNode: startNode,
      mstEdges: [],
      totalWeight: 0,
      nodeStates: this.getNodeStates(inMST, new Set([startNode])),
    });

    while (!pq.isEmpty() && inMST.size < nodes.length) {
      this.metrics.iterations++;
      this.metrics.heapOperations++;

      const { node: current, priority: currentKey } = pq.extractMin();

      if (inMST.has(current)) continue;

      inMST.add(current);

      // Add edge to MST (except for start node)
      if (parent.get(current) !== null) {
        const edge = {
          source: parent.get(current),
          target: current,
          weight: currentKey,
        };
        mstEdges.push(edge);
        totalWeight += currentKey;

        this.recordStep('add-edge', {
          description: `Add edge ${edge.source} → ${current} (weight: ${currentKey}) to MST`,
          currentNode: current,
          addedEdge: edge,
          mstEdges: [...mstEdges],
          totalWeight,
          nodeStates: this.getNodeStates(inMST, new Set([current])),
        });
      } else {
        this.recordStep('add-root', {
          description: `Add root node ${current} to MST`,
          currentNode: current,
          mstEdges: [...mstEdges],
          totalWeight,
          nodeStates: this.getNodeStates(inMST, new Set([current])),
        });
      }

      // Update keys of adjacent vertices
      const neighbors = this.graph.getNeighbors(current);

      for (const { target, weight } of neighbors) {
        this.metrics.comparisons++;

        if (!inMST.has(target) && weight < key.get(target)) {
          this.metrics.edgeRelaxations++;
          const oldKey = key.get(target);
          key.set(target, weight);
          parent.set(target, current);
          pq.insert(target, weight);
          this.metrics.heapOperations++;

          this.recordStep('update-key', {
            description: `Update key of ${target}: ${oldKey === Infinity ? '∞' : oldKey} → ${weight} via ${current}`,
            currentNode: current,
            updatedNode: target,
            edge: { source: current, target, weight },
            oldKey,
            newKey: weight,
            nodeStates: this.getNodeStates(inMST, new Set([current]), new Set([target])),
          });
        }
      }
    }

    // Check if MST is complete
    const isComplete = inMST.size === nodes.length;

    this.recordStep('complete', {
      description: isComplete 
        ? `Prim's algorithm complete. MST weight: ${totalWeight}`
        : 'Graph is not connected - MST incomplete',
      mstEdges,
      totalWeight,
      isComplete,
      nodeStates: this.getNodeStates(inMST, new Set()),
    });

    this.endExecution();

    return {
      ...this.getResult(),
      mstEdges,
      totalWeight,
      isComplete,
      parents: Object.fromEntries(parent),
    };
  }

  getNodeStates(inMST, current, updating = new Set()) {
    const states = {};
    for (const nodeId of this.graph.nodes.keys()) {
      if (current.has(nodeId)) {
        states[nodeId] = 'visiting';
      } else if (updating.has(nodeId)) {
        states[nodeId] = 'discovered';
      } else if (inMST.has(nodeId)) {
        states[nodeId] = 'visited';
      } else {
        states[nodeId] = 'unvisited';
      }
    }
    return states;
  }

  static get metadata() {
    return {
      name: 'Prim',
      fullName: "Prim's Algorithm",
      category: 'mst',
      timeComplexity: 'O((V + E) log V)',
      spaceComplexity: 'O(V)',
      description: 'Finds a minimum spanning tree for a weighted undirected graph.',
      requirements: ['Undirected graph', 'Connected graph'],
      useCases: [
        'Network design',
        'Cluster analysis',
        'Approximation algorithms for NP-hard problems',
      ],
    };
  }
}

/**
 * MinHeap implementation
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

export default Prim;
