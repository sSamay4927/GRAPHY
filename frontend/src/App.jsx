import { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Header from './components/Header';
import GraphBuilder from './components/GraphBuilder';
import GraphCanvas from './components/GraphCanvas';
import AgentPanel from './components/AgentPanel';
import ControlPanel from './components/ControlPanel';
import AlgorithmVisualizer from './components/AlgorithmVisualizer';
import AlgorithmReference from './components/AlgorithmReference';
import LandingPage from './components/LandingPage';
import { useGraph } from './hooks/useGraph';
import { useAlgorithm } from './hooks/useAlgorithm';

function App() {
  const [showLanding, setShowLanding] = useState(true);
  const [activeTab, setActiveTab] = useState('visualize');
  const [isRunningAlgorithm, setIsRunningAlgorithm] = useState(false);
  const [selectedAlgorithm, setSelectedAlgorithm] = useState('bfs');
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'light');

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme(theme === 'dark' ? 'light' : 'dark');

  const {
    graph,
    setGraph,
    analysis,
    updateNode,
    nodeNotation,
    changeNodeNotation,
  } = useGraph();

  const {
    currentStep,
    totalSteps,
    isPlaying,
    playbackSpeed,
    algorithmResult,
    nodeStates,
    edgeStates,
    executeAlgorithm,
    play,
    pause,
    reset,
    stepForward,
    stepBackward,
    setStep,
    setPlaybackSpeed,
  } = useAlgorithm(graph);

  const handleRunAlgorithm = useCallback(async (algorithmName, graphData) => {
    if (!graphData) return;
    setIsRunningAlgorithm(true);
    try {
      await executeAlgorithm(algorithmName, graphData);
    } finally {
      setIsRunningAlgorithm(false);
    }
  }, [executeAlgorithm]);

  if (showLanding) {
    return <LandingPage onEnter={() => setShowLanding(false)} />;
  }

  return (
    <div className="min-h-screen bg-[#f5f5f7] flex flex-col">
      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        theme={theme}
        onToggleTheme={toggleTheme}
        onLogoClick={() => setShowLanding(true)}
      />

      <main className="flex-1 w-full max-w-[1600px] mx-auto px-3 sm:px-5 py-4">
        <AnimatePresence mode="wait">
          {activeTab === 'visualize' ? (
            <motion.div
              key="visualize"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="space-y-4"
            >
              {/* Primary 3-Pane Workbench */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-start">
                {/* Left Inspector: Graph & Tree Builder + Properties */}
                <aside className="lg:col-span-3">
                  <GraphBuilder
                    graph={graph}
                    onGraphChange={setGraph}
                    analysis={analysis}
                    nodeNotation={nodeNotation}
                    onNotationChange={changeNodeNotation}
                  />
                </aside>

                {/* Center Stage + Right Execution Rail */}
                <div className="lg:col-span-9 grid grid-cols-1 xl:grid-cols-9 gap-3 items-start">
                  {/* Center: Canvas + Transport Controls */}
                  <div className="xl:col-span-6 space-y-3">
                    <div className="card overflow-hidden">
                      <div className="h-[460px] sm:h-[500px] bg-white">
                        <GraphCanvas
                          graph={graph}
                          nodeStates={nodeStates}
                          edgeStates={edgeStates}
                          currentStep={currentStep}
                          onNodeClick={updateNode}
                        />
                      </div>
                    </div>

                    <ControlPanel
                      currentStep={currentStep}
                      totalSteps={totalSteps}
                      isPlaying={isPlaying}
                      playbackSpeed={playbackSpeed}
                      onPlay={play}
                      onPause={pause}
                      onReset={reset}
                      onStepForward={stepForward}
                      onStepBackward={stepBackward}
                      onStepChange={setStep}
                      onSpeedChange={setPlaybackSpeed}
                      algorithmResult={algorithmResult}
                      selectedAlgorithm={selectedAlgorithm}
                      onAlgorithmSelect={setSelectedAlgorithm}
                    />
                  </div>

                  {/* Right Rail: Algorithm Execution & Graph Inventory */}
                  <aside className="xl:col-span-3">
                    <AgentPanel
                      graph={graph}
                      isRunning={isRunningAlgorithm}
                      onRunAlgorithm={handleRunAlgorithm}
                      selectedAlgorithm={selectedAlgorithm}
                      onAlgorithmSelect={setSelectedAlgorithm}
                    />
                  </aside>
                </div>
              </div>

              {/* Full-Width Algorithm Reference Documentation */}
              <AlgorithmReference />
            </motion.div>
          ) : (
            <motion.div
              key="algorithms"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              <AlgorithmVisualizer />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

export default App;
