import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { api } from '../services/api';

/**
 * Comparison Dashboard - Compare algorithm performance
 */
function ComparisonDashboard({ graph, analysis }) {
  const [selectedCategory, setSelectedCategory] = useState('traversal');
  const [comparisonResult, setComparisonResult] = useState(null);
  const [isComparing, setIsComparing] = useState(false);

  const categories = [
    { 
      id: 'traversal', 
      label: 'Traversal',
      algorithms: ['bfs', 'dfs'],
      description: 'Compare BFS vs DFS exploration patterns'
    },
    { 
      id: 'shortest-path', 
      label: 'Shortest Path',
      algorithms: ['dijkstra', 'bellmanFord'],
      description: 'Compare Dijkstra vs Bellman-Ford for weighted graphs'
    },
    { 
      id: 'mst', 
      label: 'MST',
      algorithms: ['prim', 'kruskal'],
      description: "Compare Prim's vs Kruskal's for minimum spanning tree"
    },
  ];

  const handleCompare = useCallback(async () => {
    if (!graph) return;

    const category = categories.find(c => c.id === selectedCategory);
    if (!category) return;

    setIsComparing(true);
    try {
      const result = await api.algorithm.compare(category.algorithms, graph);
      setComparisonResult(result);
    } catch (error) {
      console.error('Comparison failed:', error);
    } finally {
      setIsComparing(false);
    }
  }, [graph, selectedCategory]);

  const selectedCategoryData = categories.find(c => c.id === selectedCategory);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-neutral-900">Performance Comparison</h2>
          <p className="text-neutral-500 mt-1">Compare algorithms on the same graph</p>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-6">
        {/* Category selector */}
        <div className="col-span-3">
          <div className="card">
            <h3 className="text-sm font-semibold text-neutral-900 mb-4">
              Select Comparison
            </h3>

            <div className="space-y-2">
              {categories.map((category) => (
                <motion.button
                  key={category.id}
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={() => {
                    setSelectedCategory(category.id);
                    setComparisonResult(null);
                  }}
                  className={`w-full text-left p-3 rounded-lg transition-colors ${
                    selectedCategory === category.id
                      ? 'bg-neutral-900 text-white'
                      : 'bg-neutral-50 text-neutral-700 hover:bg-neutral-100'
                  }`}
                >
                  <div className="font-medium text-sm">{category.label}</div>
                  <div className={`text-xs mt-1 ${
                    selectedCategory === category.id ? 'text-neutral-300' : 'text-neutral-500'
                  }`}>
                    {category.algorithms.join(' vs ')}
                  </div>
                </motion.button>
              ))}
            </div>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleCompare}
              disabled={!graph || isComparing}
              className="btn btn-primary w-full mt-4"
            >
              {isComparing ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Comparing...
                </span>
              ) : (
                'Run Comparison'
              )}
            </motion.button>
          </div>

          {/* Graph info */}
          {analysis && (
            <div className="card mt-4">
              <h3 className="text-sm font-semibold text-neutral-900 mb-3">
                Test Graph
              </h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-neutral-600">
                  <span>Nodes</span>
                  <span className="font-mono">{analysis.nodeCount}</span>
                </div>
                <div className="flex justify-between text-neutral-600">
                  <span>Edges</span>
                  <span className="font-mono">{analysis.edgeCount}</span>
                </div>
                <div className="flex justify-between text-neutral-600">
                  <span>Density</span>
                  <span className="font-mono">{analysis.densityClass}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Results */}
        <div className="col-span-9">
          <AnimatePresence mode="wait">
            {comparisonResult ? (
              <motion.div
                key="results"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-6"
              >
                {/* Winner banner */}
                {comparisonResult.comparison?.winner && (
                  <div className="card bg-gradient-to-r from-green-50 to-emerald-50 border-green-100">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center">
                        <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                      <div>
                        <div className="text-sm text-green-600">Fastest Algorithm</div>
                        <div className="text-xl font-semibold text-green-800">
                          {comparisonResult.comparison.winner}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Metrics comparison */}
                <div className="card">
                  <h3 className="text-sm font-semibold text-neutral-900 mb-4">
                    Performance Metrics
                  </h3>

                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-neutral-100">
                          <th className="text-left py-3 text-xs font-medium text-neutral-500">
                            Metric
                          </th>
                          {comparisonResult.results?.map((r) => (
                            <th key={r.algorithm} className="text-right py-3 text-xs font-medium text-neutral-500">
                              {r.metadata?.fullName || r.algorithm}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        <MetricRow 
                          label="Execution Time" 
                          results={comparisonResult.results}
                          getValue={(r) => `${r.result.metrics.executionTimeMs?.toFixed(3)}ms`}
                          getBest={(results) => results.reduce((a, b) => 
                            a.result.metrics.executionTimeMs < b.result.metrics.executionTimeMs ? a : b
                          ).algorithm}
                        />
                        <MetricRow 
                          label="Iterations" 
                          results={comparisonResult.results}
                          getValue={(r) => r.result.metrics.iterations}
                          getBest={(results) => results.reduce((a, b) => 
                            a.result.metrics.iterations < b.result.metrics.iterations ? a : b
                          ).algorithm}
                        />
                        <MetricRow 
                          label="Comparisons" 
                          results={comparisonResult.results}
                          getValue={(r) => r.result.metrics.comparisons}
                          getBest={(results) => results.reduce((a, b) => 
                            a.result.metrics.comparisons < b.result.metrics.comparisons ? a : b
                          ).algorithm}
                        />
                        <MetricRow 
                          label="Steps Generated" 
                          results={comparisonResult.results}
                          getValue={(r) => r.result.steps?.length || 0}
                        />
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Visual comparison bars */}
                <div className="card">
                  <h3 className="text-sm font-semibold text-neutral-900 mb-4">
                    Execution Time Comparison
                  </h3>

                  <div className="space-y-4">
                    {comparisonResult.results?.map((r) => {
                      const maxTime = Math.max(
                        ...comparisonResult.results.map(x => x.result.metrics.executionTimeMs || 0)
                      );
                      const percentage = maxTime > 0 
                        ? (r.result.metrics.executionTimeMs / maxTime) * 100 
                        : 0;
                      const isWinner = r.algorithm === comparisonResult.comparison?.winner;

                      return (
                        <div key={r.algorithm}>
                          <div className="flex justify-between text-sm mb-1">
                            <span className={`font-medium ${isWinner ? 'text-green-600' : 'text-neutral-700'}`}>
                              {r.metadata?.fullName || r.algorithm}
                              {isWinner && <span className="ml-2">🏆</span>}
                            </span>
                            <span className="text-neutral-500 font-mono">
                              {r.result.metrics.executionTimeMs?.toFixed(3)}ms
                            </span>
                          </div>
                          <div className="h-4 bg-neutral-100 rounded-full overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${percentage}%` }}
                              transition={{ duration: 0.5, ease: 'easeOut' }}
                              className={`h-full rounded-full ${
                                isWinner ? 'bg-green-500' : 'bg-neutral-400'
                              }`}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Analysis text */}
                {comparisonResult.comparison?.analysis?.length > 0 && (
                  <div className="card">
                    <h3 className="text-sm font-semibold text-neutral-900 mb-3">
                      Analysis
                    </h3>
                    <ul className="space-y-2">
                      {comparisonResult.comparison.analysis.map((text, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-neutral-600">
                          <svg className="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          {text}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </motion.div>
            ) : (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="card min-h-[400px] flex items-center justify-center"
              >
                <div className="text-center">
                  <svg className="w-16 h-16 mx-auto mb-4 text-neutral-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} 
                      d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                  <h3 className="text-lg font-medium text-neutral-700 mb-2">
                    No Comparison Yet
                  </h3>
                  <p className="text-neutral-500 text-sm max-w-sm mx-auto">
                    Select a comparison type and click "Run Comparison" to see how different algorithms perform on the same graph.
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

function MetricRow({ label, results, getValue, getBest }) {
  const bestAlg = getBest?.(results);

  return (
    <tr className="border-b border-neutral-50">
      <td className="py-3 text-sm text-neutral-600">{label}</td>
      {results?.map((r) => (
        <td 
          key={r.algorithm} 
          className={`py-3 text-sm text-right font-mono ${
            getBest && r.algorithm === bestAlg ? 'text-green-600 font-semibold' : 'text-neutral-900'
          }`}
        >
          {getValue(r)}
        </td>
      ))}
    </tr>
  );
}

export default ComparisonDashboard;
