/**
 * Graph Analysis Algorithms
 * Cycle Detection, Connected Components, Bipartite Check, Topological Sort
 */

import Algorithm from './Algorithm.js';

/**
 * Cycle Detection Algorithm
 */
export class CycleDetection extends Algorithm {
  execute() {
    this.startExecution();

    const result = this.graph.directed 
      ? this.detectCycleDirected() 
      : this.detectCycleUndirected();

    this.endExecution();
    return { ...this.getResult(), ...result };
  }

  detectCycleDirected() {
    const WHITE = 0, GRAY = 1, BLACK = 2;
    const color = new Map();
    const parent = new Map();
    let cycleNodes = [];
    let hasCycle = false;

    for (const nodeId of this.graph.nodes.keys()) {
      color.set(nodeId, WHITE);
      parent.set(nodeId, null);
    }

    this.recordStep('init', {
      description: 'Initialize cycle detection (directed graph - using colors)',
      nodeStates: this.colorToStates(color),
    });

    const dfs = (node) => {
      this.metrics.iterations++;
      color.set(node, GRAY);

      this.recordStep('visit', {
        description: `Visit node ${node} (mark GRAY - in progress)`,
        currentNode: node,
        nodeStates: this.colorToStates(color),
      });

      for (const { target } of this.graph.getNeighbors(node)) {
        this.metrics.comparisons++;
        parent.set(target, node);

        if (color.get(target) === GRAY) {
          // Found cycle
          hasCycle = true;
          cycleNodes = this.extractCycle(node, target, parent);

          this.recordStep('cycle-found', {
            description: `Cycle detected: back edge ${node} → ${target}`,
            currentNode: node,
            cycleEdge: { source: node, target },
            cycleNodes,
            nodeStates: this.colorToStates(color),
          });
          return true;
        }

        if (color.get(target) === WHITE) {
          if (dfs(target)) return true;
        }
      }

      color.set(node, BLACK);

      this.recordStep('finish', {
        description: `Finish node ${node} (mark BLACK - done)`,
        currentNode: node,
        nodeStates: this.colorToStates(color),
      });

      return false;
    };

    for (const nodeId of this.graph.nodes.keys()) {
      if (color.get(nodeId) === WHITE) {
        if (dfs(nodeId)) break;
      }
    }

    this.recordStep('complete', {
      description: hasCycle ? 'Cycle detected in graph' : 'No cycle found - graph is acyclic',
      hasCycle,
      cycleNodes,
      nodeStates: this.colorToStates(color),
    });

    return { hasCycle, cycleNodes };
  }

  detectCycleUndirected() {
    const visited = new Set();
    const parent = new Map();
    let cycleNodes = [];
    let hasCycle = false;

    this.recordStep('init', {
      description: 'Initialize cycle detection (undirected graph - using parent tracking)',
      nodeStates: this.getNodeStates(visited),
    });

    const dfs = (node, parentNode) => {
      this.metrics.iterations++;
      visited.add(node);
      parent.set(node, parentNode);

      this.recordStep('visit', {
        description: `Visit node ${node} (parent: ${parentNode ?? 'none'})`,
        currentNode: node,
        parentNode,
        nodeStates: this.getNodeStates(visited, new Set([node])),
      });

      for (const { target } of this.graph.getNeighbors(node)) {
        this.metrics.comparisons++;

        if (!visited.has(target)) {
          if (dfs(target, node)) return true;
        } else if (target !== parentNode) {
          // Found cycle
          hasCycle = true;
          cycleNodes = this.extractCycleUndirected(node, target, parent);

          this.recordStep('cycle-found', {
            description: `Cycle detected: edge ${node} - ${target} closes a cycle`,
            currentNode: node,
            cycleEdge: { source: node, target },
            cycleNodes,
            nodeStates: this.getNodeStates(visited, new Set([node])),
          });
          return true;
        }
      }

      return false;
    };

    for (const nodeId of this.graph.nodes.keys()) {
      if (!visited.has(nodeId)) {
        if (dfs(nodeId, null)) break;
      }
    }

    this.recordStep('complete', {
      description: hasCycle ? 'Cycle detected in graph' : 'No cycle found - graph is acyclic',
      hasCycle,
      cycleNodes,
      nodeStates: this.getNodeStates(visited),
    });

    return { hasCycle, cycleNodes };
  }

  extractCycle(current, cycleStart, parent) {
    const cycle = [cycleStart];
    let node = current;
    while (node !== cycleStart && node !== null) {
      cycle.push(node);
      node = parent.get(node);
    }
    return cycle.reverse();
  }

  extractCycleUndirected(current, cycleStart, parent) {
    const cycle = [current, cycleStart];
    let node = parent.get(current);
    while (node !== cycleStart && node !== null) {
      cycle.push(node);
      node = parent.get(node);
    }
    return cycle;
  }

