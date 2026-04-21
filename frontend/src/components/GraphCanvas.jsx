import { useRef, useEffect, useState } from 'react';
import GraphRenderer from '../core/GraphRenderer';

/**
 * GraphCanvas - React wrapper for D3.js + Canvas graph visualization
 * CS Academy-style smooth physics with Apple-like polish
 */
function GraphCanvas({ graph, nodeStates, edgeStates, currentStep, onNodeClick }) {
  const containerRef = useRef(null);
  const rendererRef = useRef(null);
  const [isReady, setIsReady] = useState(false);

  // Initialize renderer
  useEffect(() => {
    if (!containerRef.current) return;

    // Create renderer instance
    const renderer = new GraphRenderer(containerRef.current, {
      directed: graph?.directed || false,
      weighted: graph?.weighted || false,
    });

    // Set callbacks
    renderer.onNodeClick = (node) => {
      if (onNodeClick) {
        onNodeClick(node.id);
      }
    };

    rendererRef.current = renderer;
    setIsReady(true);

    // Handle window resize
    const handleResize = () => {
      renderer.resize();
    };

    window.addEventListener('resize', handleResize);

    // Cleanup
    return () => {
      window.removeEventListener('resize', handleResize);
      renderer.destroy();
      rendererRef.current = null;
    };
  }, []);

  // Update graph data when it changes
  useEffect(() => {
    if (!rendererRef.current || !graph) return;

    rendererRef.current.render(graph, {
      directed: graph.directed || false,
      weighted: graph.weighted || false,
    });
  }, [graph, graph?.nodes?.length, graph?.edges?.length, graph?.directed, graph?.weighted]);

  // Update node states
  useEffect(() => {
    if (!rendererRef.current) return;
    rendererRef.current.setNodeStates(nodeStates);
  }, [nodeStates, currentStep]);

  // Update edge states
  useEffect(() => {
    if (!rendererRef.current) return;
    rendererRef.current.setEdgeStates(edgeStates);
  }, [edgeStates, currentStep]);

  // Empty state
  if (!graph?.nodes?.length) {
    return (
      <div 
        ref={containerRef}
        className="flex items-center justify-center h-full text-neutral-400"
        style={{ minHeight: '350px' }}
      >
        <div className="text-center">
          <svg className="w-12 h-12 mx-auto mb-3 text-neutral-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" 
              d="M7.5 14.25v2.25m3-4.5v4.5m3-6.75v6.75m3-9v9M6 20.25h12A2.25 2.25 0 0020.25 18V6A2.25 2.25 0 0018 3.75H6A2.25 2.25 0 003.75 6v12A2.25 2.25 0 006 20.25z" />
          </svg>
          <p className="text-sm text-neutral-500 font-medium">No graph to display</p>
          <p className="text-xs text-neutral-400 mt-1">Build or generate a graph to begin</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full" style={{ minHeight: '350px' }}>
      <div 
        ref={containerRef}
        className="w-full h-full"
        style={{ minHeight: '350px' }}
      />

      {/* Legend */}
      <div 
        className="absolute bottom-1 left-1 flex gap-3 text-[10px] bg-white/95 backdrop-blur-sm px-2 py-1.5 rounded-md border border-neutral-200/60"
        style={{
          boxShadow: '0 1px 2px rgba(0,0,0,0.04)',
          fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif',
          zIndex: 10,
        }}
      >
        <div className="flex items-center gap-1">
          <div className="w-2 h-2 rounded-full bg-white border border-black" />
          <span className="text-neutral-500">Unvisited</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-2 h-2 rounded-full bg-[#0071e3]" />
          <span className="text-neutral-500">Visiting</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-2 h-2 rounded-full bg-[#34c759]" />
          <span className="text-neutral-500">Visited</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-2 h-2 rounded-full bg-[#ff9f0a]" />
          <span className="text-neutral-500">Discovered</span>
        </div>
      </div>

      {/* Instructions hint */}
      <div 
        className="absolute top-3 right-3 text-xs text-neutral-400 bg-white/80 backdrop-blur-sm px-2.5 py-1.5 rounded-md border border-neutral-200/40"
        style={{
          fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif',
        }}
      >
        Drag nodes to reposition
      </div>
    </div>
  );
}

export default GraphCanvas;
