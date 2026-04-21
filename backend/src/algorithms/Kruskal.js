/**
 * Kruskal's Algorithm
 * Minimum Spanning Tree using Union-Find
 * Time Complexity: O(E log E) or O(E log V)
 * Space Complexity: O(V)
 */

import Algorithm from './Algorithm.js';

export class Kruskal extends Algorithm {
  constructor(graph, options = {}) {
    super(graph, options);
  }

  execute() {
    this.startExecution();

    if (this.graph.directed) {
      this.endExecution();
      return { ...this.getResult(), error: "Kruskal's algorithm requires an undirected graph" };
    }

    const nodes = Array.from(this.graph.nodes.keys());
    const edges = this.graph.getEdges();
    const mstEdges = [];
    let totalWeight = 0;

    // Initialize Union-Find
    const uf = new UnionFind(nodes);

    // Sort edges by weight
    const sortedEdges = [...edges].sort((a, b) => a.weight - b.weight);

    this.recordStep('init', {
      description: `Initialize Kruskal's algorithm with ${edges.length} edges`,
      sortedEdges: sortedEdges.map(e => `${e.source}-${e.target}(${e.weight})`),
      mstEdges: [],
      totalWeight: 0,
      nodeStates: this.getNodeStates(new Set()),
    });

    for (const edge of sortedEdges) {
      this.metrics.iterations++;
      this.metrics.comparisons++;

      const { source, target, weight } = edge;
      const sourceRoot = uf.find(source);
      const targetRoot = uf.find(target);

      this.recordStep('consider', {
        description: `Consider edge ${source} → ${target} (weight: ${weight})`,
        edge: { source, target, weight },
        sourceComponent: sourceRoot,
        targetComponent: targetRoot,
        nodeStates: this.getNodeStates(this.getMSTNodes(mstEdges), new Set([source, target])),
      });

      if (sourceRoot !== targetRoot) {
        // Edge connects two different components - add to MST
        mstEdges.push(edge);
        totalWeight += weight;
        uf.union(source, target);
        this.metrics.edgeRelaxations++;

        this.recordStep('add-edge', {
          description: `Add edge ${source} → ${target} (weight: ${weight}) to MST - connects different components`,
          edge: { source, target, weight },
          mstEdges: [...mstEdges],
          totalWeight,
          componentsRemaining: this.countComponents(uf, nodes),
          nodeStates: this.getNodeStates(this.getMSTNodes(mstEdges)),
        });

        // Check if MST is complete
        if (mstEdges.length === nodes.length - 1) {
          this.recordStep('mst-complete', {
            description: `MST complete with ${mstEdges.length} edges`,
            mstEdges: [...mstEdges],
            totalWeight,
            nodeStates: this.getNodeStates(this.getMSTNodes(mstEdges)),
          });
          break;
        }
      } else {
        this.recordStep('skip-edge', {
          description: `Skip edge ${source} → ${target} - would create cycle (same component)`,
          edge: { source, target, weight },
          reason: 'cycle',
          nodeStates: this.getNodeStates(this.getMSTNodes(mstEdges), new Set([source, target])),
        });
      }
    }

    const isComplete = mstEdges.length === nodes.length - 1;

    this.recordStep('complete', {
      description: isComplete
        ? `Kruskal's algorithm complete. MST weight: ${totalWeight}`
        : 'Graph is not connected - MST incomplete',
      mstEdges,
      totalWeight,
      isComplete,
      nodeStates: this.getNodeStates(this.getMSTNodes(mstEdges)),
    });

    this.endExecution();

    return {
      ...this.getResult(),
      mstEdges,
      totalWeight,
      isComplete,
    };
  }

  getMSTNodes(mstEdges) {
    const nodes = new Set();
    for (const edge of mstEdges) {
      nodes.add(edge.source);
      nodes.add(edge.target);
    }
    return nodes;
  }

  countComponents(uf, nodes) {
    const roots = new Set();
    for (const node of nodes) {
      roots.add(uf.find(node));
    }
    return roots.size;
  }

  getNodeStates(inMST, considering = new Set()) {
    const states = {};
    for (const nodeId of this.graph.nodes.keys()) {
      if (considering.has(nodeId)) {
        states[nodeId] = 'visiting';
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
      name: 'Kruskal',
      fullName: "Kruskal's Algorithm",
      category: 'mst',
      timeComplexity: 'O(E log E)',
      spaceComplexity: 'O(V)',
      description: 'Finds a minimum spanning tree by sorting edges and using Union-Find.',
      requirements: ['Undirected graph', 'Connected graph'],
      useCases: [
        'Sparse graphs',
        'Network design',
        'Finding minimum cost to connect all nodes',
      ],
    };
  }
}

/**
 * Union-Find (Disjoint Set Union) with path compression and union by rank
 */
class UnionFind {
  constructor(elements) {
    this.parent = new Map();
    this.rank = new Map();

    for (const element of elements) {
      this.parent.set(element, element);
      this.rank.set(element, 0);
    }
  }

  find(x) {
    if (this.parent.get(x) !== x) {
      this.parent.set(x, this.find(this.parent.get(x))); // Path compression
    }
    return this.parent.get(x);
  }

  union(x, y) {
    const rootX = this.find(x);
    const rootY = this.find(y);

    if (rootX === rootY) return false;

    // Union by rank
    const rankX = this.rank.get(rootX);
    const rankY = this.rank.get(rootY);

    if (rankX < rankY) {
      this.parent.set(rootX, rootY);
    } else if (rankX > rankY) {
      this.parent.set(rootY, rootX);
    } else {
      this.parent.set(rootY, rootX);
      this.rank.set(rootX, rankX + 1);
    }

    return true;
  }
}

export default Kruskal;
