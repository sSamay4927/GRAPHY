# GRAPHY (PROJECT_GRAPHY) - Tech + Structure

Single-repo, two-app project:

- `backend/`: Node.js + Express REST API for graph analysis, algorithm execution, and agentic recommendations.
- `frontend/`: React + Vite UI for building graphs, running algorithms, and visualizing steps with a high-performance D3 + Canvas renderer.

This document is generated from the current repository contents (excluding `node_modules/` and `.git/`).

## Contents

- Repo Layout
- Backend (runtime, modules, APIs, data contracts)
- Frontend (runtime, UI modules, renderer, state model)
- End-to-end Flow
- Dev Commands
- Known Notes / Footguns

---

## Repo Layout (excluding `node_modules/` + `.git/`)

```
PROJECT_GRAPHY/
  .gitignore
  PROJECT_OVERVIEW.md

  backend/
    package.json
    package-lock.json
    .vscode/
      tasks.json
    src/
      index.js
      routes/
        graphRoutes.js
        algorithmRoutes.js
        agentRoutes.js
      core/
        Graph.js
        GraphAnalyzer.js
        AgentOrchestrator.js
      algorithms/
        Algorithm.js
        index.js
        BFS.js
        DFS.js
        Dijkstra.js
        BellmanFord.js
        FloydWarshall.js
        Prim.js
        Kruskal.js
        GraphAnalysis.js

  frontend/
    index.html
    package.json
    package-lock.json
    postcss.config.js
    tailwind.config.js
    vite.config.js
    .vscode/
      tasks.json
    public/
      graph-bg.png
      graph-icon.svg
    src/
      main.jsx
      App.jsx
      index.css
      services/
        api.js
      hooks/
        useGraph.js
        useAlgorithm.js
        useAgent.js
      core/
        GraphRenderer.js
      components/
        LandingPage.jsx
        Header.jsx
        GraphBuilder.jsx
        GraphCanvas.jsx
        ControlPanel.jsx
        AgentPanel.jsx
        AlgorithmReference.jsx
        AlgorithmVisualizer.jsx
        ComparisonDashboard.jsx
```

---

## Backend

### Tech

- Runtime: Node.js (ESM modules via `"type": "module"` in `backend/package.json`)
- Web framework: Express (`express`)
- CORS enabled (`cors`)
- JSON REST API (no database layer in this repo)

### Entry point + server

- Main entry: `backend/src/index.js`
- Port: `process.env.PORT || 3001`
- Mounted routes:
  - `GET /api/health`
  - `POST /api/graph/*` (graph operations)
  - `GET|POST /api/algorithm/*` (algorithm registry + execution)
  - `GET|POST /api/agent/*` (rule-based "agent" decisions)

### Core domain model

#### Graph JSON contract (shared idea with frontend)

The backend expects and produces graphs in this shape (see `backend/src/core/Graph.js`):

```json
{
  "directed": false,
  "weighted": true,
  "nodes": [{ "id": 0, "label": "0", "data": {} }],
  "edges": [{ "source": 0, "target": 1, "weight": 3 }]
}
```

Notes:

- Node IDs are numbers; labels are strings for display.
- `weight` defaults to `1` when missing.
- For undirected graphs, `Graph.addEdge()` stores both directions internally, but `Graph.getEdges()` de-duplicates before returning JSON.

#### Graph analysis output

`backend/src/core/GraphAnalyzer.js` computes properties used for UI display and agent decisioning:

- `nodeCount`, `edgeCount`, `directed`, `weighted`
- `density` + `densityClass` (`sparse` / `moderate` / `dense`)
- `hasNegativeEdges`
- `isConnected` (weak connectivity for directed graphs)
- `hasCycle` (directed / undirected cycle detection)
- `isBipartite`
- `isDAG` (`directed && !hasCycle`)
- `complexity` hints (`linear`, `quadratic`, `cubic`, `nLogN`, etc.)

### Algorithms layer

#### Base algorithm contract

All graph algorithms extend `backend/src/algorithms/Algorithm.js` which provides:

- `steps[]`: visualization frames recorded via `recordStep(type, data)`
- `metrics`: timing + counters (`iterations`, `comparisons`, `queueOperations`, `edgeRelaxations`, etc.)
- `getResult()` returns:

```json
{
  "algorithm": "ClassName",
  "steps": [],
  "metrics": { "executionTimeMs": 0, "iterations": 0 },
  "graph": { "directed": false, "weighted": true, "nodes": [], "edges": [] }
}
```

