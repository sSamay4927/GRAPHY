import { useState, useCallback, useEffect, useRef } from 'react';
import { api } from '../services/api';

/**
 * Hook for algorithm execution and playback
 */
export function useAlgorithm(graph) {
  const [algorithmResult, setAlgorithmResult] = useState(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1); // 0.5x, 1x, 2x
  const [nodeStates, setNodeStates] = useState({});
  const [edgeStates, setEdgeStates] = useState({});
  
  const playIntervalRef = useRef(null);

  const totalSteps = algorithmResult?.result?.steps?.length || 0;
  const steps = algorithmResult?.result?.steps || [];

  /**
   * Update visualization states based on current step
   */
  const updateStates = useCallback((stepIndex) => {
    if (!steps.length || stepIndex < 0 || stepIndex >= steps.length) {
      return;
    }

    const step = steps[stepIndex];
    
    // Update node states
    if (step.nodeStates) {
      setNodeStates(step.nodeStates);
    }

    // Update edge states based on step type
    setEdgeStates(prevEdgeStates => {
      const newEdgeStates = { ...prevEdgeStates };
      
      if (step.edge) {
        const edgeKey = `${step.edge.source}-${step.edge.target}`;
        newEdgeStates[edgeKey] = step.type === 'relax' || step.type === 'add-edge' 
          ? 'active' 
          : 'visited';
      }

      if (step.addedEdge) {
        const edgeKey = `${step.addedEdge.source}-${step.addedEdge.target}`;
        newEdgeStates[edgeKey] = 'mst';
      }

      return newEdgeStates;
    });
  }, [steps]);

  /**
   * Execute an algorithm
   */
  const executeAlgorithm = useCallback(async (algorithmName, graphData, options = {}) => {
    try {
      // Reset state
      setCurrentStep(0);
      setIsPlaying(false);
      setNodeStates({});
      setEdgeStates({});

      const result = await api.algorithm.execute(algorithmName, graphData, options);
      
      if (result.success) {
        setAlgorithmResult(result);
        
        // Set initial states from first step
        if (result.result?.steps?.[0]?.nodeStates) {
          setNodeStates(result.result.steps[0].nodeStates);
        }
      }
      
      return result;
    } catch (error) {
      console.error('Algorithm execution failed:', error);
      return { success: false, error: error.message };
    }
  }, []);

  /**
   * Playback controls
   */
  const play = useCallback(() => {
    if (currentStep >= totalSteps - 1) {
      setCurrentStep(0);
    }
    setIsPlaying(true);
  }, [currentStep, totalSteps]);

  const pause = useCallback(() => {
    setIsPlaying(false);
  }, []);

  const reset = useCallback(() => {
    setIsPlaying(false);
    setCurrentStep(0);
    setNodeStates({});
    setEdgeStates({});
    
    if (steps[0]?.nodeStates) {
      setNodeStates(steps[0].nodeStates);
    }
  }, [steps]);

  const stepForward = useCallback(() => {
    if (currentStep < totalSteps - 1) {
      const newStep = currentStep + 1;
      setCurrentStep(newStep);
      updateStates(newStep);
    }
  }, [currentStep, totalSteps, updateStates]);

  const stepBackward = useCallback(() => {
    if (currentStep > 0) {
      const newStep = currentStep - 1;
      setCurrentStep(newStep);
      updateStates(newStep);
    }
  }, [currentStep, updateStates]);

  const setStep = useCallback((step) => {
    const clampedStep = Math.max(0, Math.min(step, totalSteps - 1));
    setCurrentStep(clampedStep);
    updateStates(clampedStep);
  }, [totalSteps, updateStates]);

  /**
   * Auto-play effect
   */
  useEffect(() => {
    if (isPlaying && totalSteps > 0) {
      const interval = 1000 / playbackSpeed;
      
      playIntervalRef.current = setInterval(() => {
        setCurrentStep(prev => {
          const next = prev + 1;
          if (next >= totalSteps) {
            setIsPlaying(false);
            return prev;
          }
          updateStates(next);
          return next;
        });
      }, interval);

      return () => {
        if (playIntervalRef.current) {
          clearInterval(playIntervalRef.current);
        }
      };
    }
  }, [isPlaying, totalSteps, playbackSpeed, updateStates]);

  /**
   * Get current step data
   */
  const getCurrentStepData = useCallback(() => {
    if (!steps.length || currentStep < 0 || currentStep >= steps.length) {
      return null;
    }
    return steps[currentStep];
  }, [steps, currentStep]);

  return {
    algorithmResult,
    currentStep,
    totalSteps,
    isPlaying,
    playbackSpeed,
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
    getCurrentStepData,
  };
}

export default useAlgorithm;
