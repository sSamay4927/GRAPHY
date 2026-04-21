import { useState, useCallback, useEffect } from 'react';
import { api } from '../services/api';

/**
 * Node notation types
 */
export const NODE_NOTATION = {
  ZERO_BASED: 'zero-based',
  ONE_BASED: 'one-based',
};

/**
 * Generate node label based on notation type
 */
export function getNodeLabel(id, notation = NODE_NOTATION.ZERO_BASED) {
  switch (notation) {
    case NODE_NOTATION.ONE_BASED:
      return String(id + 1);
    case NODE_NOTATION.ZERO_BASED:
    default:
      return String(id);
  }
}

/**
 * Convert input node index to internal 0-based index
 */
export function parseNodeIndex(input, notation = NODE_NOTATION.ZERO_BASED) {
  const parsed = parseInt(input);
  if (notation === NODE_NOTATION.ONE_BASED) {
    return parsed - 1; // Convert 1-based input to 0-based internal
  }
  return parsed; // 0-based stays the same
}

/**
 * Get the valid input range for display
 */
export function getInputRange(numNodes, notation = NODE_NOTATION.ZERO_BASED) {
  if (notation === NODE_NOTATION.ONE_BASED) {
    return { min: 1, max: numNodes };
  }
  return { min: 0, max: numNodes - 1 };
}

/**
 * Update all node labels in a graph based on notation
 */
export function updateGraphLabels(graph, notation) {
  if (!graph || !graph.nodes) return graph;
  return {
    ...graph,
    nodes: graph.nodes.map(node => ({
      ...node,
      label: getNodeLabel(node.id, notation),
    })),
    nodeNotation: notation,
  };
}

/**
 * Default graph for initial state
 */
const DEFAULT_GRAPH = {
  nodes: [
    { id: 0, label: '0' },
    { id: 1, label: '1' },
    { id: 2, label: '2' },
    { id: 3, label: '3' },
    { id: 4, label: '4' },
    { id: 5, label: '5' },
  ],
  edges: [
    { source: 0, target: 1, weight: 4 },
    { source: 0, target: 2, weight: 2 },
    { source: 1, target: 2, weight: 1 },
    { source: 1, target: 3, weight: 5 },
    { source: 2, target: 3, weight: 8 },
    { source: 2, target: 4, weight: 10 },
    { source: 3, target: 4, weight: 2 },
    { source: 3, target: 5, weight: 6 },
    { source: 4, target: 5, weight: 3 },
  ],
  directed: false,
  weighted: true,
  nodeNotation: NODE_NOTATION.ZERO_BASED,
};

/**
 * Hook for graph state management
 */
export function useGraph() {
  const [graph, setGraphState] = useState(DEFAULT_GRAPH);
  const [analysis, setAnalysis] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [nodeNotation, setNodeNotation] = useState(NODE_NOTATION.ZERO_BASED);

  // Analyze graph when it changes
  const analyzeGraph = useCallback(async (graphData) => {
    if (!graphData?.nodes?.length) {
      setAnalysis(null);
      return;
    }

    setIsAnalyzing(true);
    try {
      const result = await api.graph.analyze(graphData);
      if (result.success) {
        setAnalysis(result.analysis);
      }
    } catch (error) {
      console.error('Graph analysis failed:', error);
    } finally {
      setIsAnalyzing(false);
    }
  }, []);

  // Update graph and trigger analysis
  const setGraph = useCallback((newGraph) => {
    setGraphState(newGraph);
    analyzeGraph(newGraph);
  }, [analyzeGraph]);

  // Generate random graph
  const generateGraph = useCallback(async (options = {}) => {
    try {
      const result = await api.graph.generate({ ...options, nodeNotation });
      if (result.success) {
        // Update labels based on current notation
        const graphWithNotation = updateGraphLabels(result.graph, nodeNotation);
        setGraphState(graphWithNotation);
        setAnalysis(result.analysis);
      }
      return result;
    } catch (error) {
      console.error('Graph generation failed:', error);
      return { success: false, error: error.message };
    }
  }, [nodeNotation]);

  // Generate tree structure
  const generateTree = useCallback(async (options = {}) => {
    try {
      const result = await api.graph.generateTree({ ...options, nodeNotation });
      if (result.success) {
        // Update labels based on current notation
        const graphWithNotation = updateGraphLabels(result.graph, nodeNotation);
        setGraphState(graphWithNotation);
        setAnalysis(result.analysis);
      }
      return result;
    } catch (error) {
      console.error('Tree generation failed:', error);
      return { success: false, error: error.message };
    }
  }, []);

  // Update a specific node
  const updateNode = useCallback((nodeId, updates) => {
    setGraphState(prev => ({
      ...prev,
      nodes: prev.nodes.map(n => 
        n.id === nodeId ? { ...n, ...updates } : n
      ),
    }));
  }, []);

  // Add an edge
  const addEdge = useCallback((source, target, weight = 1) => {
    setGraphState(prev => ({
      ...prev,
      edges: [...prev.edges, { source, target, weight }],
    }));
  }, []);

  // Remove an edge
  const removeEdge = useCallback((source, target) => {
    setGraphState(prev => ({
      ...prev,
      edges: prev.edges.filter(e => 
        !(e.source === source && e.target === target)
      ),
    }));
  }, []);

  // Add a node
  const addNode = useCallback((label) => {
    setGraphState(prev => {
      const newId = Math.max(...prev.nodes.map(n => n.id), -1) + 1;
      return {
        ...prev,
        nodes: [...prev.nodes, { id: newId, label: label || getNodeLabel(newId, prev.nodeNotation || nodeNotation) }],
      };
    });
  }, [nodeNotation]);

  // Change node notation (alphabet, 0-based, 1-based)
  const changeNodeNotation = useCallback((newNotation) => {
    setNodeNotation(newNotation);
    setGraphState(prev => updateGraphLabels(prev, newNotation));
  }, []);

  // Remove a node
  const removeNode = useCallback((nodeId) => {
    setGraphState(prev => ({
      ...prev,
      nodes: prev.nodes.filter(n => n.id !== nodeId),
      edges: prev.edges.filter(e => e.source !== nodeId && e.target !== nodeId),
    }));
  }, []);

  // Toggle directed/undirected
  const toggleDirected = useCallback(() => {
    setGraphState(prev => ({ ...prev, directed: !prev.directed }));
  }, []);

  // Toggle weighted/unweighted
  const toggleWeighted = useCallback(() => {
    setGraphState(prev => ({ ...prev, weighted: !prev.weighted }));
  }, []);

  // Initial analysis
  useEffect(() => {
    analyzeGraph(graph);
  }, []);

  return {
    graph,
    setGraph,
    analysis,
    isAnalyzing,
    generateGraph,
    generateTree,
    updateNode,
    addEdge,
    removeEdge,
    addNode,
    removeNode,
    toggleDirected,
    toggleWeighted,
    nodeNotation,
    changeNodeNotation,
  };
}

export default useGraph;