The frontend playback UI relies on each step's `description`, optional `nodeStates`, and optional edge annotations (`edge` / `addedEdge`).

#### Registry + keys

`backend/src/algorithms/index.js` exports a registry keyed by "API names":

- Traversal: `bfs`, `dfs`
- Shortest path: `dijkstra`, `bellmanFord`, `floydWarshall`
- MST: `prim`, `kruskal`
- Analysis: `cycleDetection`, `connectedComponents`, `bipartiteCheck`, `topologicalSort`

Helper functions:

- `getAlgorithm(name)`: normalizes input (lowercase, strips `- _ whitespace`) and matches either registry key or class name.
- `getAllMetadata()`: returns `metadata` for every algorithm.
- `getAlgorithmsByCategory(category)`: returns metadata for algorithms in a category.

#### Metadata (used by `/api/algorithm/list` + `/metadata`)

Each algorithm exposes `static get metadata()` including:

- `name`, `fullName`, `category`
- complexity strings (`timeComplexity`, `spaceComplexity`)
- `description`, `useCases[]`
- optional `requirements[]` (e.g., Dijkstra requires non-negative weights)

### REST API

#### Health

- `GET /api/health` -> `{ "status": "ok", "timestamp": "..." }`

#### Graph endpoints (`/api/graph`)

- `POST /analyze`
  - Body: `{ nodes, edges, directed, weighted }`
  - Returns: `{ success: true, analysis, graph }`
- `POST /validate`
  - Body: `{ nodes, edges, directed, weighted }`
  - Returns: `{ valid, errors[], warnings[] }`
- `POST /generate`
  - Body options include: `nodeCount`, `edgeCount`, `directed`, `weighted`, `minWeight`, `maxWeight`, `connected`, `nodeNotation`
  - Returns: `{ success: true, graph, analysis }`
- `POST /generate-tree`
  - Body options include: `nodeCount`, `rootNode`, `treeType` (`random` / `binary` / `balanced`), `maxChildren`, plus weighted/directed options
  - Returns: `{ success: true, graph, analysis, rootNode, treeType }`

#### Algorithm endpoints (`/api/algorithm`)

- `GET /list` -> `{ algorithms: { [key]: metadata }, categories: { ... } }`
- `GET /category/:category` -> `{ category, algorithms: [{ name, ...metadata }] }`
- `GET /:name/metadata` -> `{ name, ...metadata }`
- `POST /execute`
  - Body: `{ algorithm, graph, options? }`
  - Returns: `{ success: true, algorithm, result }`
- `POST /compare`
  - Body: `{ algorithms: [alg1, alg2, ...], graph, options? }`
  - Returns: `{ success: true, results[], errors[], comparison }`
  - `comparison` summarizes execution times + picks a "winner" by min time.

#### Agent endpoints (`/api/agent`)

This is a deterministic rule-based selector (no ML) implemented in `backend/src/core/AgentOrchestrator.js`.

- `POST /decide`
  - Body: `{ graph, goal, options? }`
  - Returns: `{ success: true, decision, graphAnalysis }`
- `POST /execute`
  - Body: `{ graph, goal? (defaults to "auto"), options? }`
  - Returns: `{ success: true, decision, result, graphAnalysis }`
- `POST /suggest-comparison`
  - Body: `{ graph, goal }`
  - Returns: `{ success: true, suggestion, graphAnalysis }` or `{ success: false, message }`
- `GET /goals` -> structured list of available goal IDs and their descriptions

---

## Frontend

### Tech

- React 18 + Vite 5 (`frontend/package.json`)
- Styling: Tailwind CSS (custom neutral palette + "state" colors in `frontend/tailwind.config.js`)
- Visualization: D3 (`d3`) + HTML Canvas renderer for performance
- Animation: Framer Motion (`framer-motion`) and GSAP (`gsap`)

### Dev server + API proxy

`frontend/vite.config.js` runs on `http://localhost:5173` and proxies `/api/*` to `http://localhost:3001`.

### App composition

`frontend/src/App.jsx` has two primary UI modes:

1. "Visualize" tab (graph builder + canvas + playback + agent panel + reference panel)
2. "Algorithms" tab (a separate "Algorithm Visualizer" experience for sorting/searching)

Landing flow:

- `LandingPage.jsx` shown first, then enters main UI.

### State management (custom hooks)

