/**
 * Graph Routes
 * API endpoints for graph operations
 */

import { Router } from 'express';
import Graph from '../core/Graph.js';
import GraphAnalyzer from '../core/GraphAnalyzer.js';

/**
 * Node notation types (must match frontend)
 */
const NODE_NOTATION = {
  ZERO_BASED: 'zero-based',
  ONE_BASED: 'one-based',
};

/**
 * Generate node label based on notation type
 */
function getNodeLabel(id, notation = NODE_NOTATION.ZERO_BASED) {
  switch (notation) {
    case NODE_NOTATION.ONE_BASED:
      return String(id + 1);
    case NODE_NOTATION.ZERO_BASED:
    default:
      return String(id);
  }
}

const router = Router();

/**
 * POST /api/graph/analyze
 * Analyze a graph and return its properties
 */
router.post('/analyze', (req, res) => {
  try {
    const { nodes, edges, directed, weighted } = req.body;

    if (!nodes || !edges) {
      return res.status(400).json({
        error: 'Missing required fields: nodes and edges',
      });
    }

    const graph = Graph.fromJSON({ nodes, edges, directed, weighted });
    const analyzer = new GraphAnalyzer(graph);
    const analysis = analyzer.analyze();

    res.json({
      success: true,
      analysis,
      graph: graph.toJSON(),
    });
  } catch (error) {
    res.status(500).json({
      error: 'Failed to analyze graph',
      message: error.message,
    });
  }
});

/**
 * POST /api/graph/validate
 * Validate a graph structure
 */
router.post('/validate', (req, res) => {
  try {
    const { nodes, edges, directed, weighted } = req.body;

    const errors = [];
    const warnings = [];

    // Check nodes
    if (!nodes || !Array.isArray(nodes)) {
      errors.push('Nodes must be an array');
    } else if (nodes.length === 0) {
      warnings.push('Graph has no nodes');
    }

    // Check edges
    if (!edges || !Array.isArray(edges)) {
      errors.push('Edges must be an array');
    }

    // Check edge references
    if (nodes && edges) {
      const nodeIds = new Set(nodes.map(n => n.id));
      for (const edge of edges) {
        if (!nodeIds.has(edge.source)) {
          errors.push(`Edge references unknown source node: ${edge.source}`);
        }
        if (!nodeIds.has(edge.target)) {
          errors.push(`Edge references unknown target node: ${edge.target}`);
        }
        if (weighted && (edge.weight === undefined || edge.weight === null)) {
          warnings.push(`Edge ${edge.source} → ${edge.target} missing weight`);
        }
      }
    }

    // Check for self-loops
    for (const edge of edges || []) {
      if (edge.source === edge.target) {
        warnings.push(`Self-loop detected: ${edge.source}`);
      }
    }

    res.json({
      valid: errors.length === 0,
      errors,
      warnings,
    });
  } catch (error) {
    res.status(500).json({
      error: 'Validation failed',
      message: error.message,
    });
  }
});

/**
 * POST /api/graph/generate
 * Generate a random graph
 */
router.post('/generate', (req, res) => {
  try {
    const {
      nodeCount = 6,
      edgeCount = null,
      directed = false,
      weighted = false,
      minWeight = 1,
      maxWeight = 10,
      connected = true,
      nodeNotation = NODE_NOTATION.ALPHABET,
    } = req.body;

    const graph = new Graph({ directed, weighted });

    // Add nodes with the specified notation
    for (let i = 0; i < nodeCount; i++) {
      graph.addNode(i, getNodeLabel(i, nodeNotation));
    }

    // Calculate edge count if not specified
    const maxPossibleEdges = directed
      ? nodeCount * (nodeCount - 1)
      : (nodeCount * (nodeCount - 1)) / 2;

    const targetEdges = edgeCount ?? Math.min(
      Math.floor(nodeCount * 1.5),
      maxPossibleEdges
    );

    // If connected, first create a spanning tree
    const nodes = Array.from(graph.nodes.keys());
    const addedEdges = new Set();

    if (connected && nodeCount > 1) {
      const shuffled = [...nodes].sort(() => Math.random() - 0.5);
      for (let i = 1; i < shuffled.length; i++) {
        const source = shuffled[i - 1];
        const target = shuffled[i];
        const weight = weighted
          ? Math.floor(Math.random() * (maxWeight - minWeight + 1)) + minWeight
          : 1;
        graph.addEdge(source, target, weight);
        addedEdges.add(`${Math.min(source, target)}-${Math.max(source, target)}`);
      }
    }

    // Add remaining random edges
    let attempts = 0;
    while (addedEdges.size < targetEdges && attempts < targetEdges * 10) {
      attempts++;
      const source = nodes[Math.floor(Math.random() * nodes.length)];
      const target = nodes[Math.floor(Math.random() * nodes.length)];

      if (source === target) continue;

      const edgeKey = directed
        ? `${source}->${target}`
        : `${Math.min(source, target)}-${Math.max(source, target)}`;

      if (addedEdges.has(edgeKey)) continue;

      const weight = weighted
        ? Math.floor(Math.random() * (maxWeight - minWeight + 1)) + minWeight
        : 1;

      graph.addEdge(source, target, weight);
      addedEdges.add(edgeKey);
    }

    const analyzer = new GraphAnalyzer(graph);
    const analysis = analyzer.analyze();

    res.json({
      success: true,
      graph: graph.toJSON(),
      analysis,
    });
  } catch (error) {
    res.status(500).json({
      error: 'Failed to generate graph',
      message: error.message,
    });
  }
});

