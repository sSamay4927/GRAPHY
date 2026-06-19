import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const algorithmData = {
  bfs: {
    name: 'Breadth-First Search (BFS)',
    category: 'Traversal',
    description:
      'Explores all neighbors at the current depth before moving to nodes at the next depth level. Uses a queue data structure.',
    complexity: 'O(V + E)',
    spaceComplexity: 'O(V)',
    useCases: [
      'Finding shortest path in unweighted graphs',
      'Level-order traversal of trees',
      'Finding all nodes within one connected component',
      'Web crawling and social network analysis',
      'GPS navigation systems',
    ],
    steps: [
      'Start from the source node and mark it as visited',
      'Add the source node to the queue',
      'While queue is not empty: dequeue a node',
      'Visit all unvisited neighbors of the dequeued node',
      'Mark each neighbor as visited and enqueue them',
      'Repeat until queue is empty',
    ],
    pseudoCode: `BFS(graph, start):
  queue ← [start]
  visited ← {start}
  
  while queue is not empty:
    node ← queue.dequeue()
    process(node)
    
    for each neighbor of node:
      if neighbor not in visited:
        visited.add(neighbor)
        queue.enqueue(neighbor)`,
  },
  dfs: {
    name: 'Depth-First Search (DFS)',
    category: 'Traversal',
    description:
      'Explores as far as possible along each branch before backtracking. Uses a stack (or recursion).',
    complexity: 'O(V + E)',
    spaceComplexity: 'O(V)',
    useCases: [
      'Detecting cycles in graphs',
      'Topological sorting',
      'Finding strongly connected components',
      'Maze solving and pathfinding',
      'Generating mazes',
    ],
    steps: [
      'Start from the source node and mark it as visited',
      'Push the source node onto the stack',
      'Pop a node from the stack',
      'Explore an unvisited neighbor recursively',
      'Backtrack when no unvisited neighbors remain',
      'Continue until all reachable nodes are visited',
    ],
    pseudoCode: `DFS(graph, start):
  stack ← [start]
  visited ← {}
  
  while stack is not empty:
    node ← stack.pop()
    if node not in visited:
      visited.add(node)
      process(node)
      
      for each neighbor of node:
        if neighbor not in visited:
          stack.push(neighbor)`,
  },
  dijkstra: {
    name: "Dijkstra's Algorithm",
    category: 'Shortest Path',
    description:
      'Finds the shortest path from a source to all other vertices in a weighted graph with non-negative edges.',
    complexity: 'O((V + E) log V)',
    spaceComplexity: 'O(V)',
    useCases: [
      'GPS navigation systems',
      'Network routing protocols (OSPF)',
      'Finding shortest paths in weighted graphs',
      'Resource allocation problems',
      'Airline flight scheduling',
    ],
    steps: [
      'Initialize distances: source = 0, all others = ∞',
      'Add source to priority queue with distance 0',
      'Extract vertex with minimum distance',
      'For each neighbor, calculate new distance through current vertex',
      'If new distance is smaller, update and add to queue',
      'Repeat until all vertices are processed',
    ],
    pseudoCode: `Dijkstra(graph, source):
  dist[source] ← 0
  for each vertex v ≠ source:
    dist[v] ← ∞
  
  priority_queue ← [(0, source)]
  
  while priority_queue not empty:
    (d, u) ← extract_min(priority_queue)
    
    for each neighbor v of u:
      if dist[u] + weight(u,v) < dist[v]:
        dist[v] ← dist[u] + weight(u,v)
        add (dist[v], v) to priority_queue
  
  return dist`,
  },
  bellmanFord: {
    name: 'Bellman-Ford Algorithm',
    category: 'Shortest Path',
    description:
      'Finds shortest paths from source to all vertices, handles negative edge weights and detects negative cycles.',
    complexity: 'O(V × E)',
    spaceComplexity: 'O(V)',
    useCases: [
      'Graphs with negative edge weights',
      'Detecting negative cycles',
      'Currency arbitrage detection',
      'Routing protocols (RIP)',
      'Network flow problems',
    ],
    steps: [
      'Initialize distances: source = 0, all others = ∞',
      'Repeat V-1 times: relax all edges',
      'For each edge, if shorter path found, update distance',
      'After V-1 iterations, check for negative cycles',
      'If any edge can still be relaxed, negative cycle exists',
      'Return distances or report negative cycle',
    ],
    pseudoCode: `BellmanFord(graph, source):
  dist[source] ← 0
  for each vertex v ≠ source:
    dist[v] ← ∞
  
  for i = 1 to |V| - 1:
    for each edge (u, v, w):
      if dist[u] + w < dist[v]:
        dist[v] ← dist[u] + w
  
  // Check for negative cycles
  for each edge (u, v, w):
    if dist[u] + w < dist[v]:
      return "Negative cycle detected"
  
  return dist`,
  },
  floydWarshall: {
    name: 'Floyd-Warshall Algorithm',
    category: 'Shortest Path',
    description:
      'Finds shortest paths between all pairs of vertices. Works with negative weights (no negative cycles).',
    complexity: 'O(V³)',
    spaceComplexity: 'O(V²)',
    useCases: [
      'All-pairs shortest paths',
      'Computing transitive closure',
      'Detecting negative cycles',
      'Finding graph diameter',
      'Network analysis and connectivity',
    ],
    steps: [
      'Initialize distance matrix with edge weights',
      'Set distance[i][i] = 0 for all vertices',
      'For each intermediate vertex k',
      'For each pair (i, j), check if path through k is shorter',
      'Update distance[i][j] if improvement found',
      'Final matrix contains all shortest paths',
    ],
    pseudoCode: `FloydWarshall(graph):
  dist ← adjacency matrix of graph
  
  for k = 1 to |V|:
    for i = 1 to |V|:
      for j = 1 to |V|:
        if dist[i][k] + dist[k][j] < dist[i][j]:
          dist[i][j] ← dist[i][k] + dist[k][j]
  
  return dist`,
  },
  prim: {
    name: "Prim's Algorithm",
    category: 'Minimum Spanning Tree',
    description:
      'Builds MST by starting from a vertex and repeatedly adding the cheapest edge that connects to an unvisited vertex.',
    complexity: 'O((V + E) log V)',
    spaceComplexity: 'O(V)',
    useCases: [
      'Network design (telecommunication, electrical)',
      'Clustering analysis',
      'Approximation algorithms for NP-hard problems',
      'Image segmentation',
      'Handwriting recognition',
    ],
    steps: [
      'Start with any vertex as the initial tree',
      'Mark it as visited and add all its edges to priority queue',
      'Extract minimum weight edge from queue',
      'If it connects to unvisited vertex, add edge to MST',
      'Mark new vertex as visited, add its edges to queue',
      'Repeat until all vertices are in MST',
    ],
    pseudoCode: `Prim(graph, start):
  mst ← []
  visited ← {start}
  edges ← priority_queue of edges from start
  
  while |visited| < |V|:
    (u, v, w) ← extract_min(edges)
    if v not in visited:
      visited.add(v)
      mst.add((u, v, w))
      add all edges from v to edges
  
  return mst`,
  },
  kruskal: {
    name: "Kruskal's Algorithm",
    category: 'Minimum Spanning Tree',
    description:
      "Builds MST by sorting all edges and adding them one by one if they don't form a cycle (using Union-Find).",
    complexity: 'O(E log E)',
    spaceComplexity: 'O(V)',
    useCases: [
      'Sparse graphs MST construction',
      'Network design and optimization',
      'Clustering and segmentation',
      'Circuit design',
      'Transportation network planning',
    ],
    steps: [
      'Sort all edges by weight in ascending order',
      'Initialize Union-Find data structure',
      'For each edge in sorted order:',
      'Check if adding edge would create a cycle',
      'If no cycle, add edge to MST and union sets',
      'Stop when MST has V-1 edges',
    ],
    pseudoCode: `Kruskal(graph):
  mst ← []
  edges ← sort all edges by weight
  uf ← UnionFind(V)
  
  for each edge (u, v, w) in edges:
    if uf.find(u) ≠ uf.find(v):
      mst.add((u, v, w))
      uf.union(u, v)
    
    if |mst| = |V| - 1:
      break
  
  return mst`,
  },
  connectedComponents: {
    name: 'Connected Components',
    category: 'Graph Analysis',
    description:
      'Identifies all groups of nodes that are connected to each other. Each component is a maximal set of connected vertices.',
    complexity: 'O(V + E)',
    spaceComplexity: 'O(V)',
    useCases: [
      'Social network analysis',
      'Image segmentation',
      'Finding clusters in data',
      'Network reliability analysis',
      'Identifying isolated systems',
    ],
    steps: [
      'Initialize all nodes as unvisited',
      'Start component counter at 0',
      'For each unvisited node, start a new component',
      'Use BFS or DFS to find all connected nodes',
      'Mark them as part of the current component',
      'Repeat until all nodes are visited',
    ],
    pseudoCode: `ConnectedComponents(graph):
  visited ← {}
  components ← []
  
  for each vertex v in graph:
    if v not in visited:
      component ← []
      DFS(v, visited, component)
      components.add(component)
  
  return components`,
  },
  topologicalSort: {
    name: 'Topological Sort',
    category: 'Graph Analysis',
    description:
      'Linear ordering of vertices in a DAG such that for every edge (u,v), u comes before v.',
    complexity: 'O(V + E)',
    spaceComplexity: 'O(V)',
    useCases: [
      'Task scheduling with dependencies',
      'Build systems (Makefile, npm)',
      'Course prerequisite planning',
      'Spreadsheet cell evaluation',
      'Package dependency resolution',
    ],
    steps: [
      'Calculate in-degree for all vertices',
      'Add all vertices with in-degree 0 to queue',
      'Dequeue a vertex and add to result',
      'Decrease in-degree of all neighbors',
      "If any neighbor's in-degree becomes 0, enqueue it",
      'If result size ≠ V, graph has a cycle',
    ],
    pseudoCode: `TopologicalSort(graph):
  in_degree ← calculate in-degrees
  queue ← vertices with in_degree = 0
  result ← []
  
  while queue not empty:
    u ← queue.dequeue()
    result.add(u)
    
    for each neighbor v of u:
      in_degree[v] -= 1
      if in_degree[v] = 0:
        queue.enqueue(v)
  
  if |result| ≠ |V|:
    return "Cycle detected"
  return result`,
  },
  cycleDetection: {
    name: 'Cycle Detection',
    category: 'Graph Analysis',
    description:
      'Determines whether a graph contains a cycle. Uses DFS with coloring (white/gray/black).',
    complexity: 'O(V + E)',
    spaceComplexity: 'O(V)',
    useCases: [
      'Deadlock detection in OS',
      'Dependency validation',
      'Circuit analysis',
      'Detecting infinite loops',
      'Database transaction cycles',
    ],
    steps: [
      'Color all vertices WHITE (unvisited)',
      'For each WHITE vertex, start DFS',
      'Mark current vertex GRAY (in progress)',
      'If neighbor is GRAY, back edge found (cycle!)',
      'Recursively visit WHITE neighbors',
      'Mark vertex BLACK when done (finished)',
    ],
    pseudoCode: `HasCycle(graph):
  color ← {v: WHITE for all v}
  
  for each vertex v:
    if color[v] = WHITE:
      if DFS_Visit(v, color):
        return true
  return false

DFS_Visit(u, color):
  color[u] ← GRAY
  for each neighbor v of u:
    if color[v] = GRAY:
      return true  // Back edge found
    if color[v] = WHITE and DFS_Visit(v):
      return true
  color[u] ← BLACK
  return false`,
  },
};

