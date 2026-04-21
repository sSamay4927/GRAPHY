import { useState } from 'react';
import { motion } from 'framer-motion';
import { NODE_NOTATION, getNodeLabel, parseNodeIndex, getInputRange } from '../hooks/useGraph';

/**
 * Graph Builder component for creating and editing graphs
 */
function GraphBuilder({ graph, onGraphChange, analysis, nodeNotation, onNotationChange }) {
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
  
  // Current notation (default to ZERO_BASED)
  const currentNotation = nodeNotation || NODE_NOTATION.ZERO_BASED;

  /**
   * Parse text input in format:
   * Line 1: number of nodes
   * Following lines: edges as "x y" or "x y weight"
   * For 1-based: input uses 1-n, for 0-based: input uses 0-(n-1)
   */
  const handleTextInputSubmit = () => {
    setInputError('');
    
    const lines = textInput.trim().split('\n').filter(line => line.trim());
    if (lines.length === 0) {
      setInputError('Please enter input');
      return;
    }

    // Parse number of nodes from first line
    const numNodes = parseInt(lines[0].trim());
    if (isNaN(numNodes) || numNodes < 1) {
      setInputError('First line must be a valid number of nodes');
      return;
    }

    // Get valid input range based on notation
    const range = getInputRange(numNodes, currentNotation);

    // Create nodes (0-indexed internally) with current notation labels
    const nodes = [];
    for (let i = 0; i < numNodes; i++) {
      nodes.push({
        id: i,
        label: getNodeLabel(i, currentNotation),
      });
    }

    // Parse edges from remaining lines
    const edges = [];
    for (let i = 1; i < lines.length; i++) {
      const parts = lines[i].trim().split(/\s+/);
      if (parts.length < 2) {
        setInputError(`Line ${i + 1}: Invalid edge format. Use "x y" or "x y weight"`);
        return;
      }

      const sourceInput = parseInt(parts[0]);
      const targetInput = parseInt(parts[1]);
      const weight = parts.length > 2 ? parseInt(parts[2]) : 1;

      if (isNaN(sourceInput) || isNaN(targetInput)) {
        setInputError(`Line ${i + 1}: Invalid node numbers`);
        return;
      }

      // Validate input is within valid range for notation
      if (sourceInput < range.min || sourceInput > range.max || targetInput < range.min || targetInput > range.max) {
        setInputError(`Line ${i + 1}: Node index out of range (${range.min} to ${range.max})`);
        return;
      }

      // Convert to internal 0-based indices
      const source = parseNodeIndex(sourceInput, currentNotation);
      const target = parseNodeIndex(targetInput, currentNotation);

      edges.push({ source, target, weight: isNaN(weight) ? 1 : weight });
    }

    // Create the graph with current notation
    const newGraph = {
      nodes,
      edges,
      directed: isDirected,
      weighted: isWeighted,
      nodeNotation: currentNotation,
    };

    onGraphChange(newGraph);
    setTextInput('');
  };

  /**
   * Parse tree input and update available nodes for root selection
   */
  const handleTreeInputChange = (value) => {
    setTreeInput(value);
    setTreeInputError('');
    
    // Parse to get available nodes for root selection
    const lines = value.trim().split('\n').filter(line => line.trim());
    if (lines.length > 0) {
      const numNodes = parseInt(lines[0].trim());
      if (!isNaN(numNodes) && numNodes > 0) {
        const nodes = Array.from({ length: numNodes }, (_, i) => ({
          id: i,
          label: getNodeLabel(i, currentNotation),
        }));
        setAvailableTreeNodes(nodes);
        // Reset root if out of range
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

  /**
   * Parse tree text input and build the tree
   */
  const handleTreeInputSubmit = () => {
    setTreeInputError('');
    
    const lines = treeInput.trim().split('\n').filter(line => line.trim());
    if (lines.length === 0) {
      setTreeInputError('Please enter input');
      return;
    }

    // Parse number of nodes from first line
    const numNodes = parseInt(lines[0].trim());
    if (isNaN(numNodes) || numNodes < 1) {
      setTreeInputError('First line must be a valid number of nodes');
      return;
    }

    // Get valid input range based on notation
    const range = getInputRange(numNodes, currentNotation);

    // Create nodes (0-indexed internally) with current notation labels
    const nodes = [];
    for (let i = 0; i < numNodes; i++) {
      nodes.push({
        id: i,
        label: getNodeLabel(i, currentNotation),
      });
    }

    // Parse edges from remaining lines
    const edges = [];
    for (let i = 1; i < lines.length; i++) {
      const parts = lines[i].trim().split(/\s+/);
      if (parts.length < 2) {
        setTreeInputError(`Line ${i + 1}: Invalid edge format. Use "x y" or "x y weight"`);
        return;
      }

      const sourceInput = parseInt(parts[0]);
      const targetInput = parseInt(parts[1]);
      const weight = parts.length > 2 ? parseInt(parts[2]) : 1;

      if (isNaN(sourceInput) || isNaN(targetInput)) {
        setTreeInputError(`Line ${i + 1}: Invalid node numbers`);
        return;
      }

      // Validate input is within valid range for notation
      if (sourceInput < range.min || sourceInput > range.max || targetInput < range.min || targetInput > range.max) {
        setTreeInputError(`Line ${i + 1}: Node index out of range (${range.min} to ${range.max})`);
        return;
      }

      // Convert to internal 0-based indices
      const source = parseNodeIndex(sourceInput, currentNotation);
      const target = parseNodeIndex(targetInput, currentNotation);

      edges.push({ source, target, weight: isNaN(weight) ? 1 : weight });
    }

    // Validate it's a valid tree (n-1 edges for n nodes, connected, no cycles)
    if (edges.length !== numNodes - 1) {
      setTreeInputError(`A tree with ${numNodes} nodes must have exactly ${numNodes - 1} edges. You provided ${edges.length} edges.`);
      return;
    }

    // Create the tree graph with root info and notation
    const newGraph = {
      nodes,
      edges,
      directed: treeDirected,
      weighted: treeWeighted,
      isTree: true,
      rootNode: treeRootNode,
      nodeNotation: currentNotation,
    };

    onGraphChange(newGraph);
    setTreeInput('');
    setAvailableTreeNodes([]);
  };

  const handleToggleWeighted = () => {
    setIsWeighted(!isWeighted);
    if (graph) {
      onGraphChange({ ...graph, weighted: !isWeighted });
    }
  };

  const handleToggleDirected = () => {
    setIsDirected(!isDirected);
    if (graph) {
      onGraphChange({ ...graph, directed: !isDirected });
    }
  };

  return (
    <div className="flex-1 flex flex-col gap-2 min-h-0">
      {/* Node Notation Toggle */}
      <div className="card">
        <h3 className="text-sm font-semibold text-neutral-800 mb-2 tracking-tight flex items-center gap-2">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14" />
          </svg>
          Node Indexing
        </h3>
        <div className="flex gap-2">
          <button
            onClick={() => onNotationChange && onNotationChange(NODE_NOTATION.ZERO_BASED)}
            className={`flex-1 px-3 py-2 text-xs font-medium rounded-lg transition-all ${
              currentNotation === NODE_NOTATION.ZERO_BASED
                ? 'bg-neutral-900 text-white'
                : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
            }`}
          >
            0-Based
          </button>
          <button
            onClick={() => onNotationChange && onNotationChange(NODE_NOTATION.ONE_BASED)}
            className={`flex-1 px-3 py-2 text-xs font-medium rounded-lg transition-all ${
              currentNotation === NODE_NOTATION.ONE_BASED
                ? 'bg-neutral-900 text-white'
                : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
            }`}
          >
            1-Based
          </button>
        </div>
        <p className="text-xs text-neutral-400 mt-2">
          {currentNotation === NODE_NOTATION.ZERO_BASED && 'Input: 0 to n-1 (e.g., 5 nodes → 0, 1, 2, 3, 4)'}
          {currentNotation === NODE_NOTATION.ONE_BASED && 'Input: 1 to n (e.g., 5 nodes → 1, 2, 3, 4, 5)'}
        </p>
      </div>

      {/* Graph Input */}
      <div className="card">
        <h3 className="text-sm font-semibold text-neutral-800 mb-2 tracking-tight">
          Input Graph
        </h3>

        <div className="space-y-2">
          {/* Options - moved to top for dynamic format hint */}
          <div className="flex gap-4">
            <label className="flex items-center gap-2.5 cursor-pointer group">
              <input
                type="checkbox"
                checked={isWeighted}
                onChange={handleToggleWeighted}
                className="w-4 h-4 rounded-md border-neutral-300 text-neutral-900 focus:ring-neutral-500 focus:ring-offset-0"
              />
              <span className="text-sm text-neutral-600 group-hover:text-neutral-800 transition-colors">Weighted</span>
            </label>

            <label className="flex items-center gap-2.5 cursor-pointer group">
              <input
                type="checkbox"
                checked={isDirected}
                onChange={handleToggleDirected}
                className="w-4 h-4 rounded-md border-neutral-300 text-neutral-900 focus:ring-neutral-500 focus:ring-offset-0"
              />
              <span className="text-sm text-neutral-600 group-hover:text-neutral-800 transition-colors">Directed</span>
            </label>
          </div>

          <div className="text-xs text-neutral-500 leading-relaxed bg-neutral-50 rounded-xl p-3">
            <span className="block font-medium text-neutral-600 mb-1">Format</span>
            First line: number of nodes<br />
            {isWeighted ? (
              <>
                Following lines: <span className="font-mono text-blue-600">x y z</span> (edge from node x to node y with weight z)<br />
              </>
            ) : (
              <>
                Following lines: <span className="font-mono text-blue-600">x y</span> (edge from node x to node y)<br />
              </>
            )}
            <span className="text-neutral-400">
              ({currentNotation === NODE_NOTATION.ONE_BASED ? '1-indexed nodes: 1 to n' : '0-indexed nodes: 0 to n-1'})
            </span>
          </div>

          <textarea
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            placeholder={
              currentNotation === NODE_NOTATION.ONE_BASED
                ? (isWeighted ? `5\n1 2 4\n2 3 3\n3 4 2\n4 5 5\n5 1 1` : `5\n1 2\n2 3\n3 4\n4 5\n5 1`)
                : (isWeighted ? `5\n0 1 4\n1 2 3\n2 3 2\n3 4 5\n4 0 1` : `5\n0 1\n1 2\n2 3\n3 4\n4 0`)
            }
            className="w-full h-32 px-4 py-3 text-sm font-mono bg-neutral-50/50 border border-neutral-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-neutral-900/10 focus:border-neutral-400 resize-none placeholder:text-neutral-400 transition-all"
          />

          {inputError && (
            <div className="text-xs text-red-600 bg-red-50 px-4 py-2.5 rounded-xl border border-red-100">
              {inputError}
            </div>
          )}

          <motion.button
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
            onClick={handleTextInputSubmit}
            className="btn btn-primary w-full"
          >
            Build Graph
          </motion.button>
        </div>
      </div>

      {/* Tree Builder */}
      <div className="card">
        <h3 className="text-sm font-semibold text-neutral-800 mb-2 tracking-tight flex items-center gap-2">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" />
          </svg>
          Tree Builder
        </h3>

        <div className="space-y-2">
          {/* Tree options - moved to top for dynamic format hint */}
          <div className="flex gap-4">
            <label className="flex items-center gap-2.5 cursor-pointer group">
              <input
                type="checkbox"
                checked={treeWeighted}
                onChange={() => setTreeWeighted(!treeWeighted)}
                className="w-4 h-4 rounded-md border-neutral-300 text-emerald-600 focus:ring-emerald-500 focus:ring-offset-0"
              />
              <span className="text-sm text-neutral-600 group-hover:text-neutral-800 transition-colors">Weighted</span>
            </label>

            <label className="flex items-center gap-2.5 cursor-pointer group">
              <input
                type="checkbox"
                checked={treeDirected}
                onChange={() => setTreeDirected(!treeDirected)}
                className="w-4 h-4 rounded-md border-neutral-300 text-emerald-600 focus:ring-emerald-500 focus:ring-offset-0"
              />
              <span className="text-sm text-neutral-600 group-hover:text-neutral-800 transition-colors">Directed</span>
            </label>
          </div>

          <div className="text-xs text-neutral-500 leading-relaxed bg-emerald-50 rounded-xl p-3">
            <span className="block font-medium text-emerald-700 mb-1">Tree Format</span>
            First line: number of nodes<br />
            {treeWeighted ? (
              <>
                Following lines: <span className="font-mono text-emerald-700">x y z</span> (edge from node x to node y with weight z)<br />
              </>
            ) : (
              <>
                Following lines: <span className="font-mono text-emerald-700">x y</span> (edge from node x to node y)<br />
              </>
            )}
            <span className="text-emerald-600">
              A tree with n nodes needs exactly n-1 edges
              ({currentNotation === NODE_NOTATION.ONE_BASED ? '1-indexed' : '0-indexed'})
            </span>
          </div>

          <textarea
            value={treeInput}
            onChange={(e) => handleTreeInputChange(e.target.value)}
            placeholder={
              currentNotation === NODE_NOTATION.ONE_BASED
                ? (treeWeighted ? `7\n1 2 3\n1 3 5\n2 4 2\n2 5 4\n3 6 1\n3 7 6` : `7\n1 2\n1 3\n2 4\n2 5\n3 6\n3 7`)
                : (treeWeighted ? `7\n0 1 3\n0 2 5\n1 3 2\n1 4 4\n2 5 1\n2 6 6` : `7\n0 1\n0 2\n1 3\n1 4\n2 5\n2 6`)
            }
            className="w-full h-32 px-4 py-3 text-sm font-mono bg-neutral-50/50 border border-neutral-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 resize-none placeholder:text-neutral-400 transition-all"
          />

          {/* Root node selection - only show when nodes are available */}
          {availableTreeNodes.length > 0 && (
            <div>
              <label className="text-xs text-neutral-500 mb-2 block">Select Root Node (will be at top)</label>
              <div className="flex flex-wrap gap-1.5">
                {availableTreeNodes.map((node) => (
                  <button
                    key={node.id}
                    onClick={() => setTreeRootNode(node.id)}
                    className={`w-8 h-8 text-xs font-mono rounded-lg transition-all ${
                      treeRootNode === node.id
                        ? 'bg-emerald-600 text-white ring-2 ring-emerald-600 ring-offset-2'
                        : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
                    }`}
                  >
                    {node.label}
                  </button>
                ))}
              </div>
              <p className="text-xs text-emerald-600 mt-2">
                Root: <span className="font-semibold">{availableTreeNodes.find(n => n.id === treeRootNode)?.label || '0'}</span> (will be displayed at the top)
              </p>
            </div>
          )}

          {treeInputError && (
            <div className="text-xs text-red-600 bg-red-50 px-4 py-2.5 rounded-xl border border-red-100">
              {treeInputError}
            </div>
          )}

          <motion.button
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
            onClick={handleTreeInputSubmit}
            className="btn btn-primary w-full bg-emerald-600 hover:bg-emerald-700"
          >
            <span className="flex items-center justify-center gap-2">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              Build Tree
            </span>
          </motion.button>
        </div>
      </div>

      {/* Graph Analysis */}
      {analysis && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="card flex-1 min-h-0"
        >
          <h3 className="text-sm font-semibold text-neutral-800 mb-2 tracking-tight">
            Graph Properties
          </h3>

          <div className="space-y-1">
            <PropertyRow label="Nodes" value={analysis.nodeCount} />
            <PropertyRow label="Edges" value={analysis.edgeCount} />
            <PropertyRow 
              label="Type" 
              value={`${analysis.directed ? 'Directed' : 'Undirected'}, ${analysis.weighted ? 'Weighted' : 'Unweighted'}`} 
            />
            <PropertyRow 
              label="Density" 
              value={`${(analysis.density * 100).toFixed(1)}% (${analysis.densityClass})`} 
            />
            <PropertyRow 
              label="Connected" 
              value={analysis.isConnected ? 'Yes' : 'No'} 
              status={analysis.isConnected ? 'success' : 'warning'}
            />
            <PropertyRow 
              label="Has Cycle" 
              value={analysis.hasCycle ? 'Yes' : 'No'} 
            />
            <PropertyRow 
              label="Bipartite" 
              value={analysis.isBipartite ? 'Yes' : 'No'} 
            />
            {analysis.hasNegativeEdges && (
              <PropertyRow 
                label="Negative Edges" 
                value="Yes" 
                status="warning"
              />
            )}
            {analysis.isDAG && (
              <PropertyRow 
                label="DAG" 
                value="Yes" 
                status="success"
              />
            )}
          </div>
        </motion.div>
      )}
    </div>
  );
}

/**
 * Property row component
 */
function PropertyRow({ label, value, status }) {
  const statusColors = {
    success: 'text-emerald-600',
    warning: 'text-amber-600',
    error: 'text-red-600',
  };

  return (
    <div className="flex justify-between items-center py-0.5">
      <span className="text-sm text-neutral-500">{label}</span>
      <span className={`text-sm font-medium ${status ? statusColors[status] : 'text-neutral-800'}`}>
        {value}
      </span>
    </div>
  );
}

export default GraphBuilder;
