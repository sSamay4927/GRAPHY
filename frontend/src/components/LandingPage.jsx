import { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';

function SortingPreview() {
  const [bars, setBars] = useState([35, 65, 45, 80, 25, 55, 70, 40, 60, 30]);
  const [activeIndices, setActiveIndices] = useState([]);
  const [sortedIndices, setSortedIndices] = useState([]);

  useEffect(() => {
    let step = 0;
    const arr = [35, 65, 45, 80, 25, 55, 70, 40, 60, 30];
    const steps = [];

    const tempArr = [...arr];
    for (let i = 0; i < tempArr.length; i++) {
      for (let j = 0; j < tempArr.length - i - 1; j++) {
        steps.push({
          arr: [...tempArr],
          comparing: [j, j + 1],
          sorted: Array.from({ length: i }, (_, k) => tempArr.length - 1 - k),
        });
        if (tempArr[j] > tempArr[j + 1]) {
          [tempArr[j], tempArr[j + 1]] = [tempArr[j + 1], tempArr[j]];
          steps.push({
            arr: [...tempArr],
            comparing: [j, j + 1],
            sorted: Array.from({ length: i }, (_, k) => tempArr.length - 1 - k),
          });
        }
      }
    }
    steps.push({
      arr: [...tempArr],
      comparing: [],
      sorted: Array.from({ length: tempArr.length }, (_, i) => i),
    });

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
    }, 160);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex items-end justify-center gap-1.5 h-40 pt-4">
      {bars.map((height, idx) => (
        <motion.div
          key={idx}
          layout
          transition={{ duration: 0.12 }}
          className={`w-6 rounded-t-[3px] transition-colors duration-150 ${
            sortedIndices.includes(idx)
              ? 'bg-[#34c759]'
              : activeIndices.includes(idx)
              ? 'bg-[#0071e3]'
              : 'bg-neutral-300'
          }`}
          style={{ height: `${height}%` }}
        />
      ))}
    </div>
  );
}

