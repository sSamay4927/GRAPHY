import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';

/**
 * Landing Page - Premium Algorithm & Graph Visualization Platform
 * Minimal, calm, developer-focused design
 */

// Animated sorting visualization for hero
function SortingPreview() {
  const [bars, setBars] = useState([35, 65, 45, 80, 25, 55, 70, 40, 60, 30]);
  const [activeIndices, setActiveIndices] = useState([]);
  const [sortedIndices, setSortedIndices] = useState([]);

  useEffect(() => {
    let step = 0;
    const arr = [35, 65, 45, 80, 25, 55, 70, 40, 60, 30];
    const steps = [];
    
    // Generate bubble sort steps
    const tempArr = [...arr];
    for (let i = 0; i < tempArr.length; i++) {
      for (let j = 0; j < tempArr.length - i - 1; j++) {
        steps.push({ arr: [...tempArr], comparing: [j, j + 1], sorted: Array.from({ length: i }, (_, k) => tempArr.length - 1 - k) });
        if (tempArr[j] > tempArr[j + 1]) {
          [tempArr[j], tempArr[j + 1]] = [tempArr[j + 1], tempArr[j]];
          steps.push({ arr: [...tempArr], comparing: [j, j + 1], sorted: Array.from({ length: i }, (_, k) => tempArr.length - 1 - k) });
        }
      }
    }
    steps.push({ arr: [...tempArr], comparing: [], sorted: Array.from({ length: tempArr.length }, (_, i) => i) });

    const interval = setInterval(() => {
      if (step >= steps.length) {
        step = 0;
        setBars([35, 65, 45, 80, 25, 55, 70, 40, 60, 30]);
        setActiveIndices([]);
        setSortedIndices([]);
      } else {
        setBars(steps[step].arr);
        setActiveIndices(steps[step].comparing);
        setSortedIndices(steps[step].sorted);
        step++;
      }
    }, 150);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex items-end justify-center gap-1 h-32">
      {bars.map((height, idx) => (
        <motion.div
          key={idx}
          layout
          className={`w-6 rounded-t transition-colors duration-150 ${
            sortedIndices.includes(idx)
              ? 'bg-[#34c759]'
              : activeIndices.includes(idx)
              ? 'bg-[#007aff]'
              : 'bg-neutral-300'
          }`}
          style={{ height: `${height}%` }}
        />
      ))}
    </div>
  );
}

// Animated graph traversal for hero
function GraphPreview() {
  const [activeNode, setActiveNode] = useState(0);
  const [visitedNodes, setVisitedNodes] = useState([]);
  const [activeEdge, setActiveEdge] = useState(null);

  const nodes = [
    { x: 80, y: 40 },
    { x: 40, y: 100 },
    { x: 120, y: 100 },
    { x: 20, y: 160 },
    { x: 60, y: 160 },
    { x: 100, y: 160 },
    { x: 140, y: 160 },
  ];

  const edges = [
    [0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6]
  ];

  useEffect(() => {
    const bfsOrder = [0, 1, 2, 3, 4, 5, 6];
    const edgeOrder = [null, [0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6]];
    let step = 0;

    const interval = setInterval(() => {
      if (step > bfsOrder.length) {
        step = 0;
        setActiveNode(0);
        setVisitedNodes([]);
        setActiveEdge(null);
      } else {
        setActiveNode(bfsOrder[step] ?? -1);
        setVisitedNodes(bfsOrder.slice(0, step));
        setActiveEdge(edgeOrder[step] ?? null);
        step++;
      }
    }, 600);

    return () => clearInterval(interval);
  }, []);

  return (
    <svg viewBox="0 0 160 200" className="w-full h-32">
      {/* Edges */}
      {edges.map(([from, to], idx) => {
        const isActive = activeEdge && activeEdge[0] === from && activeEdge[1] === to;
        const isVisited = visitedNodes.includes(from) && visitedNodes.includes(to);
        return (
          <line
            key={idx}
            x1={nodes[from].x}
            y1={nodes[from].y}
            x2={nodes[to].x}
            y2={nodes[to].y}
            stroke={isActive ? '#007aff' : isVisited ? '#34c759' : '#d1d5db'}
            strokeWidth={isActive ? 2.5 : 2}
            className="transition-all duration-300"
          />
        );
      })}
      {/* Nodes */}
      {nodes.map((node, idx) => (
        <circle
          key={idx}
          cx={node.x}
          cy={node.y}
          r={idx === activeNode ? 12 : 10}
          fill={
            idx === activeNode
              ? '#007aff'
              : visitedNodes.includes(idx)
              ? '#34c759'
              : '#e5e5ea'
          }
          className="transition-all duration-300"
        />
      ))}
    </svg>
  );
}

// Algorithm category card
function CategoryCard({ icon, title, description, algorithms }) {
  return (
    <div className="bg-white rounded-2xl p-6 border border-neutral-100 hover:border-neutral-200 hover:shadow-sm transition-all duration-200">
      <div className="w-10 h-10 rounded-xl bg-neutral-900 flex items-center justify-center mb-4">
        {icon}
      </div>
      <h3 className="text-lg font-semibold text-neutral-800 tracking-tight mb-2">{title}</h3>
      <p className="text-sm text-neutral-500 mb-4">{description}</p>
      <div className="flex flex-wrap gap-2">
        {algorithms.map((algo, idx) => (
          <span key={idx} className="text-xs bg-neutral-100 text-neutral-600 px-2 py-1 rounded-lg">
            {algo}
          </span>
        ))}
      </div>
    </div>
  );
}

// Step card for "How it works"
function StepCard({ number, title, description }) {
  return (
    <div className="flex gap-4">
      <div className="w-8 h-8 rounded-full bg-neutral-900 text-white flex items-center justify-center text-sm font-semibold flex-shrink-0">
        {number}
      </div>
      <div>
        <h4 className="font-semibold text-neutral-800 mb-1">{title}</h4>
        <p className="text-sm text-neutral-500">{description}</p>
      </div>
    </div>
  );
}

function LandingPage({ onEnter }) {
  const [previewType, setPreviewType] = useState('sorting');

  return (
    <div 
      className="min-h-screen"
      style={{
        backgroundImage: 'url(/graph-bg.png)',
        backgroundSize: 'auto',
        backgroundPosition: 'top center',
        backgroundRepeat: 'repeat',
        backgroundColor: '#f5f5f7',
      }}
    >
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-xl border-b border-neutral-100">
        <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-neutral-900 flex items-center justify-center">
              <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <span className="font-semibold text-neutral-900 tracking-tight">Graphy</span>
          </div>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={onEnter}
            className="px-4 py-2 text-sm font-medium bg-neutral-900 text-white rounded-xl hover:bg-neutral-800 transition-colors shadow-sm"
          >
            Open App
          </motion.button>
        </div>
      </nav>

      {/* Hero Section - With background pattern (single) */}
      <section 
        className="relative pt-32 pb-20 px-6 min-h-screen"
        style={{
          backgroundImage: 'url(/graph-bg.png)',
          backgroundSize: '100% calc(100% - 56px)',
          backgroundPosition: 'center top 56px',
          backgroundRepeat: 'no-repeat',
          backgroundColor: '#f5f5f7',
        }}
      >
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-2 gap-16 items-center">
            <div>
              <h1 className="text-5xl font-semibold text-neutral-900 tracking-tight leading-tight mb-6">
                Visualize Algorithms.
                <br />
                <span className="text-neutral-400">Understand Them Properly.</span>
              </h1>
              <p className="text-lg text-neutral-500 mb-8 leading-relaxed">
                See how algorithms actually work, step by step. 
                No black boxes. No hand-waving. Just clear, 
                precise visual execution.
              </p>
              <div className="flex gap-3">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={onEnter}
                  className="px-6 py-3 text-sm font-medium bg-neutral-900 text-white rounded-xl hover:bg-neutral-800 transition-colors shadow-sm"
                >
                  Start Visualizing
                </motion.button>
                <motion.a
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  href="#learn-more"
                  className="px-6 py-3 text-sm font-medium bg-white text-neutral-700 rounded-xl hover:bg-neutral-50 transition-colors border border-neutral-200"
                >
                  Learn More
                </motion.a>
              </div>
            </div>
            <div className="bg-white rounded-2xl p-8 border border-neutral-100 shadow-sm">
              <div className="flex gap-2 mb-6">
                <button
                  onClick={() => setPreviewType('sorting')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                    previewType === 'sorting'
                      ? 'bg-neutral-900 text-white'
                      : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                  }`}
                >
                  Sorting
                </button>
                <button
                  onClick={() => setPreviewType('graph')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                    previewType === 'graph'
                      ? 'bg-neutral-900 text-white'
                      : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                  }`}
                >
                  Graph Traversal
                </button>
              </div>
              {previewType === 'sorting' ? <SortingPreview /> : <GraphPreview />}
              <div className="mt-4 pt-4 border-t border-neutral-100">
                <div className="flex items-center gap-4 text-[11px]">
                  <div className="flex items-center gap-1.5">
                    <div className="w-2.5 h-2.5 rounded bg-[#007aff]"></div>
                    <span className="text-neutral-500">Active</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="w-2.5 h-2.5 rounded bg-[#34c759]"></div>
                    <span className="text-neutral-500">Complete</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="w-2.5 h-2.5 rounded bg-neutral-300"></div>
                    <span className="text-neutral-500">Pending</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* What You Can Visualize */}
      <section id="learn-more" className="py-20 px-6 bg-white/80 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-semibold text-neutral-900 tracking-tight mb-3">
              What You Can Visualize
            </h2>
            <p className="text-neutral-500">
              Comprehensive coverage of essential algorithms
            </p>
          </div>
          <div className="grid grid-cols-2 gap-6">
            <CategoryCard
              icon={<svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4h13M3 8h9m-9 4h6m4 0l4-4m0 0l4 4m-4-4v12" /></svg>}
              title="Sorting Algorithms"
              description="Watch elements rearrange themselves into order"
              algorithms={['Bubble', 'Selection', 'Insertion', 'Merge', 'Quick', 'Heap', 'Radix']}
            />
            <CategoryCard
              icon={<svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>}
              title="Searching Algorithms"
              description="Observe how search strategies locate target values"
              algorithms={['Linear Search', 'Binary Search']}
            />
            <CategoryCard
              icon={<svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" /></svg>}
              title="Graph Algorithms"
              description="See traversals and pathfinding in action"
              algorithms={['BFS', 'DFS', 'Dijkstra', 'Bellman-Ford', 'Prim', 'Kruskal', 'Floyd-Warshall']}
            />
            <CategoryCard
              icon={<svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" /></svg>}
              title="Graph Analysis"
              description="Understand structural properties of graphs"
              algorithms={['Connected Components', 'Cycle Detection', 'Topological Sort']}
            />
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 px-6 bg-[#f5f5f7]/70 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-3xl font-semibold text-neutral-900 tracking-tight mb-3">
                How It Works
              </h2>
              <p className="text-neutral-500 mb-8">
                Three simple steps to deep understanding
              </p>
              <div className="space-y-6">
                <StepCard
                  number="1"
                  title="Choose an Algorithm"
                  description="Select from our comprehensive library of sorting, searching, and graph algorithms."
                />
                <StepCard
                  number="2"
                  title="Configure Your Input"
                  description="Adjust array size, graph structure, or use your own custom data."
                />
                <StepCard
                  number="3"
                  title="Watch & Learn"
                  description="Step through execution at your own pace. Pause, rewind, and understand each state change."
                />
              </div>
            </div>
            <div className="bg-transparent rounded-2xl p-8">
              <div className="space-y-4">
                <div className="flex items-center gap-3 p-3 bg-white/80 backdrop-blur-sm rounded-xl border border-neutral-200">
                  <div className="w-8 h-8 rounded-lg bg-neutral-900 flex items-center justify-center">
                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                  <div className="flex-1">
                    <div className="text-sm font-medium text-neutral-800">Quick Sort</div>
                    <div className="text-xs text-neutral-500">O(n log n) average</div>
                  </div>
                  <div className="text-xs bg-[#34c759]/10 text-[#34c759] px-2 py-1 rounded-lg">Selected</div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-white/80 backdrop-blur-sm hover:bg-white rounded-xl transition-colors border border-neutral-200">
                  <div className="w-8 h-8 rounded-lg bg-neutral-100 flex items-center justify-center">
                    <svg className="w-4 h-4 text-neutral-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                  <div className="flex-1">
                    <div className="text-sm font-medium text-neutral-800">Merge Sort</div>
                    <div className="text-xs text-neutral-500">O(n log n) guaranteed</div>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-white/80 backdrop-blur-sm hover:bg-white rounded-xl transition-colors border border-neutral-200">
                  <div className="w-8 h-8 rounded-lg bg-neutral-100 flex items-center justify-center">
                    <svg className="w-4 h-4 text-neutral-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                  <div className="flex-1">
                    <div className="text-sm font-medium text-neutral-800">Heap Sort</div>
                    <div className="text-xs text-neutral-500">O(n log n) in-place</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Sample Visualization */}
      <section className="py-20 px-6 bg-white/80 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-semibold text-neutral-900 tracking-tight mb-3">
              See It In Action
            </h2>
            <p className="text-neutral-500">
              Clean visualizations that focus on understanding
            </p>
          </div>
          <div className="bg-[#f5f5f7] rounded-2xl p-8 border border-neutral-200">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-neutral-900 flex items-center justify-center">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4h13M3 8h9m-9 4h6m4 0l4-4m0 0l4 4m-4-4v12" />
                  </svg>
                </div>
                <div>
                  <div className="font-semibold text-neutral-800">Bubble Sort</div>
                  <div className="text-xs text-neutral-500">Step 24 of 45</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button className="p-2 rounded-lg bg-white border border-neutral-200 hover:bg-neutral-50 transition-colors">
                  <svg className="w-4 h-4 text-neutral-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                </button>
                <button className="p-2 rounded-lg bg-neutral-900 text-white hover:bg-neutral-800 transition-colors">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                  </svg>
                </button>
                <button className="p-2 rounded-lg bg-white border border-neutral-200 hover:bg-neutral-50 transition-colors">
                  <svg className="w-4 h-4 text-neutral-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              </div>
            </div>
            <div className="bg-white rounded-xl p-6 mb-4">
              <div className="flex items-end justify-center gap-2 h-40">
                {[25, 35, 15, 45, 55, 40, 60, 30, 50, 20, 65, 70].map((h, i) => (
                  <div
                    key={i}
                    className={`w-8 rounded-t transition-colors ${
                      i < 4 ? 'bg-[#34c759]' : i === 4 || i === 5 ? 'bg-[#007aff]' : 'bg-[#e5e5ea]'
                    }`}
                    style={{ height: `${h}%` }}
                  />
                ))}
              </div>
            </div>
            <div className="bg-white/80 backdrop-blur-sm rounded-xl px-4 py-3 text-sm text-neutral-600">
              Comparing elements at index 4 and 5. Since 55 &gt; 40, swap positions.
            </div>
          </div>
        </div>
      </section>

      {/* Why This Tool */}
      <section className="py-20 px-6 bg-[#f5f5f7]/70 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-2 gap-16 items-center">
            <div className="order-2">
              <h2 className="text-3xl font-semibold text-neutral-900 tracking-tight mb-3">
                Why This Tool
              </h2>
              <p className="text-neutral-500 mb-8">
                Built for learning, not entertainment
              </p>
              <div className="space-y-4">
                {[
                  { title: 'Step-by-step execution', desc: 'Control the pace. Pause at any state. Go back and forth.' },
                  { title: 'Clear state transitions', desc: 'See exactly what changes at each step. No magic.' },
                  { title: 'No black-box animations', desc: 'Every movement is deliberate and explainable.' },
                  { title: 'Comprehensive learning', desc: 'Pseudocode, complexity analysis, and explanations included.' },
                  { title: 'Clean, focused UI', desc: 'No distractions. Just you and the algorithm.' },
                ].map((item, idx) => (
                  <div key={idx} className="flex items-start gap-3">
                    <div className="w-5 h-5 rounded-full bg-[#34c759]/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <svg className="w-3 h-3 text-[#34c759]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <div>
                      <div className="font-medium text-neutral-800">{item.title}</div>
                      <div className="text-sm text-neutral-500">{item.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="order-1">
              <div className="bg-white rounded-2xl p-6 border border-neutral-100">
                <div className="text-xs font-semibold text-neutral-500 uppercase tracking-wide mb-3">Complexity Analysis</div>
                <div className="grid grid-cols-3 gap-3 mb-4">
                  <div className="text-center p-3 bg-neutral-50 rounded-xl">
                    <div className="text-[10px] text-neutral-400 uppercase">Best</div>
                    <div className="font-mono text-sm text-[#34c759]">O(n)</div>
                  </div>
                  <div className="text-center p-3 bg-neutral-50 rounded-xl">
                    <div className="text-[10px] text-neutral-400 uppercase">Avg</div>
                    <div className="font-mono text-sm text-[#ff9f0a]">O(n²)</div>
                  </div>
                  <div className="text-center p-3 bg-neutral-50 rounded-xl">
                    <div className="text-[10px] text-neutral-400 uppercase">Worst</div>
                    <div className="font-mono text-sm text-[#ff3b30]">O(n²)</div>
                  </div>
                </div>
                <div className="text-xs font-semibold text-neutral-500 uppercase tracking-wide mb-3">Pseudocode</div>
                <pre className="text-xs font-mono bg-neutral-900 text-[#34c759] rounded-xl p-4 overflow-x-auto">
{`for i = 0 to n-1:
  for j = 0 to n-i-1:
    if arr[j] > arr[j+1]:
      swap(arr[j], arr[j+1])`}
                </pre>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-20 px-6 bg-neutral-900/95 backdrop-blur-sm">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl font-semibold text-white tracking-tight mb-4">
            Ready to see algorithms clearly?
          </h2>
          <p className="text-neutral-400 mb-8">
            Start visualizing now. No signup required.
          </p>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={onEnter}
            className="px-8 py-4 text-sm font-medium bg-white text-neutral-900 rounded-xl hover:bg-neutral-100 transition-colors shadow-sm"
          >
            Start Visualizing
          </motion.button>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-6 bg-neutral-900/95 backdrop-blur-sm border-t border-neutral-800">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-neutral-800 flex items-center justify-center">
              <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <span className="text-sm text-neutral-400">Graphy</span>
          </div>
          <p className="text-xs text-neutral-500">
            Understand algorithms through visualization
          </p>
          <a
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-neutral-400 hover:text-white transition-colors"
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
              <path fillRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clipRule="evenodd" />
            </svg>
          </a>
        </div>
      </footer>
    </div>
  );
}

export default LandingPage;