  colorToStates(color) {
    const states = {};
    for (const [nodeId, c] of color) {
      if (c === 0) states[nodeId] = 'unvisited';
      else if (c === 1) states[nodeId] = 'visiting';
      else states[nodeId] = 'visited';
    }
    return states;
  }

  getNodeStates(visited, current = new Set()) {
    const states = {};
    for (const nodeId of this.graph.nodes.keys()) {
      if (current.has(nodeId)) states[nodeId] = 'visiting';
      else if (visited.has(nodeId)) states[nodeId] = 'visited';
      else states[nodeId] = 'unvisited';
    }
    return states;
  }

  static get metadata() {
    return {
      name: 'CycleDetection',
      fullName: 'Cycle Detection',
      category: 'analysis',
      timeComplexity: 'O(V + E)',
      spaceComplexity: 'O(V)',
      description: 'Detects if a graph contains a cycle.',
      useCases: ['Deadlock detection', 'Dependency resolution', 'Validating DAGs'],
    };
  }
}

/**
 * Connected Components Algorithm
 */
export class ConnectedComponents extends Algorithm {
  execute() {
    this.startExecution();

    const visited = new Set();
    const componentId = new Map();
    const components = [];
    let currentComponent = 0;

    this.recordStep('init', {
      description: 'Initialize connected components search',
      nodeStates: this.getNodeStates(visited),
    });

    for (const nodeId of this.graph.nodes.keys()) {
      if (!visited.has(nodeId)) {
        const component = [];
        this.bfs(nodeId, visited, component, componentId, currentComponent);
        components.push(component);

        this.recordStep('component-found', {
          description: `Found component ${currentComponent + 1} with ${component.length} nodes`,
          componentNumber: currentComponent + 1,
          componentNodes: component,
          nodeStates: this.getNodeStates(visited),
        });

        currentComponent++;
      }
    }

    this.recordStep('complete', {
      description: `Found ${components.length} connected component(s)`,
      componentCount: components.length,
      components,
      nodeStates: this.getNodeStates(visited),
    });

    this.endExecution();

    return {
      ...this.getResult(),
      componentCount: components.length,
      components,
      componentId: Object.fromEntries(componentId),
    };
  }

  bfs(start, visited, component, componentId, compNum) {
    const queue = [start];
    visited.add(start);
    componentId.set(start, compNum);

    while (queue.length > 0) {
      this.metrics.iterations++;
      const current = queue.shift();
      component.push(current);

      for (const { target } of this.graph.getNeighbors(current)) {
        this.metrics.comparisons++;
        if (!visited.has(target)) {
          visited.add(target);
          componentId.set(target, compNum);
          queue.push(target);
        }
      }
    }
  }

  getNodeStates(visited) {
    const states = {};
    for (const nodeId of this.graph.nodes.keys()) {
      states[nodeId] = visited.has(nodeId) ? 'visited' : 'unvisited';
    }
    return states;
  }

  static get metadata() {
    return {
      name: 'ConnectedComponents',
      fullName: 'Connected Components',
      category: 'analysis',
      timeComplexity: 'O(V + E)',
      spaceComplexity: 'O(V)',
      description: 'Finds all connected components in an undirected graph.',
      useCases: ['Network analysis', 'Image segmentation', 'Social network clusters'],
    };
  }
}

/**
 * Bipartite Check Algorithm
 */
export class BipartiteCheck extends Algorithm {
  execute() {
    this.startExecution();

    const color = new Map();
    let isBipartite = true;
    let conflictEdge = null;
    const partition = [[], []];

    this.recordStep('init', {
      description: 'Initialize bipartite check (2-coloring)',
      nodeStates: this.getColorStates(color),
    });

    for (const nodeId of this.graph.nodes.keys()) {
      if (color.has(nodeId)) continue;

      const queue = [nodeId];
      color.set(nodeId, 0);

      while (queue.length > 0 && isBipartite) {
        this.metrics.iterations++;
        const current = queue.shift();
        const currentColor = color.get(current);
        partition[currentColor].push(current);

        this.recordStep('color', {
          description: `Color node ${current} with color ${currentColor}`,
          currentNode: current,
          color: currentColor,
          nodeStates: this.getColorStates(color, new Set([current])),
        });

        for (const { target } of this.graph.getNeighbors(current)) {
          this.metrics.comparisons++;

          if (!color.has(target)) {
            color.set(target, 1 - currentColor);
            queue.push(target);
          } else if (color.get(target) === currentColor) {
            isBipartite = false;
            conflictEdge = { source: current, target };

            this.recordStep('conflict', {
              description: `Conflict: edge ${current} - ${target} has same color on both ends`,
              conflictEdge,
              nodeStates: this.getColorStates(color, new Set([current, target])),
            });
            break;
          }
        }
      }

      if (!isBipartite) break;
    }

    this.recordStep('complete', {
      description: isBipartite 
        ? 'Graph is bipartite' 
        : 'Graph is NOT bipartite',
      isBipartite,
      partition: isBipartite ? partition : null,
      conflictEdge,
      nodeStates: this.getColorStates(color),
    });

    this.endExecution();

    return {
      ...this.getResult(),
      isBipartite,
      partition: isBipartite ? partition : null,
      conflictEdge,
    };
  }

