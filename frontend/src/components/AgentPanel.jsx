import { useState, useEffect } from 'react';

/**
 * Agent Panel — Algorithm selector, execution trigger, and active graph node list
 */
function AgentPanel({ graph, isRunning, onRunAlgorithm, selectedAlgorithm, onAlgorithmSelect }) {
  const [selectedGoal, setSelectedGoal] = useState(selectedAlgorithm || null);

  useEffect(() => {
    if (selectedAlgorithm && selectedAlgorithm !== selectedGoal) {
      const goalId = selectedAlgorithm === 'connectedComponents' ? 'connected-components' : selectedAlgorithm;
      setSelectedGoal(goalId);
    }
  }, [selectedAlgorithm]);

  const goals = [
    {
      id: 'bfs',
      label: 'Breadth-First Search',
      shortLabel: 'BFS',
      algorithm: 'bfs',
      complexity: 'O(V + E)',
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
          <circle cx="12" cy="5" r="2" />
          <circle cx="6" cy="13" r="2" />
          <circle cx="18" cy="13" r="2" />
          <path strokeLinecap="round" d="M10.5 6.5l-3 5M13.5 6.5l3 5M5 19h14" />
        </svg>
      ),
    },
    {
      id: 'dfs',
      label: 'Depth-First Search',
      shortLabel: 'DFS',
      algorithm: 'dfs',
      complexity: 'O(V + E)',
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
          <circle cx="7" cy="5" r="2" />
          <circle cx="11" cy="12" r="2" />
          <circle cx="16" cy="19" r="2" />
          <path strokeLinecap="round" d="M8 6.8l2 3.4M12 13.8l2.8 3.6" />
        </svg>
      ),
    },
    {
      id: 'connected-components',
      label: 'Connected Components',
      shortLabel: 'Components',
      algorithm: 'connectedComponents',
      complexity: 'O(V + E)',
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
          <circle cx="6.5" cy="8.5" r="2.2" />
          <circle cx="11.5" cy="15.5" r="2.2" />
          <circle cx="18" cy="8.5" r="2.2" />
          <path strokeLinecap="round" d="M7.8 10.3l2.4 3.4" />
        </svg>
      ),
    },
  ];

  const handleGoalChange = (goalId) => {
    setSelectedGoal(goalId);
    if (onAlgorithmSelect) {
      const goal = goals.find((g) => g.id === goalId);
      if (goal) {
        onAlgorithmSelect(goal.algorithm);
      }
    }
  };

  const handleExecute = () => {
    if (!selectedGoal || !graph) return;
    const goal = goals.find((g) => g.id === selectedGoal);
    if (goal) {
      onRunAlgorithm(goal.algorithm, graph);
    }
  };

  const activeGoal = goals.find((g) => g.id === selectedGoal);

  return (
    <div className="card overflow-hidden divide-y divide-neutral-200/80">
      {/* Execution Selector */}
      <div className="p-3.5 space-y-3">
        <div className="text-[11px] font-medium uppercase tracking-wider text-neutral-500">
          Run Algorithm
        </div>

        <div className="space-y-1">
          {goals.map((goal) => {
            const isSelected = selectedGoal === goal.id;
            return (
              <button
                key={goal.id}
                type="button"
                onClick={() => handleGoalChange(goal.id)}
                className={`w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-lg text-left border transition-colors ${
                  isSelected
                    ? 'bg-neutral-900 text-white border-neutral-900'
                    : 'bg-neutral-50/70 text-neutral-700 border-neutral-200/70 hover:bg-neutral-100'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <span className={isSelected ? 'text-white' : 'text-neutral-500'}>{goal.icon}</span>
                  <span className="text-[13px] font-medium truncate">{goal.label}</span>
                </span>
                <span
                  className={`text-[10px] font-mono shrink-0 ${
                    isSelected ? 'text-neutral-300' : 'text-neutral-400'
                  }`}
                >
                  {goal.complexity}
                </span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={handleExecute}
          disabled={!selectedGoal || !graph || isRunning}
          className="btn btn-primary w-full"
        >
          {isRunning ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="animate-spin h-3.5 w-3.5" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                />
              </svg>
              Executing...
            </span>
          ) : activeGoal ? (
            `Run ${activeGoal.shortLabel}`
          ) : (
            'Select an algorithm'
          )}
        </button>
      </div>

      {/* Graph Inventory */}
      {graph && (
        <div className="p-3.5 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium uppercase tracking-wider text-neutral-500">
              Active Graph
            </span>
            <span className="text-xs font-mono tabular-nums text-neutral-500">
              {graph.nodes?.length || 0}V · {graph.edges?.length || 0}E
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {graph.nodes?.map((node) => (
              <span
                key={node.id}
                className="px-2 py-0.5 bg-neutral-100 border border-neutral-200/70 rounded text-xs font-mono tabular-nums text-neutral-700"
              >
                {node.label}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default AgentPanel;
