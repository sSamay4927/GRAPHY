/**
 * Graph Data Structure
 * Handles graph representation, validation, and analysis
 */

export class Graph {
  constructor(options = {}) {
    this.directed = options.directed || false;
    this.weighted = options.weighted || false;
    this.nodes = new Map(); // nodeId -> { id, label, data }
    this.adjacencyList = new Map(); // nodeId -> [{ target, weight }]
  }

  /**
   * Add a node to the graph
   */
  addNode(id, label = null, data = {}) {
    if (!this.nodes.has(id)) {
      this.nodes.set(id, { id, label: label || String(id), data });
      this.adjacencyList.set(id, []);
    }
    return this;
  }

  /**
   * Add an edge to the graph
   */
  addEdge(source, target, weight = 1) {
    // Ensure nodes exist
    if (!this.nodes.has(source)) this.addNode(source);
    if (!this.nodes.has(target)) this.addNode(target);

    // Add edge
    this.adjacencyList.get(source).push({ target, weight });

    // If undirected, add reverse edge
    if (!this.directed) {
      this.adjacencyList.get(target).push({ target: source, weight });
    }

    return this;
  }

  /**
   * Get neighbors of a node
   */
  getNeighbors(nodeId) {
    return this.adjacencyList.get(nodeId) || [];
  }

  /**
   * Get all nodes
   */
  getNodes() {
    return Array.from(this.nodes.values());
  }

  /**
   * Get all edges
   */
  getEdges() {
    const edges = [];
    const seen = new Set();

    for (const [source, neighbors] of this.adjacencyList) {
      for (const { target, weight } of neighbors) {
        const edgeKey = this.directed
          ? `${source}->${target}`
          : [source, target].sort().join('-');

        if (!seen.has(edgeKey)) {
          edges.push({ source, target, weight });
          seen.add(edgeKey);
        }
      }
    }

    return edges;
  }

  /**
   * Get node count
   */
  get nodeCount() {
    return this.nodes.size;
  }

  /**
   * Get edge count
   */
  get edgeCount() {
    return this.getEdges().length;
  }

  /**
   * Check if graph has negative edges
   */
  hasNegativeEdges() {
    for (const [, neighbors] of this.adjacencyList) {
      for (const { weight } of neighbors) {
        if (weight < 0) return true;
      }
    }
    return false;
  }

  /**
   * Calculate graph density
   */
  getDensity() {
    const n = this.nodeCount;
    if (n <= 1) return 0;
    const maxEdges = this.directed ? n * (n - 1) : (n * (n - 1)) / 2;
    return this.edgeCount / maxEdges;
  }

  /**
   * Export graph to JSON
   */
  toJSON() {
    return {
      directed: this.directed,
      weighted: this.weighted,
      nodes: this.getNodes(),
      edges: this.getEdges(),
    };
  }

  /**
   * Create graph from JSON
   */
  static fromJSON(json) {
    const graph = new Graph({
      directed: json.directed,
      weighted: json.weighted,
    });

    // Add nodes
    for (const node of json.nodes || []) {
      graph.addNode(node.id, node.label, node.data || {});
    }

    // Add edges
    for (const edge of json.edges || []) {
      graph.addEdge(edge.source, edge.target, edge.weight || 1);
    }

    return graph;
  }
}

export default Graph;
