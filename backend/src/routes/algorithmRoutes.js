/**
 * Algorithm Routes
 * API endpoints for algorithm execution
 */

import { Router } from 'express';
import Graph from '../core/Graph.js';
import { algorithms, getAlgorithm, getAllMetadata, getAlgorithmsByCategory, algorithmCategories } from '../algorithms/index.js';

const router = Router();

/**
 * GET /api/algorithm/list
 * List all available algorithms
 */
router.get('/list', (req, res) => {
  res.json({
    algorithms: getAllMetadata(),
    categories: algorithmCategories,
  });
});

/**
 * GET /api/algorithm/category/:category
 * Get algorithms by category
 */
router.get('/category/:category', (req, res) => {
  const { category } = req.params;
  const algs = getAlgorithmsByCategory(category);

  if (algs.length === 0) {
    return res.status(404).json({
      error: `Category "${category}" not found`,
      validCategories: Object.keys(algorithmCategories),
    });
  }

  res.json({ category, algorithms: algs });
});

/**
 * GET /api/algorithm/:name/metadata
 * Get metadata for a specific algorithm
 */
router.get('/:name/metadata', (req, res) => {
  const { name } = req.params;
  const AlgorithmClass = getAlgorithm(name);

  if (!AlgorithmClass) {
    return res.status(404).json({
      error: `Algorithm "${name}" not found`,
      availableAlgorithms: Object.keys(algorithms),
    });
  }

  res.json({
    name,
    ...AlgorithmClass.metadata,
  });
});

/**
 * POST /api/algorithm/execute
 * Execute an algorithm on a graph
 */
router.post('/execute', (req, res) => {
  try {
    const { algorithm, graph: graphData, options = {} } = req.body;

    // Validate algorithm
    const AlgorithmClass = getAlgorithm(algorithm);
    if (!AlgorithmClass) {
      return res.status(400).json({
        error: `Algorithm "${algorithm}" not found`,
        availableAlgorithms: Object.keys(algorithms),
      });
    }

    // Validate graph
    if (!graphData || !graphData.nodes || !graphData.edges) {
      return res.status(400).json({
        error: 'Invalid graph data. Required: nodes, edges',
      });
    }

    // Create graph and execute algorithm
    const graph = Graph.fromJSON(graphData);
    const alg = new AlgorithmClass(graph, options);
    const result = alg.execute();

    res.json({
      success: true,
      algorithm,
      result,
    });
  } catch (error) {
    res.status(500).json({
      error: 'Algorithm execution failed',
      message: error.message,
    });
  }
});

/**
 * POST /api/algorithm/compare
 * Execute multiple algorithms and compare results
 */
router.post('/compare', (req, res) => {
  try {
    const { algorithms: algNames, graph: graphData, options = {} } = req.body;

    if (!algNames || !Array.isArray(algNames) || algNames.length < 2) {
      return res.status(400).json({
        error: 'Provide at least 2 algorithms to compare',
      });
    }

    if (!graphData || !graphData.nodes || !graphData.edges) {
      return res.status(400).json({
        error: 'Invalid graph data. Required: nodes, edges',
      });
    }

    const graph = Graph.fromJSON(graphData);
    const results = [];
    const errors = [];

    for (const algName of algNames) {
      const AlgorithmClass = getAlgorithm(algName);
      if (!AlgorithmClass) {
        errors.push({ algorithm: algName, error: 'Algorithm not found' });
        continue;
      }

      try {
        const alg = new AlgorithmClass(graph, options[algName] || options);
        const result = alg.execute();
        results.push({
          algorithm: algName,
          metadata: AlgorithmClass.metadata,
          result,
        });
      } catch (err) {
        errors.push({ algorithm: algName, error: err.message });
      }
    }

    // Generate comparison summary
    const comparison = generateComparison(results);

    res.json({
      success: true,
      results,
      errors,
      comparison,
    });
  } catch (error) {
    res.status(500).json({
      error: 'Comparison failed',
      message: error.message,
    });
  }
});

/**
 * Generate comparison summary
 */
function generateComparison(results) {
  if (results.length < 2) return null;

  const comparison = {
    executionTime: {},
    iterations: {},
    winner: null,
    analysis: [],
  };

  // Compare metrics
  let minTime = Infinity;
  let winner = null;

  for (const { algorithm, result } of results) {
    const time = result.metrics?.executionTimeMs || 0;
    const iterations = result.metrics?.iterations || 0;

    comparison.executionTime[algorithm] = time;
    comparison.iterations[algorithm] = iterations;

    if (time < minTime) {
      minTime = time;
      winner = algorithm;
    }
  }

  comparison.winner = winner;

  // Generate analysis text
  const times = Object.entries(comparison.executionTime);
  if (times.length >= 2) {
    const sorted = times.sort((a, b) => a[1] - b[1]);
    const fastest = sorted[0];
    const slowest = sorted[sorted.length - 1];

    if (slowest[1] > 0) {
      const ratio = (slowest[1] / fastest[1]).toFixed(2);
      comparison.analysis.push(
        `${fastest[0]} was ${ratio}x faster than ${slowest[0]}`
      );
    }
  }

  return comparison;
}

export default router;
