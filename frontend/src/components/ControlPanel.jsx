import { useState } from 'react';
import { motion } from 'framer-motion';

/**
 * Control Panel for algorithm playback
 */
function ControlPanel({
  currentStep,
  totalSteps,
  isPlaying,
  playbackSpeed,
  onPlay,
  onPause,
  onReset,
  onStepForward,
  onStepBackward,
  onStepChange,
  onSpeedChange,
  algorithmResult,
  selectedAlgorithm,
  onAlgorithmSelect,
}) {
  const progress = totalSteps > 0 ? (currentStep / (totalSteps - 1)) * 100 : 0;
  const currentStepData = algorithmResult?.result?.steps?.[currentStep];

  return (
    <div className="card min-h-[150px]">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-sm font-semibold text-neutral-800 tracking-tight">Playback</h3>
        
        {/* Speed selector */}
        <div className="flex items-center gap-2.5">
          <span className="text-xs text-neutral-500">Speed</span>
          <div className="flex gap-1 bg-neutral-100 p-0.5 rounded-lg">
            {[0.5, 1, 2].map((speed) => (
              <button
                key={speed}
                onClick={() => onSpeedChange(speed)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-all duration-150 ${
                  playbackSpeed === speed
                    ? 'bg-white text-neutral-900 shadow-sm'
                    : 'text-neutral-500 hover:text-neutral-700'
                }`}
              >
                {speed}x
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Progress bar */}
      <div className="mb-2">
        <div className="relative h-1 bg-neutral-100 rounded-full overflow-hidden">
          <motion.div
            className="absolute h-full bg-neutral-800 rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.15, ease: 'easeOut' }}
          />
        </div>
        <div className="flex justify-between mt-1 text-xs text-neutral-400">
          <span>Step {currentStep + 1}</span>
          <span>of {totalSteps || 1}</span>
        </div>
      </div>

      {/* Scrubber */}
      <input
        type="range"
        min={0}
        max={Math.max(0, totalSteps - 1)}
        value={currentStep}
        onChange={(e) => onStepChange(parseInt(e.target.value))}
        disabled={totalSteps === 0}
        className="w-full h-1 bg-neutral-200 rounded-full appearance-none cursor-pointer accent-neutral-900 mb-2"
      />

      {/* Playback controls */}
      <div className="flex items-center justify-center gap-2">
        {/* Reset */}
        <ControlButton onClick={onReset} disabled={totalSteps === 0} title="Reset">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
        </ControlButton>

        {/* Step backward */}
        <ControlButton onClick={onStepBackward} disabled={currentStep === 0 || totalSteps === 0} title="Step Back">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </ControlButton>

        {/* Play/Pause */}
        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={isPlaying ? onPause : onPlay}
          disabled={totalSteps === 0}
          className="w-11 h-11 rounded-full bg-neutral-900 text-white flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed shadow-sm"
          title={isPlaying ? 'Pause' : 'Play'}
        >
          {isPlaying ? (
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" />
            </svg>
          ) : (
            <svg className="w-5 h-5 ml-0.5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M8 5v14l11-7z" />
            </svg>
          )}
        </motion.button>

        {/* Step forward */}
        <ControlButton onClick={onStepForward} disabled={currentStep >= totalSteps - 1 || totalSteps === 0} title="Step Forward">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </ControlButton>

        {/* Skip to end */}
        <ControlButton onClick={() => onStepChange(totalSteps - 1)} disabled={totalSteps === 0} title="Skip to End">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 5l7 7-7 7M5 5l7 7-7 7" />
          </svg>
        </ControlButton>
      </div>

      {/* Current step description */}
      {currentStepData && (
        <motion.div
          key={currentStep}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.15 }}
          className="mt-2 pt-2 border-t border-neutral-100"
        >
          <div className="text-xs text-neutral-500 mb-1 font-medium">Current Step</div>
          <p className="text-sm text-neutral-700 leading-relaxed">{currentStepData.description}</p>
          
          {currentStepData.currentNode !== undefined && (
            <div className="mt-1.5 flex items-center gap-2 text-xs">
              <span className="px-2 py-0.5 bg-blue-50 text-blue-700 rounded-lg font-mono font-medium">
                Node: {currentStepData.currentNode}
              </span>
              {currentStepData.distance !== undefined && (
                <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 rounded-lg font-mono font-medium">
                  Distance: {currentStepData.distance}
                </span>
              )}
            </div>
          )}
        </motion.div>
      )}

      {/* Algorithm metrics */}
      {algorithmResult?.result?.metrics && (
        <div className="mt-2 pt-2 border-t border-neutral-100">
          <div className="text-xs text-neutral-500 mb-1 font-medium">Metrics</div>
          <div className="grid grid-cols-3 gap-1 text-xs">
            <MetricBadge label="Time" value={`${algorithmResult.result.metrics.executionTimeMs?.toFixed(2)}ms`} />
            <MetricBadge label="Iterations" value={algorithmResult.result.metrics.iterations} />
            <MetricBadge label="Comparisons" value={algorithmResult.result.metrics.comparisons} />
          </div>
        </div>
      )}
    </div>
  );
}

function ControlButton({ children, onClick, disabled, title }) {
  return (
    <motion.button
      whileHover={{ scale: 1.08 }}
      whileTap={{ scale: 0.92 }}
      onClick={onClick}
      disabled={disabled}
      title={title}
      className="w-9 h-9 rounded-full bg-neutral-100 text-neutral-600 flex items-center justify-center hover:bg-neutral-200 disabled:opacity-40 disabled:cursor-not-allowed transition-colors duration-150"
    >
      {children}
    </motion.button>
  );
}

function MetricBadge({ label, value }) {
  return (
    <div className="bg-neutral-50 rounded-lg px-2 py-1">
      <div className="text-neutral-400 text-[10px] font-medium uppercase tracking-wide">{label}</div>
      <div className="text-neutral-700 font-mono text-xs mt-0.5">{value}</div>
    </div>
  );
}

export default ControlPanel;