#### `useGraph()` (`frontend/src/hooks/useGraph.js`)

- Holds current `graph` JSON used by UI and backend.
- Calls `api.graph.analyze(graph)` whenever the graph changes to display properties.
- Supports:
  - random graph generation via `/api/graph/generate`
  - tree generation via `/api/graph/generate-tree`
  - "node notation" display mode:
    - `zero-based` (default) and `one-based`
    - label generation via `getNodeLabel(id, notation)`
    - parsing user input via `parseNodeIndex()` + `getInputRange()`

#### `useAlgorithm(graph)` (`frontend/src/hooks/useAlgorithm.js`)

- Calls `/api/algorithm/execute`
- Stores `algorithmResult`, derives `steps[]`, and provides playback controls:
  - play/pause/reset/step forward/back
  - scrubber + playback speed (0.5x / 1x / 2x)
- Computes `nodeStates` + `edgeStates` for visualization from each step

#### `useAgent()` (`frontend/src/hooks/useAgent.js`)

- Wraps `/api/agent/decide`, `/execute`, `/suggest-comparison`
- Exposes `decision`, `isDeciding`, `error`

### API client

`frontend/src/services/api.js` defines wrappers for all backend routes under `API_BASE = "/api"`.

### Rendering engine

`frontend/src/core/GraphRenderer.js`:

- Canvas-based renderer with a decoupled `requestAnimationFrame` render loop.
- D3 force simulation drives positions (physics constants tuned for a "smooth heavy" feel).
- Drag interaction updates node `fx/fy` only; drawing occurs inside the RAF loop.
- Visual states are driven by:
  - `setNodeStates(states)`
  - `setEdgeStates(states)`

`frontend/src/components/GraphCanvas.jsx` wraps the renderer lifecycle:

- instantiates `GraphRenderer(container)` once
- calls `renderer.render(graph, { directed, weighted })` when graph changes
- pushes `nodeStates` and `edgeStates` as algorithm playback changes

### UI modules (high-level responsibilities)

- `GraphBuilder.jsx`: parse text input into graphs; also provides a tree builder UI with selectable root node and uses "node notation" for input/output labels.
- `ControlPanel.jsx`: algorithm playback controls + current step description + metrics badges.
- `AgentPanel.jsx`: lightweight algorithm picker (currently BFS / DFS / Connected Components) that calls the parent's `onRunAlgorithm(algorithm, graph)`.
- `AlgorithmReference.jsx`: learning/reference panel (algorithm descriptions and/or help content).
- `AlgorithmVisualizer.jsx`: a separate sorting/searching visualization experience with embedded learning content, pseudocode, and complexity breakdowns.

---

## End-to-end Flow (Graph mode)

1. User builds a graph (manual text input, random generation, or tree generation) in `GraphBuilder` / `useGraph`.
2. `useGraph` calls `POST /api/graph/analyze` to compute properties (density, connectivity, etc.) for display.
3. User selects an algorithm (via `ControlPanel` dropdowns and/or `AgentPanel` buttons).
4. `useAlgorithm` calls `POST /api/algorithm/execute` and stores `steps[]` + `metrics`.
5. Playback controls drive `currentStep`, and `GraphCanvas` updates `nodeStates`/`edgeStates` so the renderer highlights nodes/edges over time.

---

## Dev Commands

Backend:

```bash
cd backend
npm install
npm run dev   # http://localhost:3001
```

Frontend:

```bash
cd frontend
npm install
npm run dev   # http://localhost:5173 (proxies /api to 3001)
```

VS Code tasks exist:

- `backend/.vscode/tasks.json`: "Run Backend" (`npm start`)
- `frontend/.vscode/tasks.json`: "Run Frontend" (`npm run dev`)

---

## Known Notes / Footguns (from the current code)

- Text encoding artifacts (weird characters in some console logs/comments) indicate some files were saved with a non-UTF8 encoding at some point. This doc uses plain ASCII for the tree/arrows to avoid rendering issues.
- `backend/src/routes/graphRoutes.js` references `NODE_NOTATION.ALPHABET` as a default in `/generate` and `/generate-tree`, but `ALPHABET` is not defined in that file's `NODE_NOTATION` constant (only `zero-based` and `one-based` exist). Passing the defined values from the UI should still work.
- The UI currently exposes only a subset of backend algorithms in `AgentPanel.jsx` (BFS/DFS/Connected Components), while `/api/algorithm/list` includes many more.
