import { useState, useCallback } from 'react';
import { api } from '../services/api';

/**
 * Hook for agent decision system
 */
export function useAgent() {
  const [decision, setDecision] = useState(null);
  const [isDeciding, setIsDeciding] = useState(false);
  const [error, setError] = useState(null);

  /**
   * Request a decision from the agent
   */
  const requestDecision = useCallback(async (graph, goal, options = {}) => {
    setIsDeciding(true);
    setError(null);

    try {
      const result = await api.agent.decide(graph, goal, options);
      
      if (result.success) {
        setDecision(result.decision);
      } else {
        setError(result.error || 'Decision failed');
      }
      
      return result;
    } catch (err) {
      setError(err.message);
      return { success: false, error: err.message };
    } finally {
      setIsDeciding(false);
    }
  }, []);

  /**
   * Let agent decide and execute
   */
  const executeWithAgent = useCallback(async (graph, goal, options = {}) => {
    setIsDeciding(true);
    setError(null);

    try {
      const result = await api.agent.execute(graph, goal, options);
      
      if (result.success) {
        setDecision(result.decision);
      } else {
        setError(result.error || 'Execution failed');
      }
      
      return result;
    } catch (err) {
      setError(err.message);
      return { success: false, error: err.message };
    } finally {
      setIsDeciding(false);
    }
  }, []);

  /**
   * Get comparison suggestion
   */
  const suggestComparison = useCallback(async (graph, goal) => {
    try {
      const result = await api.agent.suggestComparison(graph, goal);
      return result;
    } catch (err) {
      return { success: false, error: err.message };
    }
  }, []);

  /**
   * Clear decision
   */
  const clearDecision = useCallback(() => {
    setDecision(null);
    setError(null);
  }, []);

  return {
    decision,
    isDeciding,
    error,
    requestDecision,
    executeWithAgent,
    suggestComparison,
    clearDecision,
  };
}

export default useAgent;
