import { useState } from 'react';
import { NODE_NOTATION, getNodeLabel, parseNodeIndex, getInputRange } from '../hooks/useGraph';

/**
 * Graph Builder — Unified inspector for Graph input, Tree builder, indexing, and properties
 */
function GraphBuilder({ graph, onGraphChange, analysis, nodeNotation, onNotationChange }) {
  const [builderMode, setBuilderMode] = useState('graph'); // 'graph' | 'tree'
  const [isWeighted, setIsWeighted] = useState(true);
  const [isDirected, setIsDirected] = useState(false);
  const [textInput, setTextInput] = useState('');
  const [inputError, setInputError] = useState('');

  // Tree builder state
  const [treeInput, setTreeInput] = useState('');
  const [treeInputError, setTreeInputError] = useState('');
  const [treeRootNode, setTreeRootNode] = useState(0);
  const [treeWeighted, setTreeWeighted] = useState(false);
  const [treeDirected, setTreeDirected] = useState(false);
  const [availableTreeNodes, setAvailableTreeNodes] = useState([]);

  const currentNotation = nodeNotation || NODE_NOTATION.ZERO_BASED;

  const handleTextInputSubmit = () => {
    setInputError('');

    const lines = textInput.trim().split('\n').filter((line) => line.trim());
    if (lines.length === 0) {
      setInputError('Please enter input');
      return;
    }

    const numNodes = parseInt(lines[0].trim(), 10);
    if (isNaN(numNodes) || numNodes < 1) {
      setInputError('First line must be a valid number of nodes');
      return;
    }

    const range = getInputRange(numNodes, currentNotation);
    const nodes = Array.from({ length: numNodes }, (_, i) => ({
      id: i,
      label: getNodeLabel(i, currentNotation),
    }));

    const edges = [];
    for (let i = 1; i < lines.length; i++) {
      const parts = lines[i].trim().split(/\s+/);
      if (parts.length < 2) {
        setInputError(`Line ${i + 1}: Invalid edge format. Use "x y" or "x y weight"`);
        return;
      }

      const sourceInput = parseInt(parts[0], 10);
      const targetInput = parseInt(parts[1], 10);
      const weight = parts.length > 2 ? parseInt(parts[2], 10) : 1;

      if (isNaN(sourceInput) || isNaN(targetInput)) {
        setInputError(`Line ${i + 1}: Invalid node numbers`);
        return;
      }

      if (
        sourceInput < range.min ||
        sourceInput > range.max ||
        targetInput < range.min ||
        targetInput > range.max
      ) {
        setInputError(`Line ${i + 1}: Node index out of range (${range.min} to ${range.max})`);
        return;
      }

      edges.push({
        source: parseNodeIndex(sourceInput, currentNotation),
        target: parseNodeIndex(targetInput, currentNotation),
        weight: isNaN(weight) ? 1 : weight,
      });
    }

    onGraphChange({
      nodes,
      edges,
      directed: isDirected,
      weighted: isWeighted,
      nodeNotation: currentNotation,
    });
    setTextInput('');
  };

  const handleTreeInputChange = (value) => {
    setTreeInput(value);
    setTreeInputError('');

    const lines = value.trim().split('\n').filter((line) => line.trim());
    if (lines.length > 0) {
      const numNodes = parseInt(lines[0].trim(), 10);
      if (!isNaN(numNodes) && numNodes > 0) {
        const nodes = Array.from({ length: numNodes }, (_, i) => ({
          id: i,
          label: getNodeLabel(i, currentNotation),
        }));
        setAvailableTreeNodes(nodes);
        if (treeRootNode >= numNodes) {
          setTreeRootNode(0);
        }
      } else {
        setAvailableTreeNodes([]);
      }
    } else {
      setAvailableTreeNodes([]);
    }
  };

  const handleTreeInputSubmit = () => {
    setTreeInputError('');

    const lines = treeInput.trim().split('\n').filter((line) => line.trim());
    if (lines.length === 0) {
      setTreeInputError('Please enter input');
      return;
    }

    const numNodes = parseInt(lines[0].trim(), 10);
    if (isNaN(numNodes) || numNodes < 1) {
      setTreeInputError('First line must be a valid number of nodes');
      return;
    }

    const range = getInputRange(numNodes, currentNotation);
    const nodes = Array.from({ length: numNodes }, (_, i) => ({
      id: i,
      label: getNodeLabel(i, currentNotation),
    }));

    const edges = [];
    for (let i = 1; i < lines.length; i++) {
      const parts = lines[i].trim().split(/\s+/);
      if (parts.length < 2) {
        setTreeInputError(`Line ${i + 1}: Invalid edge format. Use "x y" or "x y weight"`);
        return;
      }

      const sourceInput = parseInt(parts[0], 10);
      const targetInput = parseInt(parts[1], 10);
      const weight = parts.length > 2 ? parseInt(parts[2], 10) : 1;

      if (isNaN(sourceInput) || isNaN(targetInput)) {
        setTreeInputError(`Line ${i + 1}: Invalid node numbers`);
        return;
      }

      if (
        sourceInput < range.min ||
        sourceInput > range.max ||
        targetInput < range.min ||
        targetInput > range.max
      ) {
        setTreeInputError(`Line ${i + 1}: Node index out of range (${range.min} to ${range.max})`);
        return;
      }

      edges.push({
        source: parseNodeIndex(sourceInput, currentNotation),
        target: parseNodeIndex(targetInput, currentNotation),
        weight: isNaN(weight) ? 1 : weight,
      });
    }

    if (edges.length !== numNodes - 1) {
      setTreeInputError(
        `A tree with ${numNodes} nodes must have exactly ${numNodes - 1} edges. You provided ${edges.length} edges.`
      );
      return;
    }

    onGraphChange({
      nodes,
      edges,
      directed: treeDirected,
      weighted: treeWeighted,
      isTree: true,
      rootNode: treeRootNode,
      nodeNotation: currentNotation,
    });
    setTreeInput('');
    setAvailableTreeNodes([]);
  };

  const handleToggleWeighted = () => {
    const next = !isWeighted;
    setIsWeighted(next);
    if (graph) {
      onGraphChange({ ...graph, weighted: next });
    }
  };

  const handleToggleDirected = () => {
    const next = !isDirected;
    setIsDirected(next);
    if (graph) {
      onGraphChange({ ...graph, directed: next });
    }
  };

  return (
    <div className="card overflow-hidden divide-y divide-neutral-200/80">
      {/* Indexing Bar */}
      <div className="p-3.5">
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="text-[11px] font-medium uppercase tracking-wider text-neutral-500">
            Node Indexing
          </span>
          <span className="text-[11px] font-mono text-neutral-400">
            {currentNotation === NODE_NOTATION.ZERO_BASED ? '0..n-1' : '1..n'}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-1 p-0.5 bg-neutral-100 rounded-lg border border-neutral-200/60">
          <button
            type="button"
            onClick={() => onNotationChange && onNotationChange(NODE_NOTATION.ZERO_BASED)}
            className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors ${
              currentNotation === NODE_NOTATION.ZERO_BASED
                ? 'bg-white text-neutral-900 shadow-sm'
                : 'text-neutral-500 hover:text-neutral-800'
            }`}
          >
            0-Based
          </button>
          <button
            type="button"
            onClick={() => onNotationChange && onNotationChange(NODE_NOTATION.ONE_BASED)}
            className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors ${
              currentNotation === NODE_NOTATION.ONE_BASED
                ? 'bg-white text-neutral-900 shadow-sm'
                : 'text-neutral-500 hover:text-neutral-800'
            }`}
          >
            1-Based
          </button>
        </div>
      </div>

      {/* Mode Switcher + Input Editor */}
      <div className="p-3.5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-medium uppercase tracking-wider text-neutral-500">
            Structure Input
          </span>
          <div className="inline-flex p-0.5 bg-neutral-100 rounded-lg border border-neutral-200/60">
            <button
              type="button"
              onClick={() => setBuilderMode('graph')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                builderMode === 'graph'
                  ? 'bg-white text-neutral-900 shadow-sm'
                  : 'text-neutral-500 hover:text-neutral-800'
              }`}
            >
              Graph
            </button>
            <button
              type="button"
              onClick={() => setBuilderMode('tree')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                builderMode === 'tree'
                  ? 'bg-white text-neutral-900 shadow-sm'
                  : 'text-neutral-500 hover:text-neutral-800'
              }`}
            >
              Tree
            </button>
          </div>
        </div>

        {builderMode === 'graph' ? (
          <div className="space-y-2.5">
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={isWeighted}
                  onChange={handleToggleWeighted}
                  className="w-3.5 h-3.5 rounded border-neutral-300 text-neutral-900 focus:ring-neutral-500"
                />
                <span className="text-xs font-medium text-neutral-700">Weighted</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={isDirected}
                  onChange={handleToggleDirected}
                  className="w-3.5 h-3.5 rounded border-neutral-300 text-neutral-900 focus:ring-neutral-500"
                />
                <span className="text-xs font-medium text-neutral-700">Directed</span>
              </label>
            </div>

            <div className="text-[11px] text-neutral-500 leading-relaxed bg-neutral-50 border border-neutral-200/70 rounded-lg px-2.5 py-2">
              <div className="font-medium text-neutral-700 mb-0.5">Edge list syntax</div>
              <div>Line 1: node count</div>
              <div>
                Edges:{' '}
                <code className="font-mono text-[#0071e3]">
                  {isWeighted ? 'u v weight' : 'u v'}
                </code>{' '}
                <span className="text-neutral-400">
                  ({currentNotation === NODE_NOTATION.ONE_BASED ? '1..n' : '0..n-1'})
                </span>
              </div>
            </div>

            <textarea
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              placeholder={
                currentNotation === NODE_NOTATION.ONE_BASED
                  ? isWeighted
                    ? `5\n1 2 4\n2 3 3\n3 4 2\n4 5 5\n5 1 1`
                    : `5\n1 2\n2 3\n3 4\n4 5\n5 1`
                  : isWeighted
                  ? `5\n0 1 4\n1 2 3\n2 3 2\n3 4 5\n4 0 1`
                  : `5\n0 1\n1 2\n2 3\n3 4\n4 0`
              }
              className="w-full h-36 px-3 py-2.5 text-xs font-mono bg-neutral-50/60 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-neutral-900/10 focus:border-neutral-400 resize-none placeholder:text-neutral-400 transition-colors"
            />

            {inputError && (
              <div className="text-xs text-[#ff3b30] bg-red-50/70 px-3 py-2 rounded-lg border border-red-200/70">
                {inputError}
              </div>
            )}

            <button
              type="button"
              onClick={handleTextInputSubmit}
              className="btn btn-primary w-full"
            >
              Build Graph
            </button>
          </div>
        ) : (
          <div className="space-y-2.5">
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={treeWeighted}
                  onChange={() => setTreeWeighted(!treeWeighted)}
                  className="w-3.5 h-3.5 rounded border-neutral-300 text-neutral-900 focus:ring-neutral-500"
                />
                <span className="text-xs font-medium text-neutral-700">Weighted</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={treeDirected}
                  onChange={() => setTreeDirected(!treeDirected)}
                  className="w-3.5 h-3.5 rounded border-neutral-300 text-neutral-900 focus:ring-neutral-500"
                />
                <span className="text-xs font-medium text-neutral-700">Directed</span>
              </label>
            </div>

            <div className="text-[11px] text-neutral-500 leading-relaxed bg-neutral-50 border border-neutral-200/70 rounded-lg px-2.5 py-2">
              <div className="font-medium text-neutral-700 mb-0.5">Tree constraint</div>
              <div>
                Requires <code className="font-mono text-[#34c759]">n - 1</code> edges as{' '}
                <code className="font-mono text-[#0071e3]">
                  {treeWeighted ? 'u v weight' : 'u v'}
                </code>
              </div>
            </div>

            <textarea
              value={treeInput}
              onChange={(e) => handleTreeInputChange(e.target.value)}
              placeholder={
                currentNotation === NODE_NOTATION.ONE_BASED
                  ? treeWeighted
                    ? `7\n1 2 3\n1 3 5\n2 4 2\n2 5 4\n3 6 1\n3 7 6`
                    : `7\n1 2\n1 3\n2 4\n2 5\n3 6\n3 7`
                  : treeWeighted
                  ? `7\n0 1 3\n0 2 5\n1 3 2\n1 4 4\n2 5 1\n2 6 6`
                  : `7\n0 1\n0 2\n1 3\n1 4\n2 5\n2 6`
              }
              className="w-full h-36 px-3 py-2.5 text-xs font-mono bg-neutral-50/60 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-neutral-900/10 focus:border-neutral-400 resize-none placeholder:text-neutral-400 transition-colors"
            />

            {availableTreeNodes.length > 0 && (
              <div className="pt-1">
                <div className="flex items-center justify-between text-[11px] text-neutral-500 mb-1.5">
                  <span>Root Node</span>
                  <span className="font-mono font-medium text-[#34c759]">
                    {availableTreeNodes.find((n) => n.id === treeRootNode)?.label || '0'}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1">
                  {availableTreeNodes.map((node) => (
                    <button
                      key={node.id}
                      type="button"
                      onClick={() => setTreeRootNode(node.id)}
                      className={`w-7 h-7 text-xs font-mono rounded-md border transition-colors ${
                        treeRootNode === node.id
                          ? 'bg-neutral-900 text-white border-neutral-900'
                          : 'bg-neutral-50 text-neutral-700 border-neutral-200 hover:bg-neutral-100'
                      }`}
                    >
                      {node.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {treeInputError && (
              <div className="text-xs text-[#ff3b30] bg-red-50/70 px-3 py-2 rounded-lg border border-red-200/70">
                {treeInputError}
              </div>
            )}

            <button
              type="button"
              onClick={handleTreeInputSubmit}
              className="btn btn-primary w-full"
            >
              Build Tree
            </button>
          </div>
        )}
      </div>

      {/* Live Graph Properties Spec Sheet */}
      {analysis && (
        <div className="p-3.5">
          <div className="text-[11px] font-medium uppercase tracking-wider text-neutral-500 mb-2">
            Properties
          </div>
          <dl className="divide-y divide-neutral-100 text-xs">
            <PropertyRow label="Nodes / Edges" value={`${analysis.nodeCount} / ${analysis.edgeCount}`} mono />
            <PropertyRow
              label="Mode"
              value={`${analysis.directed ? 'Directed' : 'Undirected'} · ${analysis.weighted ? 'Weighted' : 'Unweighted'}`}
            />
            <PropertyRow
              label="Density"
              value={`${(analysis.density * 100).toFixed(1)}% (${analysis.densityClass})`}
              mono
            />
            <PropertyRow
              label="Connected"
              value={analysis.isConnected ? 'Yes' : 'No'}
              status={analysis.isConnected ? 'success' : 'warning'}
            />
            <PropertyRow label="Cycle" value={analysis.hasCycle ? 'Present' : 'None'} />
            <PropertyRow label="Bipartite" value={analysis.isBipartite ? 'Yes' : 'No'} />
            {analysis.hasNegativeEdges && (
              <PropertyRow label="Negative Edges" value="Yes" status="warning" />
            )}
            {analysis.isDAG && <PropertyRow label="DAG" value="Yes" status="success" />}
          </dl>
        </div>
      )}
    </div>
  );
}

function PropertyRow({ label, value, status, mono = false }) {
  const statusColors = {
    success: 'text-[#34c759]',
    warning: 'text-[#ff9f0a]',
    error: 'text-[#ff3b30]',
  };

  return (
    <div className="flex justify-between items-center py-1.5 gap-2">
      <dt className="text-neutral-500">{label}</dt>
      <dd
        className={`font-medium tabular-nums text-right ${
          mono ? 'font-mono' : ''
        } ${status ? statusColors[status] : 'text-neutral-800'}`}
      >
        {value}
      </dd>
    </div>
  );
}

export default GraphBuilder;
