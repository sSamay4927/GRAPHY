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
    <div className="min-h-screen bg-[#f5f5f7]">
      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      <main className="px-1 py-3">
        <AnimatePresence mode="wait">
          {activeTab === 'visualize' ? (
            <motion.div
              key="visualize"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="grid grid-cols-12 gap-2 items-stretch"
            >
              <div className="col-span-3 h-full flex flex-col">
                <GraphBuilder
                  graph={graph}
                  onGraphChange={setGraph}
                  analysis={analysis}
                  nodeNotation={nodeNotation}
                  onNotationChange={changeNodeNotation}
                />
              </div>

              <div className="col-span-9 grid grid-cols-9 gap-2">
                <div className="col-span-6 space-y-2">
                  <div className="card min-h-[505px] relative">
                    <GraphCanvas
                      graph={graph}
                      nodeStates={nodeStates}
                      edgeStates={edgeStates}
                      currentStep={currentStep}
                      onNodeClick={updateNode}
                    />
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

                <div className="col-span-3">
                  <AgentPanel
                    graph={graph}
                    isRunning={isRunningAlgorithm}
                    onRunAlgorithm={handleRunAlgorithm}
                    selectedAlgorithm={selectedAlgorithm}
                    onAlgorithmSelect={setSelectedAlgorithm}
                  />
                </div>

                <div className="col-span-9">
                  <AlgorithmReference />
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="algorithms"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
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
