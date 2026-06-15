import { useRef, useEffect, useState } from 'react';
import GraphRenderer from '../core/GraphRenderer';

/**
 * GraphCanvas — React wrapper for D3.js + Canvas graph visualization
 */
function GraphCanvas({ graph, nodeStates, edgeStates, currentStep, onNodeClick }) {
  const containerRef = useRef(null);
  const rendererRef = useRef(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    if (!containerRef.current) return;

    const renderer = new GraphRenderer(containerRef.current, {
      directed: graph?.directed || false,
      weighted: graph?.weighted || false,
    });

    renderer.onNodeClick = (node) => {
      if (onNodeClick) {
        onNodeClick(node.id);
      }
    };

    rendererRef.current = renderer;
    setIsReady(true);

    const handleResize = () => {
      renderer.resize();
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      renderer.destroy();
      rendererRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!rendererRef.current || !graph) return;

    rendererRef.current.render(graph, {
      directed: graph.directed || false,
      weighted: graph.weighted || false,
    });
  }, [graph, graph?.nodes?.length, graph?.edges?.length, graph?.directed, graph?.weighted]);

  useEffect(() => {
    if (!rendererRef.current) return;
    rendererRef.current.setNodeStates(nodeStates);
  }, [nodeStates, currentStep]);

  useEffect(() => {
    if (!rendererRef.current) return;
    rendererRef.current.setEdgeStates(edgeStates);
  }, [edgeStates, currentStep]);

  if (!graph?.nodes?.length) {
    return (
      <div
        ref={containerRef}
        className="flex items-center justify-center h-full text-neutral-400 bg-white"
        style={{ minHeight: '350px' }}
      >
        <div className="text-center px-6">
          <svg
            className="w-10 h-10 mx-auto mb-2.5 text-neutral-300"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.5}
          >
            <circle cx="6" cy="6" r="2.5" />
            <circle cx="18" cy="7" r="2.5" />
            <circle cx="11" cy="18" r="2.5" />
            <path strokeLinecap="round" d="M8.3 6.5l7.2.4M7.2 8.2l2.8 7.5" />
          </svg>
          <p className="text-sm text-neutral-600 font-medium">No graph loaded</p>
          <p className="text-xs text-neutral-400 mt-1">
            Enter an edge list in the inspector to render a graph or tree.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full bg-white" style={{ minHeight: '350px' }}>
      <div
        ref={containerRef}
        className="w-full h-full"
        style={{ minHeight: '350px' }}
      />

      {/* Compact State Legend */}
      <div
        className="absolute bottom-2.5 left-2.5 flex items-center gap-3 text-[11px] bg-white/95 px-2.5 py-1 rounded-md border border-neutral-200/90 text-neutral-600"
        style={{ zIndex: 10 }}
      >
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-white border border-neutral-900" />
          Unvisited
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[#0071e3]" />
          Visiting
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[#34c759]" />
          Visited
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[#ff9f0a]" />
          Discovered
        </span>
      </div>

      {/* Subtle Interaction Hint */}
      <div className="absolute top-2.5 right-2.5 text-[11px] text-neutral-500 bg-white/90 px-2.5 py-1 rounded-md border border-neutral-200/80 pointer-events-none">
        Drag nodes to reposition
      </div>
    </div>
  );
}

export default GraphCanvas;