  getColorStates(color, current = new Set()) {
    const states = {};
    for (const nodeId of this.graph.nodes.keys()) {
      if (current.has(nodeId)) {
        states[nodeId] = 'visiting';
      } else if (color.has(nodeId)) {
        states[nodeId] = color.get(nodeId) === 0 ? 'color-0' : 'color-1';
      } else {
        states[nodeId] = 'unvisited';
      }
    }
    return states;
  }

  static get metadata() {
    return {
      name: 'BipartiteCheck',
      fullName: 'Bipartite Check',
      category: 'analysis',
      timeComplexity: 'O(V + E)',
      spaceComplexity: 'O(V)',
      description: 'Checks if a graph can be 2-colored (is bipartite).',
      useCases: ['Matching problems', 'Conflict detection', 'Graph coloring'],
    };
  }
}

/**
 * Topological Sort Algorithm
 */
export class TopologicalSort extends Algorithm {
  execute() {
    this.startExecution();

    if (!this.graph.directed) {
      this.endExecution();
      return { ...this.getResult(), error: 'Topological sort requires a directed graph' };
    }

    const visited = new Set();
    const recStack = new Set(); // Recursion stack for cycle detection
    const result = [];
    let hasCycle = false;

    this.recordStep('init', {
      description: 'Initialize topological sort (DFS-based)',
      nodeStates: this.getNodeStates(visited, recStack),
    });

    const dfs = (node) => {
      this.metrics.iterations++;
      visited.add(node);
      recStack.add(node);

      this.recordStep('visit', {
        description: `Visit node ${node}`,
        currentNode: node,
        nodeStates: this.getNodeStates(visited, recStack, new Set([node])),
      });

      for (const { target } of this.graph.getNeighbors(node)) {
        this.metrics.comparisons++;

        if (recStack.has(target)) {
          hasCycle = true;
          this.recordStep('cycle-detected', {
            description: `Cycle detected: ${node} → ${target}`,
            cycleEdge: { source: node, target },
            nodeStates: this.getNodeStates(visited, recStack, new Set([node])),
          });
          return false;
        }

        if (!visited.has(target)) {
          if (!dfs(target)) return false;
        }
      }

      recStack.delete(node);
      result.unshift(node);

      this.recordStep('finish', {
        description: `Finish node ${node} - add to result`,
        currentNode: node,
        currentResult: [...result],
        nodeStates: this.getNodeStates(visited, recStack),
      });

      return true;
    };

    for (const nodeId of this.graph.nodes.keys()) {
      if (!visited.has(nodeId)) {
        if (!dfs(nodeId)) break;
      }
    }

    this.recordStep('complete', {
      description: hasCycle
        ? 'Cannot perform topological sort - graph has a cycle'
        : `Topological sort complete: ${result.join(' → ')}`,
      hasCycle,
      topologicalOrder: hasCycle ? null : result,
      nodeStates: this.getNodeStates(visited, new Set()),
    });

    this.endExecution();

    return {
      ...this.getResult(),
      hasCycle,
      topologicalOrder: hasCycle ? null : result,
    };
  }

  getNodeStates(visited, recStack, current = new Set()) {
    const states = {};
    for (const nodeId of this.graph.nodes.keys()) {
      if (current.has(nodeId)) {
        states[nodeId] = 'visiting';
      } else if (recStack.has(nodeId)) {
        states[nodeId] = 'in-stack';
      } else if (visited.has(nodeId)) {
        states[nodeId] = 'visited';
      } else {
        states[nodeId] = 'unvisited';
      }
    }
    return states;
  }

  static get metadata() {
    return {
      name: 'TopologicalSort',
      fullName: 'Topological Sort',
      category: 'analysis',
      timeComplexity: 'O(V + E)',
      spaceComplexity: 'O(V)',
      description: 'Produces a linear ordering of vertices such that for every edge (u,v), u comes before v.',
      requirements: ['Directed acyclic graph (DAG)'],
      useCases: ['Task scheduling', 'Build systems', 'Dependency resolution'],
    };
  }
}

export default { CycleDetection, ConnectedComponents, BipartiteCheck, TopologicalSort };
