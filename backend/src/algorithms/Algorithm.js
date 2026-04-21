/**
 * Base Algorithm Class
 * Provides common functionality for all algorithms
 */

export class Algorithm {
  constructor(graph, options = {}) {
    this.graph = graph;
    this.options = options;
    this.steps = [];
    this.metrics = {
      startTime: null,
      endTime: null,
      executionTimeMs: 0,
      iterations: 0,
      comparisons: 0,
      swaps: 0,
      queueOperations: 0,
      heapOperations: 0,
      edgeRelaxations: 0,
    };
  }

  /**
   * Record a step for visualization
   */
  recordStep(type, data) {
    this.steps.push({
      stepNumber: this.steps.length + 1,
      type,
      timestamp: performance.now(),
      ...data,
    });
  }

  /**
   * Start execution timing
   */
  startExecution() {
    this.metrics.startTime = performance.now();
  }

  /**
   * End execution timing
   */
  endExecution() {
    this.metrics.endTime = performance.now();
    this.metrics.executionTimeMs = this.metrics.endTime - this.metrics.startTime;
  }

  /**
   * Get execution result
   */
  getResult() {
    return {
      algorithm: this.constructor.name,
      steps: this.steps,
      metrics: this.metrics,
      graph: this.graph.toJSON(),
    };
  }

  /**
   * Execute the algorithm - to be implemented by subclasses
   */
  execute() {
    throw new Error('execute() must be implemented by subclass');
  }
}

export default Algorithm;