const categories = {
  'Traversal': ['bfs', 'dfs'],
  'Shortest Path': ['dijkstra', 'bellmanFord', 'floydWarshall'],
  'Minimum Spanning Tree': ['prim', 'kruskal'],
  'Graph Analysis': ['connectedComponents', 'topologicalSort', 'cycleDetection'],
};

/**
 * Algorithm Reference — Clean editorial documentation panel
 */
function AlgorithmReference() {
  const [selectedAlgorithm, setSelectedAlgorithm] = useState('bfs');
  const [expandedCategory, setExpandedCategory] = useState('Traversal');
  const [copied, setCopied] = useState(false);

  const algoInfo = algorithmData[selectedAlgorithm];

  const handleCopy = () => {
    if (!navigator?.clipboard) return;
    navigator.clipboard.writeText(algoInfo.pseudoCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <section className="card overflow-hidden">
      <div className="panel-header">
        <div className="flex items-center gap-2">
          <svg
            className="w-4 h-4 text-neutral-500"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.75}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
            />
          </svg>
          <h3 className="text-sm font-semibold text-neutral-900">Algorithm Reference</h3>
        </div>
        <span className="text-xs text-neutral-400">
          {Object.keys(algorithmData).length} graph algorithms documented
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-neutral-200/80">
        {/* Left Navigation */}
        <div className="lg:col-span-3 p-3 space-y-1.5">
          {Object.entries(categories).map(([category, algos]) => {
            const isOpen = expandedCategory === category;
            return (
              <div key={category}>
                <button
                  type="button"
                  onClick={() => setExpandedCategory(isOpen ? '' : category)}
                  className="w-full flex items-center justify-between px-2.5 py-1.5 text-xs font-medium uppercase tracking-wider text-neutral-500 hover:text-neutral-800 rounded-md hover:bg-neutral-50 transition-colors"
                >
                  <span>{category}</span>
                  <svg
                    className={`w-3.5 h-3.5 transition-transform duration-150 ${isOpen ? 'rotate-180' : ''}`}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.18 }}
                      className="overflow-hidden"
                    >
                      <div className="pt-1 pb-1.5 space-y-0.5">
                        {algos.map((algoKey) => {
                          const isSelected = selectedAlgorithm === algoKey;
                          return (
                            <button
                              key={algoKey}
                              type="button"
                              onClick={() => setSelectedAlgorithm(algoKey)}
                              className={`w-full flex items-center justify-between gap-2 text-left px-3 py-2 rounded-lg text-[13px] transition-colors ${
                                isSelected
                                  ? 'bg-neutral-900 text-white font-medium'
                                  : 'text-neutral-700 hover:bg-neutral-100'
                              }`}
                            >
                              <span className="truncate">{algorithmData[algoKey].name}</span>
                              <span
                                className={`text-[11px] font-mono shrink-0 ${
                                  isSelected ? 'text-neutral-300' : 'text-neutral-400'
                                }`}
                              >
                                {algorithmData[algoKey].complexity}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>

        {/* Right Documentation Spec */}
        <div className="lg:col-span-9 p-5">
          <AnimatePresence mode="wait">
            <motion.div
              key={selectedAlgorithm}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="space-y-5"
            >
              {/* Title + Complexity Header */}
              <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-neutral-100">
                <div>
                  <div className="text-[11px] font-medium uppercase tracking-wider text-neutral-400 mb-1">
                    {algoInfo.category}
                  </div>
                  <h4 className="text-lg font-semibold text-neutral-900">{algoInfo.name}</h4>
                  <p className="text-sm text-neutral-600 mt-1 max-w-2xl leading-relaxed">
                    {algoInfo.description}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <div className="px-3 py-1.5 rounded-lg bg-neutral-50 border border-neutral-200/80">
                    <div className="text-[10px] uppercase tracking-wider text-neutral-400">Time</div>
                    <div className="text-xs font-mono font-medium text-[#0071e3] mt-0.5">
                      {algoInfo.complexity}
                    </div>
                  </div>
                  <div className="px-3 py-1.5 rounded-lg bg-neutral-50 border border-neutral-200/80">
                    <div className="text-[10px] uppercase tracking-wider text-neutral-400">Space</div>
                    <div className="text-xs font-mono font-medium text-neutral-800 mt-0.5">
                      {algoInfo.spaceComplexity}
                    </div>
                  </div>
                </div>
              </div>

              {/* Body Grid: Procedure + Use Cases vs Pseudocode */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-5">
                  <div>
                    <h5 className="text-[11px] font-medium uppercase tracking-wider text-neutral-500 mb-2.5">
                      Execution Steps
                    </h5>
                    <ol className="space-y-2 text-[13px] text-neutral-700">
                      {algoInfo.steps?.map((step, idx) => (
                        <li key={idx} className="flex items-start gap-2.5">
                          <span className="w-5 h-5 rounded-md bg-neutral-100 border border-neutral-200/80 text-neutral-600 flex items-center justify-center shrink-0 text-[11px] font-mono tabular-nums">
                            {idx + 1}
                          </span>
                          <span className="leading-snug pt-0.5">{step}</span>
                        </li>
                      ))}
                    </ol>
                  </div>

                  <div>
                    <h5 className="text-[11px] font-medium uppercase tracking-wider text-neutral-500 mb-2">
                      Common Applications
                    </h5>
                    <ul className="space-y-1.5 text-[13px] text-neutral-600">
                      {algoInfo.useCases?.map((useCase, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-neutral-400 mt-2 shrink-0" />
                          <span>{useCase}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Pseudocode Block */}
                <div className="flex flex-col">
                  <div className="flex items-center justify-between mb-2">
                    <h5 className="text-[11px] font-medium uppercase tracking-wider text-neutral-500">
                      Pseudocode
                    </h5>
                    <button
                      type="button"
                      onClick={handleCopy}
                      className="text-[11px] font-medium text-neutral-500 hover:text-neutral-900 transition-colors"
                    >
                      {copied ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                  <pre className="flex-1 text-xs font-mono bg-[#18181b] text-neutral-200 rounded-lg p-4 overflow-x-auto leading-relaxed border border-neutral-800">
                    {algoInfo.pseudoCode}
                  </pre>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

export default AlgorithmReference;
