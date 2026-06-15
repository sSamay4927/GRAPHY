import { motion } from 'framer-motion';

/**
 * Control Panel — Transport bar, timeline scrubber, step trace, and execution metrics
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
}) {
  const progress = totalSteps > 1 ? (currentStep / (totalSteps - 1)) * 100 : totalSteps === 1 ? 100 : 0;
  const currentStepData = algorithmResult?.result?.steps?.[currentStep];

  return (
    <div className="card overflow-hidden divide-y divide-neutral-200/70">
      {/* Top Transport & Scrubber */}
      <div className="p-3.5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Transport Buttons */}
          <div className="flex items-center gap-1.5">
            <ControlButton onClick={onReset} disabled={totalSteps === 0} title="Reset">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                />
              </svg>
            </ControlButton>

            <ControlButton
              onClick={onStepBackward}
              disabled={currentStep === 0 || totalSteps === 0}
              title="Step Back"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
              </svg>
            </ControlButton>

            <button
              type="button"
              onClick={isPlaying ? onPause : onPlay}
              disabled={totalSteps === 0}
              title={isPlaying ? 'Pause' : 'Play'}
              className="h-8 px-3.5 rounded-lg bg-neutral-900 text-white hover:bg-neutral-800 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-1.5 text-xs font-medium transition-colors"
            >
              {isPlaying ? (
                <>
                  <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M6 5h4v14H6V5zm8 0h4v14h-4V5z" />
                  </svg>
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                  <span>Play</span>
                </>
              )}
            </button>

            <ControlButton
              onClick={onStepForward}
              disabled={currentStep >= totalSteps - 1 || totalSteps === 0}
              title="Step Forward"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
              </svg>
            </ControlButton>

            <ControlButton
              onClick={() => onStepChange(totalSteps - 1)}
              disabled={totalSteps === 0}
              title="Skip to End"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 5l7 7-7 7M5 5l7 7-7 7" />
              </svg>
            </ControlButton>
          </div>

          {/* Step Readout & Speed */}
          <div className="flex items-center gap-3">
            <span className="text-xs font-mono tabular-nums text-neutral-500">
              Step <span className="text-neutral-900 font-medium">{totalSteps > 0 ? currentStep + 1 : 0}</span> / {totalSteps}
            </span>

            <div className="flex items-center gap-0.5 bg-neutral-100 p-0.5 rounded-lg border border-neutral-200/60">
              {[0.5, 1, 2].map((speed) => (
                <button
                  key={speed}
                  type="button"
                  onClick={() => onSpeedChange(speed)}
                  className={`px-2 py-1 text-[11px] font-mono font-medium rounded-md transition-colors ${
                    playbackSpeed === speed
                      ? 'bg-white text-neutral-900 shadow-sm'
                      : 'text-neutral-500 hover:text-neutral-800'
                  }`}
                >
                  {speed}x
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Scrubber Track */}
        <div className="space-y-1.5">
          <div className="relative h-1 bg-neutral-100 rounded-full overflow-hidden">
            <motion.div
              className="absolute h-full bg-neutral-900 rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.15, ease: 'easeOut' }}
            />
          </div>
          <input
            type="range"
            min={0}
            max={Math.max(0, totalSteps - 1)}
            value={currentStep}
            onChange={(e) => onStepChange(parseInt(e.target.value, 10))}
            disabled={totalSteps === 0}
            aria-label="Algorithm step scrubber"
            className="w-full h-1.5 bg-neutral-200 rounded-full appearance-none cursor-pointer accent-neutral-900 disabled:opacity-40"
          />
        </div>
      </div>

      {/* Step Trace Narration */}
      <div className="px-3.5 py-2.5 bg-neutral-50/50">
        {currentStepData ? (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-[13px] text-neutral-700 leading-snug">{currentStepData.description}</p>
            {currentStepData.currentNode !== undefined && (
              <div className="flex items-center gap-1.5 text-[11px] font-mono">
                <span className="px-2 py-0.5 bg-[#0071e3]/10 text-[#0071e3] rounded font-medium">
                  Node {currentStepData.currentNode}
                </span>
                {currentStepData.distance !== undefined && (
                  <span className="px-2 py-0.5 bg-[#34c759]/10 text-[#248a3d] rounded font-medium">
                    Dist {currentStepData.distance}
                  </span>
                )}
              </div>
            )}
          </div>
        ) : (
          <p className="text-xs text-neutral-400">
            Select an algorithm and click Run to record step-by-step execution trace.
          </p>
        )}
      </div>

      {/* Metrics Footer */}
      {algorithmResult?.result?.metrics && (
        <div className="grid grid-cols-3 divide-x divide-neutral-200/70 text-xs">
          <MetricCell label="Time" value={`${algorithmResult.result.metrics.executionTimeMs?.toFixed(2)} ms`} />
          <MetricCell label="Iterations" value={algorithmResult.result.metrics.iterations} />
          <MetricCell label="Comparisons" value={algorithmResult.result.metrics.comparisons} />
        </div>
      )}
    </div>
  );
}

function ControlButton({ children, onClick, disabled, title }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={title}
      aria-label={title}
      className="w-8 h-8 rounded-lg bg-neutral-100 text-neutral-700 border border-neutral-200/60 flex items-center justify-center hover:bg-neutral-200/70 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
    >
      {children}
    </button>
  );
}

function MetricCell({ label, value }) {
  return (
    <div className="px-3.5 py-2 flex items-center justify-between gap-2">
      <span className="text-[11px] text-neutral-500">{label}</span>
      <span className="font-mono tabular-nums text-neutral-800 font-medium">{value}</span>
    </div>
  );
}

export default ControlPanel;
