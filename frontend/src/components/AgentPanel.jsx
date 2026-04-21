import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * Agent Panel - Shows algorithm selection and learning content
 */
function AgentPanel({ graph, isRunning, onRunAlgorithm, selectedAlgorithm, onAlgorithmSelect }) {
  const [selectedGoal, setSelectedGoal] = useState(selectedAlgorithm || null);

  // Sync with external selected algorithm
  useEffect(() => {
    if (selectedAlgorithm && selectedAlgorithm !== selectedGoal) {
      // Map algorithm key to goal id
      const goalId = selectedAlgorithm === 'connectedComponents' ? 'connected-components' : selectedAlgorithm;
      setSelectedGoal(goalId);
    }
  }, [selectedAlgorithm]);

  const goals = [
    { id: 'bfs', label: 'BFS', icon: '🔍', algorithm: 'bfs' },
    { id: 'dfs', label: 'DFS', icon: '🔎', algorithm: 'dfs' },
    { id: 'connected-components', label: 'Connected Components', icon: '🔗', algorithm: 'connectedComponents' },
  ];

  const handleGoalChange = (goalId) => {
    setSelectedGoal(goalId);
    // Notify parent of algorithm selection
    if (onAlgorithmSelect) {
      const goal = goals.find(g => g.id === goalId);
      if (goal) {
        onAlgorithmSelect(goal.algorithm);
      }
    }
  };

  const handleExecute = () => {
    if (!selectedGoal || !graph) return;
    const goal = goals.find(g => g.id === selectedGoal);
    if (goal) {
      onRunAlgorithm(goal.algorithm, graph);
    }
  };

  return (
    <div className="space-y-2">
      {/* Goal Selector */}
      <div className="card">
        <h3 className="text-sm font-semibold text-neutral-900 mb-2">
          What do you want to do?
        </h3>

        <div className="space-y-1.5">
          {goals.map((goal) => (
            <motion.button
              key={goal.id}
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              onClick={() => handleGoalChange(goal.id)}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left transition-colors ${
                selectedGoal === goal.id
                  ? 'bg-neutral-900 text-white'
                  : 'bg-neutral-50 text-neutral-700 hover:bg-neutral-100'
              }`}
            >
              <span className="text-lg">{goal.icon}</span>
              <span className="text-sm font-medium">{goal.label}</span>
            </motion.button>
          ))}
        </div>

        {/* Execute button */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleExecute}
          disabled={!selectedGoal || !graph || isRunning}
          className="btn btn-primary w-full mt-3"
        >
          {isRunning ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              Running...
            </span>
          ) : selectedGoal ? (
            `Run ${goals.find(g => g.id === selectedGoal)?.label || selectedGoal}`
          ) : (
            'Select an algorithm'
          )}
        </motion.button>
      </div>

      {/* Current Graph Info */}
      {graph && (
        <div className="card">
          <h3 className="text-sm font-semibold text-neutral-800 mb-2 tracking-tight">
            Current Graph
          </h3>
          
          <div className="space-y-1 text-sm">
            <div className="flex justify-between text-neutral-600">
              <span>Nodes</span>
              <span className="font-mono text-neutral-800 bg-neutral-100 px-2 py-0.5 rounded-md text-xs">{graph.nodes?.length || 0}</span>
            </div>
            <div className="flex justify-between text-neutral-600">
              <span>Edges</span>
              <span className="font-mono text-neutral-800 bg-neutral-100 px-2 py-0.5 rounded-md text-xs">{graph.edges?.length || 0}</span>
            </div>
          </div>

          {/* Node list */}
          <div className="mt-2 pt-2 border-t border-neutral-100">
            <div className="text-xs text-neutral-500 mb-2 font-medium">Nodes</div>
            <div className="flex flex-wrap gap-1.5">
              {graph.nodes?.map((node) => (
                <span
                  key={node.id}
                  className="px-2 py-1 bg-neutral-100 rounded-lg text-xs font-mono text-neutral-700"
                >
                  {node.label}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

export default AgentPanel;