/**
 * POST /api/graph/generate-tree
 * Generate a tree structure with specified root node
 */
router.post('/generate-tree', (req, res) => {
  try {
    const {
      nodeCount = 6,
      rootNode = 0,
      directed = false,
      weighted = false,
      minWeight = 1,
      maxWeight = 10,
      treeType = 'random', // 'random', 'binary', 'balanced'
      maxChildren = null, // max children per node (null = unlimited)
      nodeNotation = NODE_NOTATION.ALPHABET,
    } = req.body;

    if (nodeCount < 1) {
      return res.status(400).json({
        error: 'Node count must be at least 1',
      });
    }

    const graph = new Graph({ directed, weighted });

    // Add nodes with the specified notation
    for (let i = 0; i < nodeCount; i++) {
      graph.addNode(i, getNodeLabel(i, nodeNotation));
    }

    if (nodeCount === 1) {
      // Single node tree, no edges needed
      const analyzer = new GraphAnalyzer(graph);
      const analysis = analyzer.analyze();
      return res.json({
        success: true,
        graph: graph.toJSON(),
        analysis,
        rootNode,
      });
    }

    const nodes = Array.from(graph.nodes.keys());
    
    // Reorder nodes so root comes first
    const reorderedNodes = [rootNode, ...nodes.filter(n => n !== rootNode)];

    if (treeType === 'binary') {
      // Generate binary tree structure
      for (let i = 0; i < reorderedNodes.length; i++) {
        const parent = reorderedNodes[i];
        const leftChildIdx = 2 * i + 1;
        const rightChildIdx = 2 * i + 2;

        if (leftChildIdx < reorderedNodes.length) {
          const weight = weighted
            ? Math.floor(Math.random() * (maxWeight - minWeight + 1)) + minWeight
            : 1;
          graph.addEdge(parent, reorderedNodes[leftChildIdx], weight);
        }
        if (rightChildIdx < reorderedNodes.length) {
          const weight = weighted
            ? Math.floor(Math.random() * (maxWeight - minWeight + 1)) + minWeight
            : 1;
          graph.addEdge(parent, reorderedNodes[rightChildIdx], weight);
        }
      }
    } else if (treeType === 'balanced') {
      // Generate balanced tree with maxChildren per node
      const childrenPerNode = maxChildren || 3;
      let currentLevel = [rootNode];
      let nodeIndex = 1;

      while (nodeIndex < reorderedNodes.length) {
        const nextLevel = [];
        for (const parent of currentLevel) {
          for (let c = 0; c < childrenPerNode && nodeIndex < reorderedNodes.length; c++) {
            const child = reorderedNodes[nodeIndex];
            const weight = weighted
              ? Math.floor(Math.random() * (maxWeight - minWeight + 1)) + minWeight
              : 1;
            graph.addEdge(parent, child, weight);
            nextLevel.push(child);
            nodeIndex++;
          }
        }
        currentLevel = nextLevel;
      }
    } else {
      // Random tree - each new node connects to a random existing node
      const effectiveMaxChildren = maxChildren || nodeCount;
      const childrenCount = new Map();
      reorderedNodes.forEach(n => childrenCount.set(n, 0));

      const connectedNodes = [rootNode];

      for (let i = 1; i < reorderedNodes.length; i++) {
        const child = reorderedNodes[i];
        
        // Find available parents (nodes that haven't reached max children)
        const availableParents = connectedNodes.filter(
          n => childrenCount.get(n) < effectiveMaxChildren
        );
        
        if (availableParents.length === 0) {
          // Fallback: connect to any existing node
          availableParents.push(...connectedNodes);
        }

        const parent = availableParents[Math.floor(Math.random() * availableParents.length)];
        const weight = weighted
          ? Math.floor(Math.random() * (maxWeight - minWeight + 1)) + minWeight
          : 1;

        graph.addEdge(parent, child, weight);
        childrenCount.set(parent, childrenCount.get(parent) + 1);
        connectedNodes.push(child);
      }
    }

    const analyzer = new GraphAnalyzer(graph);
    const analysis = analyzer.analyze();

    res.json({
      success: true,
      graph: graph.toJSON(),
      analysis,
      rootNode,
      treeType,
    });
  } catch (error) {
    res.status(500).json({
      error: 'Failed to generate tree',
      message: error.message,
    });
  }
});

export default router;
