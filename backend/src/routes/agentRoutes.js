/**
 * Agent Routes
 * API endpoints for the agentic decision system
 */

import { Router } from 'express';
import Graph from '../core/Graph.js';
import GraphAnalyzer from '../core/GraphAnalyzer.js';
import AgentOrchestrator from '../core/AgentOrchestrator.js';
import { getAlgorithm } from '../algorithms/index.js';

const router = Router();
const agent = new AgentOrchestrator();

/**
 * POST /api/agent/decide
 * Get agent's algorithm recommendation
 */
router.post('/decide', (req, res) => {
  try {
    const { graph: graphData, goal, options = {} } = req.body;

    if (!graphData || !graphData.nodes || !graphData.edges) {
      return res.status(400).json({
        error: 'Invalid graph data. Required: nodes, edges',
      });
    }

    if (!goal) {
      return res.status(400).json({
        error: 'Missing goal. Valid: traversal, shortest-path, mst, analysis, auto',
      });
    }

    // Analyze graph
    const graph = Graph.fromJSON(graphData);
    const analyzer = new GraphAnalyzer(graph);
    const analysis = analyzer.analyze();

    // Get agent decision
    const decision = agent.decide(analysis, goal, options);

    res.json({
      success: true,
      decision,
      graphAnalysis: analysis,
    });
  } catch (error) {
    res.status(500).json({
      error: 'Agent decision failed',
      message: error.message,
    });
  }
});

/**
 * POST /api/agent/execute
 * Let agent decide and execute the best algorithm
 */
router.post('/execute', (req, res) => {
  try {
    const { graph: graphData, goal, options = {} } = req.body;

    if (!graphData || !graphData.nodes || !graphData.edges) {
      return res.status(400).json({
        error: 'Invalid graph data. Required: nodes, edges',
      });
    }

    // Analyze graph
    const graph = Graph.fromJSON(graphData);
    const analyzer = new GraphAnalyzer(graph);
    const analysis = analyzer.analyze();

    // Get agent decision
    const decision = agent.decide(analysis, goal || 'auto', options);

    if (!decision.algorithm) {
      return res.json({
        success: false,
        decision,
        error: decision.error || 'No suitable algorithm found',
      });
    }

    // Execute the recommended algorithm
    const AlgorithmClass = getAlgorithm(decision.algorithm);
    const alg = new AlgorithmClass(graph, options);
    const result = alg.execute();

    res.json({
      success: true,
      decision,
      result,
      graphAnalysis: analysis,
    });
  } catch (error) {
    res.status(500).json({
      error: 'Agent execution failed',
      message: error.message,
    });
  }
});

/**
 * POST /api/agent/suggest-comparison
 * Get suggestion for meaningful algorithm comparison
 */
router.post('/suggest-comparison', (req, res) => {
  try {
    const { graph: graphData, goal } = req.body;

    if (!graphData || !graphData.nodes || !graphData.edges) {
      return res.status(400).json({
        error: 'Invalid graph data. Required: nodes, edges',
      });
    }

    // Analyze graph
    const graph = Graph.fromJSON(graphData);
    const analyzer = new GraphAnalyzer(graph);
    const analysis = analyzer.analyze();

    // Get comparison suggestion
    const suggestion = agent.suggestComparison(analysis, goal);

    if (!suggestion) {
      return res.json({
        success: false,
        message: 'No meaningful comparison suggested for this goal',
      });
    }

    res.json({
      success: true,
      suggestion,
      graphAnalysis: analysis,
    });
  } catch (error) {
    res.status(500).json({
      error: 'Failed to suggest comparison',
      message: error.message,
    });
  }
});

/**
 * GET /api/agent/goals
 * List available goals for the agent
 */
router.get('/goals', (req, res) => {
  res.json({
    goals: [
      {
        id: 'traversal',
        name: 'Graph Traversal',
        description: 'Explore all vertices in the graph',
        algorithms: ['BFS', 'DFS'],
      },
      {
        id: 'shortest-path',
        name: 'Shortest Path',
        description: 'Find shortest paths between vertices',
        algorithms: ['Dijkstra', 'Bellman-Ford', 'Floyd-Warshall'],
      },
      {
        id: 'mst',
        name: 'Minimum Spanning Tree',
        description: 'Find minimum cost tree connecting all vertices',
        algorithms: ['Prim', 'Kruskal'],
      },
      {
        id: 'analysis',
        name: 'Graph Analysis',
        description: 'Analyze graph properties',
        algorithms: ['Cycle Detection', 'Connected Components', 'Bipartite Check', 'Topological Sort'],
      },
      {
        id: 'auto',
        name: 'Auto-detect',
        description: 'Let the agent choose the most relevant analysis',
        algorithms: ['Depends on graph properties'],
      },
    ],
  });
});

export default router;
