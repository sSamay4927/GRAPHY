const API_BASE = '/api';

/**
 * API client for backend communication
 */
export const api = {
  // Graph endpoints
  graph: {
    analyze: (graphData) =>
      fetch(`${API_BASE}/graph/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(graphData),
      }).then(res => res.json()),

    validate: (graphData) =>
      fetch(`${API_BASE}/graph/validate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(graphData),
      }).then(res => res.json()),

    generate: (options) =>
      fetch(`${API_BASE}/graph/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(options),
      }).then(res => res.json()),

    generateTree: (options) =>
      fetch(`${API_BASE}/graph/generate-tree`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(options),
      }).then(res => res.json()),
  },

  // Algorithm endpoints
  algorithm: {
    list: () =>
      fetch(`${API_BASE}/algorithm/list`).then(res => res.json()),

    execute: (algorithm, graph, options = {}) =>
      fetch(`${API_BASE}/algorithm/execute`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ algorithm, graph, options }),
      }).then(res => res.json()),

    compare: (algorithms, graph, options = {}) =>
      fetch(`${API_BASE}/algorithm/compare`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ algorithms, graph, options }),
      }).then(res => res.json()),

    metadata: (name) =>
      fetch(`${API_BASE}/algorithm/${name}/metadata`).then(res => res.json()),
  },

  // Agent endpoints
  agent: {
    decide: (graph, goal, options = {}) =>
      fetch(`${API_BASE}/agent/decide`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ graph, goal, options }),
      }).then(res => res.json()),

    execute: (graph, goal, options = {}) =>
      fetch(`${API_BASE}/agent/execute`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ graph, goal, options }),
      }).then(res => res.json()),

    suggestComparison: (graph, goal) =>
      fetch(`${API_BASE}/agent/suggest-comparison`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ graph, goal }),
      }).then(res => res.json()),

    goals: () =>
      fetch(`${API_BASE}/agent/goals`).then(res => res.json()),
  },
};

export default api;
