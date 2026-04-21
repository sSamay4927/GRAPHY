import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

// Comprehensive algorithm data for all graph algorithms
const algorithmData = {
  // Traversal Algorithms
  bfs: {
    name: 'Breadth-First Search (BFS)',
    category: 'Traversal',
    icon: '🔍',
    description: 'Explores all neighbors at the current depth before moving to nodes at the next depth level. Uses a queue data structure.',
    complexity: 'O(V + E)',
    spaceComplexity: 'O(V)',
    useCases: [
      'Finding shortest path in unweighted graphs',
      'Level-order traversal of trees',
      'Finding all nodes within one connected component',
      'Web crawling and social network analysis',
      'GPS navigation systems'
    ],
    steps: [
      'Start from the source node and mark it as visited',
      'Add the source node to the queue',
      'While queue is not empty: dequeue a node',
      'Visit all unvisited neighbors of the dequeued node',
      'Mark each neighbor as visited and enqueue them',
      'Repeat until queue is empty'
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
        queue.enqueue(neighbor)`
  },
  dfs: {
    name: 'Depth-First Search (DFS)',
    category: 'Traversal',
    icon: '🔎',
    description: 'Explores as far as possible along each branch before backtracking. Uses a stack (or recursion).',
    complexity: 'O(V + E)',
    spaceComplexity: 'O(V)',
    useCases: [
      'Detecting cycles in graphs',
      'Topological sorting',
      'Finding strongly connected components',
      'Maze solving and pathfinding',
      'Generating mazes'
    ],
    steps: [
      'Start from the source node and mark it as visited',
      'Push the source node onto the stack',
      'Pop a node from the stack',
      'Explore an unvisited neighbor recursively',
      'Backtrack when no unvisited neighbors remain',
      'Continue until all reachable nodes are visited'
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
          stack.push(neighbor)`
  },

  // Shortest Path Algorithms
  dijkstra: {
    name: "Dijkstra's Algorithm",
    category: 'Shortest Path',
    icon: '🛤️',
    description: 'Finds the shortest path from a source to all other vertices in a weighted graph with non-negative edges.',
    complexity: 'O((V + E) log V)',
    spaceComplexity: 'O(V)',
    useCases: [
      'GPS navigation systems',
      'Network routing protocols (OSPF)',
      'Finding shortest paths in weighted graphs',
      'Resource allocation problems',
      'Airline flight scheduling'
    ],
    steps: [
      'Initialize distances: source = 0, all others = ∞',
      'Add source to priority queue with distance 0',
      'Extract vertex with minimum distance',
      'For each neighbor, calculate new distance through current vertex',
      'If new distance is smaller, update and add to queue',
      'Repeat until all vertices are processed'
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
  
  return dist`
  },
  bellmanFord: {
    name: 'Bellman-Ford Algorithm',
    category: 'Shortest Path',
    icon: '⚖️',
    description: 'Finds shortest paths from source to all vertices, handles negative edge weights and detects negative cycles.',
    complexity: 'O(V × E)',
    spaceComplexity: 'O(V)',
    useCases: [
      'Graphs with negative edge weights',
      'Detecting negative cycles',
      'Currency arbitrage detection',
      'Routing protocols (RIP)',
      'Network flow problems'
    ],
    steps: [
      'Initialize distances: source = 0, all others = ∞',
      'Repeat V-1 times: relax all edges',
      'For each edge, if shorter path found, update distance',
      'After V-1 iterations, check for negative cycles',
      'If any edge can still be relaxed, negative cycle exists',
      'Return distances or report negative cycle'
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
  
  return dist`
  },
  floydWarshall: {
    name: 'Floyd-Warshall Algorithm',
    category: 'Shortest Path',
    icon: '🔄',
    description: 'Finds shortest paths between all pairs of vertices. Works with negative weights (no negative cycles).',
    complexity: 'O(V³)',
    spaceComplexity: 'O(V²)',
    useCases: [
      'All-pairs shortest paths',
      'Computing transitive closure',
      'Detecting negative cycles',
      'Finding graph diameter',
      'Network analysis and connectivity'
    ],
    steps: [
      'Initialize distance matrix with edge weights',
      'Set distance[i][i] = 0 for all vertices',
      'For each intermediate vertex k',
      'For each pair (i, j), check if path through k is shorter',
      'Update distance[i][j] if improvement found',
      'Final matrix contains all shortest paths'
    ],
    pseudoCode: `FloydWarshall(graph):
  dist ← adjacency matrix of graph
  
  for k = 1 to |V|:
    for i = 1 to |V|:
      for j = 1 to |V|:
        if dist[i][k] + dist[k][j] < dist[i][j]:
          dist[i][j] ← dist[i][k] + dist[k][j]
  
  return dist`
  },

  // Minimum Spanning Tree
  prim: {
    name: "Prim's Algorithm",
    category: 'Minimum Spanning Tree',
    icon: '🌲',
    description: 'Builds MST by starting from a vertex and repeatedly adding the cheapest edge that connects to an unvisited vertex.',
    complexity: 'O((V + E) log V)',
    spaceComplexity: 'O(V)',
    useCases: [
      'Network design (telecommunication, electrical)',
      'Clustering analysis',
      'Approximation algorithms for NP-hard problems',
      'Image segmentation',
      'Handwriting recognition'
    ],
    steps: [
      'Start with any vertex as the initial tree',
      'Mark it as visited and add all its edges to priority queue',
      'Extract minimum weight edge from queue',
      'If it connects to unvisited vertex, add edge to MST',
      'Mark new vertex as visited, add its edges to queue',
      'Repeat until all vertices are in MST'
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
  
  return mst`
  },
  kruskal: {
    name: "Kruskal's Algorithm",
    category: 'Minimum Spanning Tree',
    icon: '🌳',
    description: 'Builds MST by sorting all edges and adding them one by one if they don\'t form a cycle (using Union-Find).',
    complexity: 'O(E log E)',
    spaceComplexity: 'O(V)',
    useCases: [
      'Sparse graphs MST construction',
      'Network design and optimization',
      'Clustering and segmentation',
      'Circuit design',
      'Transportation network planning'
    ],
    steps: [
      'Sort all edges by weight in ascending order',
      'Initialize Union-Find data structure',
      'For each edge in sorted order:',
      'Check if adding edge would create a cycle',
      'If no cycle, add edge to MST and union sets',
      'Stop when MST has V-1 edges'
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
  
  return mst`
  },

  // Graph Analysis
  connectedComponents: {
    name: 'Connected Components',
    category: 'Graph Analysis',
    icon: '🔗',
    description: 'Identifies all groups of nodes that are connected to each other. Each component is a maximal set of connected vertices.',
    complexity: 'O(V + E)',
    spaceComplexity: 'O(V)',
    useCases: [
      'Social network analysis',
      'Image segmentation',
      'Finding clusters in data',
      'Network reliability analysis',
      'Identifying isolated systems'
    ],
    steps: [
      'Initialize all nodes as unvisited',
      'Start component counter at 0',
      'For each unvisited node, start a new component',
      'Use BFS or DFS to find all connected nodes',
      'Mark them as part of the current component',
      'Repeat until all nodes are visited'
    ],
    pseudoCode: `ConnectedComponents(graph):
  visited ← {}
  components ← []
  
  for each vertex v in graph:
    if v not in visited:
      component ← []
      DFS(v, visited, component)
      components.add(component)
  
  return components`
  },
  topologicalSort: {
    name: 'Topological Sort',
    category: 'Graph Analysis',
    icon: '📊',
    description: 'Linear ordering of vertices in a DAG such that for every edge (u,v), u comes before v.',
    complexity: 'O(V + E)',
    spaceComplexity: 'O(V)',
    useCases: [
      'Task scheduling with dependencies',
      'Build systems (Makefile, npm)',
      'Course prerequisite planning',
      'Spreadsheet cell evaluation',
      'Package dependency resolution'
    ],
    steps: [
      'Calculate in-degree for all vertices',
      'Add all vertices with in-degree 0 to queue',
      'Dequeue a vertex and add to result',
      'Decrease in-degree of all neighbors',
      'If any neighbor\'s in-degree becomes 0, enqueue it',
      'If result size ≠ V, graph has a cycle'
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
  return result`
  },
  cycleDetection: {
    name: 'Cycle Detection',
    category: 'Graph Analysis',
    icon: '🔁',
    description: 'Determines whether a graph contains a cycle. Uses DFS with coloring (white/gray/black).',
    complexity: 'O(V + E)',
    spaceComplexity: 'O(V)',
    useCases: [
      'Deadlock detection in OS',
      'Dependency validation',
      'Circuit analysis',
      'Detecting infinite loops',
      'Database transaction cycles'
    ],
    steps: [
      'Color all vertices WHITE (unvisited)',
      'For each WHITE vertex, start DFS',
      'Mark current vertex GRAY (in progress)',
      'If neighbor is GRAY, back edge found (cycle!)',
      'Recursively visit WHITE neighbors',
      'Mark vertex BLACK when done (finished)'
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
  return false`
  },
};

// Group algorithms by category
const categories = {
  'Traversal': ['bfs', 'dfs'],
  'Shortest Path': ['dijkstra', 'bellmanFord', 'floydWarshall'],
  'Minimum Spanning Tree': ['prim', 'kruskal'],
  'Graph Analysis': ['connectedComponents', 'topologicalSort', 'cycleDetection'],
};

/**
 * Algorithm Reference Panel - Shows all graph algorithms with details
 */
function AlgorithmReference() {
  const [selectedAlgorithm, setSelectedAlgorithm] = useState('bfs');
  const [expandedCategory, setExpandedCategory] = useState('Traversal');

  const algoInfo = algorithmData[selectedAlgorithm];

  return (
    <div className="card h-full min-h-[520px]">
      <h3 className="text-sm font-semibold text-neutral-800 mb-2 tracking-tight flex items-center gap-2">
        <span className="text-lg">📚</span>
        Algorithm Reference
      </h3>

      <div className="grid grid-cols-12 gap-2 h-[calc(100%-2rem)]">
        {/* Left side - Algorithm categories and selection */}
        <div className="col-span-3 space-y-1 overflow-y-auto pr-2 border-r border-neutral-100">
          {Object.entries(categories).map(([category, algos]) => (
            <div key={category}>
              <button
                onClick={() => setExpandedCategory(expandedCategory === category ? '' : category)}
                className="w-full flex items-center justify-between p-2 bg-neutral-50 hover:bg-neutral-100 rounded-lg transition-colors"
              >
                <span className="text-sm font-semibold text-neutral-700">{category}</span>
                <svg 
                  className={`w-4 h-4 text-neutral-400 transition-transform ${expandedCategory === category ? 'rotate-180' : ''}`}
                  fill="none" viewBox="0 0 24 24" stroke="currentColor"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              
              <AnimatePresence>
                {expandedCategory === category && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden"
                  >
                    <div className="py-1 space-y-1">
                      {algos.map((algoKey) => (
                        <motion.button
                          key={algoKey}
                          whileHover={{ scale: 1.01 }}
                          whileTap={{ scale: 0.99 }}
                          onClick={() => setSelectedAlgorithm(algoKey)}
                          className={`w-full text-left p-2 pl-4 rounded-lg transition-all duration-200 ${
                            selectedAlgorithm === algoKey
                              ? 'bg-neutral-900 text-white'
                              : 'bg-white hover:bg-neutral-100 text-neutral-700 border border-neutral-100'
                          }`}
                        >
                          <div className="font-medium text-sm">{algorithmData[algoKey].name}</div>
                          <div className={`text-xs mt-0.5 ${selectedAlgorithm === algoKey ? 'text-neutral-300' : 'text-neutral-500'}`}>
                            Time: {algorithmData[algoKey].complexity}
                          </div>
                        </motion.button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>

        {/* Right side - Algorithm details (expanded) */}
        <div className="col-span-9">
          <AnimatePresence mode="wait">
            <motion.div
              key={selectedAlgorithm}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2 }}
              className="space-y-2"
            >
              {/* Algorithm Title and Complexity */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xl">{algoInfo.icon}</span>
                  <h4 className="text-base font-semibold text-neutral-800">{algoInfo.name}</h4>
                </div>
                <div className="flex gap-1.5">
                  <div className="px-2.5 py-1 bg-blue-50 rounded-lg">
                    <span className="text-xs text-blue-600 font-medium">Time: </span>
                    <span className="text-xs text-blue-800 font-mono">{algoInfo.complexity}</span>
                  </div>
                  <div className="px-2.5 py-1 bg-purple-50 rounded-lg">
                    <span className="text-xs text-purple-600 font-medium">Space: </span>
                    <span className="text-xs text-purple-800 font-mono">{algoInfo.spaceComplexity}</span>
                  </div>
                </div>
              </div>

              {/* Description */}
              <div className="p-2.5 bg-emerald-50 rounded-lg">
                <p className="text-sm text-emerald-800 leading-relaxed">{algoInfo.description}</p>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {/* Left column - How it works + Use Cases */}
                <div className="space-y-2">
                  {/* How it works */}
                  <div className="bg-neutral-50 rounded-lg p-2.5">
                    <h5 className="text-sm font-semibold text-neutral-700 mb-1.5 flex items-center gap-1.5">
                      <span>⚙️</span> How it Works
                    </h5>
                    <ol className="text-xs text-neutral-600 space-y-1.5">
                      {algoInfo.steps?.map((step, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="bg-neutral-200 text-neutral-600 w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 text-[10px] font-semibold">
                            {idx + 1}
                          </span>
                          <span className="pt-0.5 leading-snug">{step}</span>
                        </li>
                      ))}
                    </ol>
                  </div>

                  {/* Use Cases */}
                  <div className="bg-amber-50 rounded-lg p-2.5">
                    <h5 className="text-sm font-semibold text-amber-700 mb-1.5 flex items-center gap-1.5">
                      <span>💡</span> Use Cases
                    </h5>
                    <ul className="text-xs text-amber-800 space-y-1">
                      {algoInfo.useCases?.map((useCase, idx) => (
                        <li key={idx} className="flex items-start gap-1.5">
                          <span className="text-amber-500 mt-0.5">•</span>
                          {useCase}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Right column - Pseudo code */}
                <div className="bg-neutral-900 rounded-lg p-2.5 overflow-hidden h-full">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-medium text-neutral-400 uppercase tracking-wide flex items-center gap-1">
                      <span>📝</span> Pseudo Code
                    </span>
                  </div>
                  <pre className="text-xs text-neutral-300 font-mono leading-relaxed overflow-x-auto whitespace-pre max-h-[320px] overflow-y-auto">
{algoInfo.pseudoCode}
                  </pre>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

export default AlgorithmReference;