function GraphPreview() {
  const [activeNode, setActiveNode] = useState(0);
  const [visitedNodes, setVisitedNodes] = useState([]);
  const [activeEdge, setActiveEdge] = useState(null);

  const nodes = [
    { x: 110, y: 28, label: '0' },
    { x: 60, y: 84, label: '1' },
    { x: 160, y: 84, label: '2' },
    { x: 35, y: 142, label: '3' },
    { x: 85, y: 142, label: '4' },
    { x: 135, y: 142, label: '5' },
    { x: 185, y: 142, label: '6' },
  ];

  const edges = [
    [0, 1],
    [0, 2],
    [1, 3],
    [1, 4],
    [2, 5],
    [2, 6],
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
    }, 550);

    return () => clearInterval(interval);
  }, []);

  return (
    <svg viewBox="0 0 220 170" className="w-full h-40">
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
            stroke={isActive ? '#0071e3' : isVisited ? '#34c759' : '#d4d4d8'}
            strokeWidth={isActive ? 2.25 : 1.5}
            className="transition-colors duration-200"
          />
        );
      })}
      {nodes.map((node, idx) => {
        const isActive = idx === activeNode;
        const isVisited = visitedNodes.includes(idx);
        return (
          <g key={idx}>
            <circle
              cx={node.x}
              cy={node.y}
              r={13}
              fill={isActive ? '#0071e3' : isVisited ? '#34c759' : '#ffffff'}
              stroke={isActive ? '#0071e3' : isVisited ? '#34c759' : '#171717'}
              strokeWidth={1.75}
              className="transition-colors duration-200"
            />
            <text
              x={node.x}
              y={node.y + 4}
              textAnchor="middle"
              fontSize="10"
              fontFamily="monospace"
              fill={isActive || isVisited ? '#ffffff' : '#171717'}
            >
              {node.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function InteractiveTraceDemo() {
  const traceSteps = useMemo(() => {
    const initial = [38, 22, 54, 18, 65, 31, 49, 26];
    const arr = [...initial];
    const list = [
      {
        arr: [...arr],
        comparing: [],
        sorted: [],
        desc: 'Initial array ready. Step through adjacent comparisons.',
      },
    ];
    for (let i = 0; i < arr.length - 1; i++) {
      for (let j = 0; j < arr.length - i - 1; j++) {
        const sortedTail = Array.from({ length: i }, (_, k) => arr.length - 1 - k);
        list.push({
          arr: [...arr],
          comparing: [j, j + 1],
          sorted: sortedTail,
          desc: `Comparing index ${j} (${arr[j]}) and ${j + 1} (${arr[j + 1]}).`,
        });
        if (arr[j] > arr[j + 1]) {
          const prevA = arr[j];
          const prevB = arr[j + 1];
          [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
          list.push({
            arr: [...arr],
            comparing: [j, j + 1],
            sorted: sortedTail,
            desc: `${prevA} > ${prevB} — swapped positions ${j} and ${j + 1}.`,
          });
        }
      }
    }
    list.push({
      arr: [...arr],
      comparing: [],
      sorted: Array.from({ length: arr.length }, (_, idx) => idx),
      desc: 'Pass complete. All elements are sorted.',
    });
    return list;
  }, []);

  const [stepIdx, setStepIdx] = useState(4);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => {
      setStepIdx((prev) => {
        if (prev >= traceSteps.length - 1) {
          setPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 350);
    return () => clearTimeout(timer);
  }, [playing, stepIdx, traceSteps.length]);

  const current = traceSteps[stepIdx];

  return (
    <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden divide-y divide-neutral-200/80 shadow-sm">
      <div className="px-4 py-3 flex items-center justify-between gap-3 bg-neutral-50/60">
        <div>
          <div className="text-xs font-semibold text-neutral-900">Bubble Sort · Live Trace</div>
          <div className="text-[11px] font-mono tabular-nums text-neutral-500">
            Step {stepIdx + 1} / {traceSteps.length}
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setStepIdx((s) => Math.max(0, s - 1));
            }}
            disabled={stepIdx === 0}
            aria-label="Previous step"
            className="w-7 h-7 rounded-md bg-white border border-neutral-200 hover:bg-neutral-100 disabled:opacity-40 flex items-center justify-center text-neutral-700"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => {
              if (stepIdx >= traceSteps.length - 1) setStepIdx(0);
              setPlaying((p) => !p);
            }}
            aria-label={playing ? 'Pause' : 'Play'}
            className="h-7 px-2.5 rounded-md bg-neutral-900 text-white hover:bg-neutral-800 flex items-center justify-center text-xs font-medium"
          >
            {playing ? 'Pause' : 'Play'}
          </button>
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setStepIdx((s) => Math.min(traceSteps.length - 1, s + 1));
            }}
            disabled={stepIdx >= traceSteps.length - 1}
            aria-label="Next step"
            className="w-7 h-7 rounded-md bg-white border border-neutral-200 hover:bg-neutral-100 disabled:opacity-40 flex items-center justify-center text-neutral-700"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>

      <div className="p-5 bg-white">
        <div className="flex items-end justify-center gap-2 h-36 pt-5">
          {current.arr.map((val, idx) => (
            <div
              key={idx}
              className={`w-8 rounded-t-[3px] transition-all duration-150 relative ${
                current.sorted.includes(idx)
                  ? 'bg-[#34c759]'
                  : current.comparing.includes(idx)
                  ? 'bg-[#0071e3]'
                  : 'bg-neutral-200'
              }`}
              style={{ height: `${(val / 70) * 100}%` }}
            >
              <span className="block text-[10px] font-mono tabular-nums text-neutral-600 text-center -mt-4">
                {val}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="px-4 py-2.5 bg-neutral-50/60 text-xs text-neutral-600">
        {current.desc}
      </div>
    </div>
  );
}

const CATEGORIES = [
  {
    title: 'Graph Algorithms',
    description: 'Traversals, weighted shortest paths, and spanning trees rendered on a live force-directed canvas.',
    items: ['BFS', 'DFS', 'Dijkstra', 'Bellman-Ford', 'Floyd-Warshall', 'Prim', 'Kruskal'],
  },
  {
    title: 'Graph Analysis',
    description: 'Structural diagnostics covering connectivity, cycle detection, and DAG ordering.',
    items: ['Connected Components', 'Cycle Detection', 'Topological Sort', 'Bipartite Check'],
  },
  {
    title: 'Sorting Algorithms',
    description: 'Comparison, divide-and-conquer, heap, and linear-time bucket/radix distributions.',
    items: ['Bubble', 'Selection', 'Insertion', 'Merge', 'Quick', 'Heap', 'Counting', 'Radix', 'Bucket'],
  },
  {
    title: 'Searching Algorithms',
    description: 'Sequential and logarithmic search strategies with live low/mid/high pointers.',
    items: ['Linear Search', 'Binary Search'],
  },
];

function LandingPage({ onEnter }) {
  const [previewType, setPreviewType] = useState('graph');

  return (
    <div className="min-h-screen bg-[#f5f5f7] text-neutral-900">
      {/* Top Bar */}
      <header className="sticky top-0 z-50 border-b border-neutral-200/80 bg-white/90 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-12 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-md bg-neutral-900 flex items-center justify-center">
              <svg
                className="w-4 h-4 text-white"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.8}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="6" cy="6" r="2.5" />
                <circle cx="18" cy="7" r="2.5" />
                <circle cx="11" cy="18" r="2.5" />
                <path d="M8.3 6.5l7.2.4M7.2 8.2l2.8 7.5M16.5 9l-4 7" />
              </svg>
            </div>
            <span className="font-semibold text-[15px] tracking-tight text-neutral-900">Graphy</span>
          </div>

          <div className="flex items-center gap-4">
            <a
              href="#coverage"
              className="hidden sm:inline text-[13px] text-neutral-600 hover:text-neutral-900 transition-colors"
            >
              Algorithms
            </a>
            <button
              type="button"
              onClick={onEnter}
              className="px-3.5 py-1.5 text-[13px] font-medium bg-neutral-900 text-white rounded-lg hover:bg-neutral-800 transition-colors"
            >
              Open Workbench
            </button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="border-b border-neutral-200/80 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-5">
              <h1 className="text-3xl sm:text-5xl font-semibold text-neutral-900 tracking-tight leading-[1.1]">
                Visualize algorithms.
                <br />
                <span className="text-neutral-400">Trace every state change.</span>
              </h1>
              <p className="text-base text-neutral-600 leading-relaxed max-w-xl">
                Build custom graphs and arrays, step forward or backward through execution traces, and inspect complexity alongside live visual state transitions.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={onEnter}
                  className="px-5 py-2.5 text-sm font-medium bg-neutral-900 text-white rounded-lg hover:bg-neutral-800 transition-colors"
                >
                  Start Visualizing
                </button>
                <a
                  href="#coverage"
                  className="px-5 py-2.5 text-sm font-medium bg-neutral-100 text-neutral-800 rounded-lg hover:bg-neutral-200/70 transition-colors border border-neutral-200/80"
                >
                  Explore Coverage
                </a>
              </div>
            </div>

            {/* Live Preview Window */}
            <div className="lg:col-span-6">
              <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden shadow-sm">
                <div className="px-4 py-2.5 border-b border-neutral-200/80 bg-neutral-50/70 flex items-center justify-between">
                  <div className="inline-flex p-0.5 bg-neutral-200/60 rounded-lg">
                    <button
                      type="button"
                      onClick={() => setPreviewType('graph')}
                      className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                        previewType === 'graph'
                          ? 'bg-white text-neutral-900 shadow-sm'
                          : 'text-neutral-600 hover:text-neutral-900'
                      }`}
                    >
                      Graph Traversal
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewType('sorting')}
                      className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                        previewType === 'sorting'
                          ? 'bg-white text-neutral-900 shadow-sm'
                          : 'text-neutral-600 hover:text-neutral-900'
                      }`}
                    >
                      Sorting
                    </button>
                  </div>
                  <div className="flex items-center gap-3 text-[11px] text-neutral-500">
                    <span className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-[#0071e3]" />
                      Active
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-[#34c759]" />
                      Done
                    </span>
                  </div>
                </div>

                <div className="p-6 bg-white">
                  {previewType === 'sorting' ? <SortingPreview /> : <GraphPreview />}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Algorithm Coverage Matrix */}
      <section id="coverage" className="py-14 sm:py-16 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <h2 className="text-2xl font-semibold text-neutral-900 tracking-tight">
                Algorithm Coverage
              </h2>
              <p className="text-sm text-neutral-500 mt-1">
                Graph theory, pathfinding, sorting, and searching in one workbench.
              </p>
            </div>
            <span className="text-xs font-mono text-neutral-500">
              22 algorithms across 2 interactive studios
            </span>
          </div>

          <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-neutral-200/80">
            {CATEGORIES.map((cat, idx) => (
              <div
                key={cat.title}
                className={`p-6 space-y-3 ${idx >= 2 ? 'md:border-t md:border-neutral-200/80' : ''}`}
              >
                <h3 className="text-base font-semibold text-neutral-900">{cat.title}</h3>
                <p className="text-sm text-neutral-600 leading-relaxed">{cat.description}</p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {cat.items.map((item) => (
                    <span
                      key={item}
                      className="text-xs font-mono bg-neutral-100 border border-neutral-200/70 text-neutral-700 px-2 py-0.5 rounded-md"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Trace + Complexity Spec */}
      <section className="py-14 sm:py-16 px-4 sm:px-6 bg-white border-y border-neutral-200/80">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-6 space-y-6">
            <div>
              <h2 className="text-2xl font-semibold text-neutral-900 tracking-tight">
                Built for deterministic inspection
              </h2>
              <p className="text-sm text-neutral-600 mt-1.5 leading-relaxed">
                Every frame maps directly to a recorded algorithm step. Scrub forward or backward without losing state.
              </p>
            </div>

            <InteractiveTraceDemo />
          </div>

          <div className="lg:col-span-6 space-y-5">
            <div className="border border-neutral-200 rounded-xl overflow-hidden divide-y divide-neutral-200/80">
              <div className="p-4 bg-neutral-50/70">
                <div className="text-[11px] font-medium uppercase tracking-wider text-neutral-500 mb-2.5">
                  Complexity Breakdown
                </div>
                <div className="grid grid-cols-3 border border-neutral-200 rounded-lg overflow-hidden divide-x divide-neutral-200 bg-white">
                  <div className="p-2.5 text-center">
                    <div className="text-[10px] uppercase tracking-wider text-neutral-400">Best</div>
                    <div className="font-mono text-xs text-[#248a3d] font-medium mt-0.5">O(n)</div>
                  </div>
                  <div className="p-2.5 text-center">
                    <div className="text-[10px] uppercase tracking-wider text-neutral-400">Average</div>
                    <div className="font-mono text-xs text-[#c97a00] font-medium mt-0.5">O(n²)</div>
                  </div>
                  <div className="p-2.5 text-center">
                    <div className="text-[10px] uppercase tracking-wider text-neutral-400">Worst</div>
                    <div className="font-mono text-xs text-[#d70015] font-medium mt-0.5">O(n²)</div>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-[#18181b]">
                <div className="text-[11px] font-medium uppercase tracking-wider text-neutral-400 mb-2">
                  Reference Pseudocode
                </div>
                <pre className="text-xs font-mono text-neutral-200 overflow-x-auto leading-relaxed">
{`for i = 0 to n - 1:
  for j = 0 to n - i - 1:
    if arr[j] > arr[j + 1]:
      swap(arr[j], arr[j + 1])`}
                </pre>
              </div>
            </div>

            <ol className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              {[
                { step: '01', title: 'Choose Algorithm', desc: 'Pick traversal, analysis, sorting, or search.' },
                { step: '02', title: 'Configure Input', desc: 'Paste edge lists, build trees, or set custom arrays.' },
                { step: '03', title: 'Step Through', desc: 'Play, pause, scrub, and inspect state changes.' },
              ].map((item) => (
                <li key={item.step} className="space-y-1">
                  <div className="text-xs font-mono text-neutral-400">{item.step}</div>
                  <div className="text-sm font-semibold text-neutral-900">{item.title}</div>
                  <p className="text-xs text-neutral-500 leading-relaxed">{item.desc}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* Footer CTA */}
      <footer className="py-10 px-4 sm:px-6 bg-[#f5f5f7]">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="text-sm font-semibold text-neutral-900">Ready to inspect an algorithm?</div>
            <p className="text-xs text-neutral-500 mt-0.5">
              Open the workbench immediately — no account required.
            </p>
          </div>
          <button
            type="button"
            onClick={onEnter}
            className="px-5 py-2.5 text-sm font-medium bg-neutral-900 text-white rounded-lg hover:bg-neutral-800 transition-colors"
          >
            Launch Graphy
          </button>
        </div>
      </footer>
    </div>
  );
}

export default LandingPage;
