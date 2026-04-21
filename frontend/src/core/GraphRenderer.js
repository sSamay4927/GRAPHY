/**
 * GraphRenderer - D3.js + Canvas High-Performance Graph Visualization
 * 
 * ARCHITECTURE: Decoupled Render Loop
 * ====================================
 * - The RAF loop runs CONTINUOUSLY at 60fps
 * - Drag events ONLY update fx/fy coordinates
 * - Drawing happens EXCLUSIVELY inside the RAF loop
 * - This eliminates jitter and ensures smooth animation
 * 
 * @author Graph Visualizer
 * @version 3.0.0 - Performance Optimized
 */

import * as d3 from 'd3';

// ============================================================================
// VISUAL CONSTANTS - CS Academy Style
// ============================================================================
const STYLE = {
  node: {
    radius: 20,
    fill: '#ffffff',
    stroke: '#000000',
    strokeWidth: 2,
    hoverStroke: '#0071e3',
    activeStroke: '#34c759',
    visitingStroke: '#0071e3',
    visitedFill: '#34c759',
    visitingFill: '#0071e3',
    discoveredFill: '#ff9f0a',
    processingFill: '#af52de',
  },
  edge: {
    stroke: '#999999',
    strokeWidth: 1.5,
    activeStroke: '#0071e3',
    visitedStroke: '#34c759',
    mstStroke: '#af52de',
    activeWidth: 2.5,
  },
  label: {
    font: '13px Consolas, Monaco, "Courier New", monospace',
    fill: '#000000',
    visitedFill: '#ffffff',
  },
  weight: {
    font: '11px -apple-system, BlinkMacSystemFont, sans-serif',
    fill: '#666666',
    background: '#ffffff',
    border: '#e0e0e0',
    padding: 4,
    borderRadius: 4,
  },
  arrow: {
    size: 8,
  },
};

// ============================================================================
// PHYSICS CONSTANTS - Tuned for smooth, heavy feel
// ============================================================================
const PHYSICS = {
  velocityDecay: 0.4,        // High friction - prevents wobbling during drag
  alphaDecay: 0.01,          // SLOW decay - smoother settling animation
  alphaMin: 0.001,
  alphaTarget: 0,
  alphaTargetDrag: 0.3,      // Alpha target while dragging
  chargeStrength: -200,
  linkDistance: 80,
  linkStrength: 0.4,
  collisionRadius: 25,
  centerStrength: 0.08,
  boundaryStrength: 0.5,
};

// ============================================================================
// GRAPH RENDERER CLASS
// ============================================================================
class GraphRenderer {
  constructor(container, options = {}) {
    this.container = container;
    this.options = {
      directed: false,
      weighted: false,
      ...options,
    };
    
    // ─────────────────────────────────────────────────────────────────────────
    // STATE
    // ─────────────────────────────────────────────────────────────────────────
    this.nodes = [];
    this.links = [];
    this.nodeStates = {};
    this.edgeStates = {};
    
    // Dimensions
    this.width = 0;
    this.height = 0;
    this.dpr = window.devicePixelRatio || 1;
    
    // Interaction state
    this.hoveredNode = null;
    this.draggedNode = null;
    this._cachedRect = null;  // Cached bounding rect for drag performance
    
    // D3 components
    this.simulation = null;
    this.canvas = null;
    this.ctx = null;
    
    // ─────────────────────────────────────────────────────────────────────────
    // RENDER LOOP CONTROL
    // ─────────────────────────────────────────────────────────────────────────
    this._rafId = null;
    this._isRunning = false;
    
    // Callbacks
    this.onNodeClick = null;
    this.onNodeHover = null;
    
    // ─────────────────────────────────────────────────────────────────────────
    // BIND METHODS (for event listener removal)
    // ─────────────────────────────────────────────────────────────────────────
    this._renderLoop = this._renderLoop.bind(this);
    this._onMouseMove = this._onMouseMove.bind(this);
    this._onMouseDown = this._onMouseDown.bind(this);
    this._onMouseUp = this._onMouseUp.bind(this);
    this._onDrag = this._onDrag.bind(this);
    this._onMouseLeave = this._onMouseLeave.bind(this);
    this._onClick = this._onClick.bind(this);
    this._onTouchStart = this._onTouchStart.bind(this);
    this._onTouchMove = this._onTouchMove.bind(this);
    this._onTouchEnd = this._onTouchEnd.bind(this);
    
    // ─────────────────────────────────────────────────────────────────────────
    // INITIALIZE
    // ─────────────────────────────────────────────────────────────────────────
    this._initCanvas();
    this._initSimulation();
    this._initInteraction();
    this._startRenderLoop();
  }

  // ==========================================================================
  // INITIALIZATION
  // ==========================================================================
  
  /**
   * Initialize Canvas element with performance optimizations
   */
  _initCanvas() {
    this.canvas = document.createElement('canvas');
    this.canvas.style.width = '100%';
    this.canvas.style.height = '100%';
    this.canvas.style.display = 'block';
    this.canvas.style.cursor = 'default';
    
    // Get context with performance hints
    this.ctx = this.canvas.getContext('2d', {
      alpha: false,           // Opaque canvas = faster compositing
      desynchronized: true,   // Reduce latency on supported browsers
    });
    
    // Clear container and append
    this.container.innerHTML = '';
    this.container.appendChild(this.canvas);
    
    // Set initial size
    this.resize();
  }

  /**
   * Initialize D3 force simulation
   * Note: We DON'T use simulation.on('tick') - we control rendering via RAF
   */
  _initSimulation() {
    this.simulation = d3.forceSimulation()
      .velocityDecay(PHYSICS.velocityDecay)
      .alphaDecay(PHYSICS.alphaDecay)
      .alphaMin(PHYSICS.alphaMin)
      .alphaTarget(PHYSICS.alphaTarget)
      .force('link', d3.forceLink()
        .id(d => d.id)
        .distance(PHYSICS.linkDistance)
        .strength(PHYSICS.linkStrength)
      )
      .force('charge', d3.forceManyBody()
        .strength(PHYSICS.chargeStrength)
        .distanceMax(300)  // Optimization: limit charge calculation distance
      )
      .force('collision', d3.forceCollide()
        .radius(PHYSICS.collisionRadius)
        .strength(0.8)
      )
      .force('center', d3.forceCenter())
      .force('boundary', () => this._applyBoundaryForce());
    
    // IMPORTANT: Stop the simulation's internal timer
    // We will manually call simulation.tick() inside our RAF loop
    this.simulation.stop();
  }

  /**
   * Initialize mouse/touch interaction
   * All handlers are PASSIVE where possible for scroll performance
   */
  _initInteraction() {
    const canvas = this.canvas;
    
    // Hover detection (passive)
    canvas.addEventListener('mousemove', this._onMouseMove, { passive: true });
    canvas.addEventListener('mouseleave', this._onMouseLeave, { passive: true });
    
    // Drag start
    canvas.addEventListener('mousedown', this._onMouseDown);
    
    // Global drag handlers (on window for drag outside canvas)
    window.addEventListener('mousemove', this._onDrag, { passive: true });
    window.addEventListener('mouseup', this._onMouseUp);
    
    // Click
    canvas.addEventListener('click', this._onClick);
    
    // Touch support
    canvas.addEventListener('touchstart', this._onTouchStart, { passive: false });
    canvas.addEventListener('touchmove', this._onTouchMove, { passive: false });
    canvas.addEventListener('touchend', this._onTouchEnd);
  }

  // ==========================================================================
  // RENDER LOOP - THE HEART OF SMOOTH ANIMATION
  // ==========================================================================
  
  /**
   * Start the continuous render loop
   */
  _startRenderLoop() {
    if (this._isRunning) return;
    this._isRunning = true;
    this._rafId = requestAnimationFrame(this._renderLoop);
  }

  /**
   * Stop the render loop
   */
  _stopRenderLoop() {
    this._isRunning = false;
    if (this._rafId) {
      cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }
  }

  /**
   * MAIN RENDER LOOP - runs at 60fps
   * 
   * KEY INSIGHT: This loop is DECOUPLED from all event handlers.
   * - Event handlers update DATA (fx, fy, alphaTarget)
   * - This loop reads that data and renders
   * - This separation eliminates jitter and ensures smooth animation
   */
  _renderLoop() {
    if (!this._isRunning) return;
    
    // Step 1: Advance simulation physics if it has energy
    if (this.simulation.alpha() > this.simulation.alphaMin()) {
      this.simulation.tick();
    }
    
    // Step 2: Draw the current state
    this._draw();
    
    // Step 3: Schedule next frame
    this._rafId = requestAnimationFrame(this._renderLoop);
  }

  // ==========================================================================
  // DRAWING
  // ==========================================================================
  
  /**
   * Main draw method - clears and repaints entire canvas
   */
  _draw() {
    const ctx = this.ctx;
    const width = this.width;
    const height = this.height;
    
    if (!ctx || width === 0 || height === 0) return;
    
    // Clear with white background
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);
    
    // Draw edges first (behind nodes)
    this._drawEdges(ctx);
    
    // Draw nodes on top
    this._drawNodes(ctx);
  }

  /**
   * Draw all edges
   */
  _drawEdges(ctx) {
    const directed = this.options.directed;
    const weighted = this.options.weighted;
    
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    
    for (const link of this.links) {
      const source = link.source;
      const target = link.target;
      
      // Skip if positions not ready
      if (source.x === undefined || target.x === undefined) continue;
      
      // Get edge state
      const key1 = `${source.id}-${target.id}`;
      const key2 = `${target.id}-${source.id}`;
      const state = this.edgeStates[key1] || this.edgeStates[key2];
      
      // Determine colors based on state
      let strokeColor = STYLE.edge.stroke;
      let strokeWidth = STYLE.edge.strokeWidth;
      
      if (state === 'active') {
        strokeColor = STYLE.edge.activeStroke;
        strokeWidth = STYLE.edge.activeWidth;
      } else if (state === 'visited') {
        strokeColor = STYLE.edge.visitedStroke;
        strokeWidth = 2;
      } else if (state === 'mst') {
        strokeColor = STYLE.edge.mstStroke;
        strokeWidth = STYLE.edge.activeWidth;
      }
      
      // Calculate edge direction
      const dx = target.x - source.x;
      const dy = target.y - source.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      
      if (dist === 0) continue;
      
      const unitX = dx / dist;
      const unitY = dy / dist;
      
      // Edge endpoints (from node perimeter, not center)
      const startX = source.x + unitX * STYLE.node.radius;
      const startY = source.y + unitY * STYLE.node.radius;
      const endX = target.x - unitX * STYLE.node.radius;
      const endY = target.y - unitY * STYLE.node.radius;
      
      // Draw line
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.lineTo(endX, endY);
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = strokeWidth;
      ctx.stroke();
      
      // Draw arrow for directed graphs
      if (directed) {
        this._drawArrow(ctx, endX, endY, unitX, unitY, strokeColor);
      }
      
      // Draw weight label
      if (weighted && link.weight !== undefined) {
        this._drawWeight(ctx, source, target, link.weight, state);
      }
    }
  }

  /**
   * Draw arrow head
   */
  _drawArrow(ctx, x, y, unitX, unitY, color) {
    const size = STYLE.arrow.size;
    
    // Arrow points
    const angle = Math.PI / 6; // 30 degrees
    
    const x1 = x - size * (unitX * Math.cos(angle) + unitY * Math.sin(angle));
    const y1 = y - size * (unitY * Math.cos(angle) - unitX * Math.sin(angle));
    const x2 = x - size * (unitX * Math.cos(angle) - unitY * Math.sin(angle));
    const y2 = y - size * (unitY * Math.cos(angle) + unitX * Math.sin(angle));
    
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }

  /**
   * Draw edge weight label
   */
  _drawWeight(ctx, source, target, weight, state) {
    const midX = (source.x + target.x) / 2;
    const midY = (source.y + target.y) / 2;
    
    const text = String(weight);
    ctx.font = STYLE.weight.font;
    const metrics = ctx.measureText(text);
    const textWidth = metrics.width;
    const textHeight = 14;
    
    const padding = STYLE.weight.padding;
    const boxWidth = textWidth + padding * 2;
    const boxHeight = textHeight + padding * 2;
    
    // Background
    ctx.fillStyle = STYLE.weight.background;
    ctx.strokeStyle = state ? (state === 'active' ? STYLE.edge.activeStroke : STYLE.weight.border) : STYLE.weight.border;
    ctx.lineWidth = 1;
    
    this._roundRect(ctx, midX - boxWidth / 2, midY - boxHeight / 2, boxWidth, boxHeight, STYLE.weight.borderRadius);
    ctx.fill();
    ctx.stroke();
    
    // Text
    ctx.fillStyle = state === 'active' ? STYLE.edge.activeStroke : STYLE.weight.fill;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, midX, midY);
  }

  /**
   * Draw rounded rectangle
   */
  _roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  /**
   * Draw all nodes
   */
  _drawNodes(ctx) {
    for (const node of this.nodes) {
      if (node.x === undefined) continue;
      
      const state = this.nodeStates[node.id];
      const isHovered = this.hoveredNode === node;
      const isDragged = this.draggedNode === node;
      
      // Determine colors based on state
      let fillColor = STYLE.node.fill;
      let strokeColor = STYLE.node.stroke;
      let labelColor = STYLE.label.fill;
      
      if (state === 'visiting') {
        fillColor = STYLE.node.visitingFill;
        strokeColor = STYLE.node.visitingStroke;
        labelColor = STYLE.label.visitedFill;
      } else if (state === 'visited' || state === 'finalized') {
        fillColor = STYLE.node.visitedFill;
        strokeColor = STYLE.node.activeStroke;
        labelColor = STYLE.label.visitedFill;
      } else if (state === 'discovered') {
        fillColor = STYLE.node.discoveredFill;
        strokeColor = '#e68a00';
        labelColor = STYLE.label.visitedFill;
      } else if (state === 'processing' || state === 'in-stack') {
        fillColor = STYLE.node.processingFill;
        strokeColor = '#9a3ed8';
        labelColor = STYLE.label.visitedFill;
      }
      
      // Hover effect (only if no state)
      if (isHovered && !state) {
        strokeColor = STYLE.node.hoverStroke;
      }
      
      const radius = STYLE.node.radius;
      
      // Subtle scale on drag/hover for feedback
      const scale = isDragged ? 1.05 : (isHovered ? 1.02 : 1);
      const drawRadius = radius * scale;
      
      // Shadow for dragged node
      if (isDragged) {
        ctx.beginPath();
        ctx.arc(node.x, node.y + 3, drawRadius, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.12)';
        ctx.fill();
      }
      
      // Node circle
      ctx.beginPath();
      ctx.arc(node.x, node.y, drawRadius, 0, Math.PI * 2);
      ctx.fillStyle = fillColor;
      ctx.fill();
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = isDragged ? 3 : (isHovered ? 2.5 : STYLE.node.strokeWidth);
      ctx.stroke();
      
      // Label
      ctx.font = STYLE.label.font;
      ctx.fillStyle = labelColor;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(node.label, node.x, node.y);
    }
  }

  // ==========================================================================
  // INTERACTION HANDLERS
  // ==========================================================================
  
  /**
   * Get node at screen position
   */
  _getNodeAtPosition(screenX, screenY) {
    // Iterate backwards so topmost nodes are found first
    for (let i = this.nodes.length - 1; i >= 0; i--) {
      const node = this.nodes[i];
      if (node.x === undefined) continue;
      
      const dx = screenX - node.x;
      const dy = screenY - node.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      
      if (dist <= STYLE.node.radius) {
        return node;
      }
    }
    return null;
  }

  /**
   * Mouse move - hover detection (passive, no drawing)
   */
  _onMouseMove(e) {
    if (this.draggedNode) return; // Skip hover during drag
    
    const rect = this.canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const node = this._getNodeAtPosition(x, y);
    
    if (node !== this.hoveredNode) {
      this.hoveredNode = node;
      this.canvas.style.cursor = node ? 'grab' : 'default';
      
      if (this.onNodeHover) {
        this.onNodeHover(node);
      }
    }
  }

  /**
   * Mouse leave
   */
  _onMouseLeave() {
    if (!this.draggedNode) {
      this.hoveredNode = null;
      this.canvas.style.cursor = 'default';
    }
  }

  /**
   * Mouse down - start drag
   * Only updates state and simulation alpha. NO DRAWING HERE.
   */
  _onMouseDown(e) {
    if (e.button !== 0) return; // Left click only
    
    const rect = this.canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const node = this._getNodeAtPosition(x, y);
    
    if (node) {
      e.preventDefault();
      
      this.draggedNode = node;
      this.canvas.style.cursor = 'grabbing';
      
      // Cache rect for drag performance
      this._cachedRect = rect;
      
      // Fix node position
      node.fx = node.x;
      node.fy = node.y;
      
      // Heat up simulation - this is ALL we do here
      // The render loop handles everything else
      this.simulation.alphaTarget(PHYSICS.alphaTargetDrag).restart();
    }
  }

  /**
   * Drag handler - ONLY updates coordinates
   * NO DRAWING, NO DOM QUERIES (uses cached rect)
   */
  _onDrag(e) {
    if (!this.draggedNode) return;
    
    // Use cached rect to avoid layout thrashing
    const rect = this._cachedRect || this.canvas.getBoundingClientRect();
    
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    // Update fixed position - render loop will pick this up
    this.draggedNode.fx = x;
    this.draggedNode.fy = y;
    
    // THAT'S IT! No drawing here. The RAF loop handles rendering.
  }

  /**
   * Mouse up - end drag
   */
  _onMouseUp(e) {
    if (!this.draggedNode) return;
    
    // Clear cached rect
    this._cachedRect = null;
    
    // Release the node
    this.draggedNode.fx = null;
    this.draggedNode.fy = null;
    this.draggedNode = null;
    
    // Cool down simulation
    this.simulation.alphaTarget(PHYSICS.alphaTarget);
    
    this.canvas.style.cursor = this.hoveredNode ? 'grab' : 'default';
  }

  /**
   * Click handler
   */
  _onClick(e) {
    const rect = this.canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const node = this._getNodeAtPosition(x, y);
    
    if (node && this.onNodeClick) {
      this.onNodeClick(node);
    }
  }

  /**
   * Touch start
   */
  _onTouchStart(e) {
    if (e.touches.length !== 1) return;
    
    const touch = e.touches[0];
    const rect = this.canvas.getBoundingClientRect();
    const x = touch.clientX - rect.left;
    const y = touch.clientY - rect.top;
    
    const node = this._getNodeAtPosition(x, y);
    
    if (node) {
      e.preventDefault();
      
      this.draggedNode = node;
      this._cachedRect = rect;
      
      node.fx = node.x;
      node.fy = node.y;
      
      this.simulation.alphaTarget(PHYSICS.alphaTargetDrag).restart();
    }
  }

  /**
   * Touch move - ONLY updates coordinates
   */
  _onTouchMove(e) {
    if (!this.draggedNode || e.touches.length !== 1) return;
    
    e.preventDefault();
    
    const touch = e.touches[0];
    const rect = this._cachedRect || this.canvas.getBoundingClientRect();
    
    this.draggedNode.fx = touch.clientX - rect.left;
    this.draggedNode.fy = touch.clientY - rect.top;
  }

  /**
   * Touch end
   */
  _onTouchEnd(e) {
    if (!this.draggedNode) return;
    
    this._cachedRect = null;
    this.draggedNode.fx = null;
    this.draggedNode.fy = null;
    this.draggedNode = null;
    
    this.simulation.alphaTarget(PHYSICS.alphaTarget);
  }

  // ==========================================================================
  // BOUNDARY FORCE
  // ==========================================================================
  
  /**
   * Custom force to keep nodes within canvas bounds
   */
  _applyBoundaryForce() {
    const padding = STYLE.node.radius + 15;
    const strength = PHYSICS.boundaryStrength;
    
    for (const node of this.nodes) {
      // Skip dragged node - let user place it freely
      if (node === this.draggedNode) continue;
      
      // Soft boundary push
      if (node.x < padding) {
        node.vx += (padding - node.x) * strength;
      } else if (node.x > this.width - padding) {
        node.vx += (this.width - padding - node.x) * strength;
      }
      
      if (node.y < padding) {
        node.vy += (padding - node.y) * strength;
      } else if (node.y > this.height - padding) {
        node.vy += (this.height - padding - node.y) * strength;
      }
    }
  }

  // ==========================================================================
  // PUBLIC API
  // ==========================================================================
  
  /**
   * Render graph data
   */
  render(graphData, options = {}) {
    if (!graphData) return;
    
    // Update options
    this.options = { ...this.options, ...options };
    
    // Create node map for position preservation
    const oldNodes = new Map(this.nodes.map(n => [n.id, n]));
    
    // Process nodes - preserve positions if node existed before
    this.nodes = (graphData.nodes || []).map(n => {
      const oldNode = oldNodes.get(n.id);
      return {
        id: n.id,
        label: n.label || String(n.id),
        // Preserve positions and velocities if same node exists
        x: oldNode?.x ?? this.width / 2 + (Math.random() - 0.5) * 100,
        y: oldNode?.y ?? this.height / 2 + (Math.random() - 0.5) * 100,
        vx: oldNode?.vx ?? 0,
        vy: oldNode?.vy ?? 0,
      };
    });
    
    // Process links
    this.links = (graphData.edges || []).map(e => ({
      source: e.source,
      target: e.target,
      weight: e.weight,
    }));
    
    // Update center force
    this.simulation.force('center')
      .x(this.width / 2)
      .y(this.height / 2);
    
    // Update simulation with new data
    this.simulation.nodes(this.nodes);
    this.simulation.force('link').links(this.links);
    
    // Adjust link distance based on node count
    const nodeCount = this.nodes.length || 1;
    const avgSpace = Math.sqrt((this.width * this.height) / nodeCount);
    const linkDist = Math.min(PHYSICS.linkDistance, avgSpace * 0.6);
    this.simulation.force('link').distance(linkDist);
    
    // Restart simulation
    this.simulation.alpha(1).restart();
  }

  /**
   * Update node visual states (for algorithm visualization)
   */
  setNodeStates(states) {
    this.nodeStates = states || {};
  }

  /**
   * Update edge visual states (for algorithm visualization)
   */
  setEdgeStates(states) {
    this.edgeStates = states || {};
  }

  /**
   * Handle container resize
   */
  resize() {
    const rect = this.container.getBoundingClientRect();
    
    if (rect.width === 0 || rect.height === 0) return;
    
    this.width = rect.width;
    this.height = rect.height;
    this.dpr = window.devicePixelRatio || 1;
    
    // Set display size
    this.canvas.style.width = this.width + 'px';
    this.canvas.style.height = this.height + 'px';
    
    // Set actual size (accounting for DPR for crisp rendering)
    this.canvas.width = this.width * this.dpr;
    this.canvas.height = this.height * this.dpr;
    
    // Scale context to match DPR
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    
    // Update simulation forces for new size
    if (this.simulation) {
      this.simulation.force('center')
        .x(this.width / 2)
        .y(this.height / 2);
      
      // Gentle reheat on resize
      if (this.nodes.length > 0) {
        this.simulation.alpha(0.3).restart();
      }
    }
  }

  /**
   * Cleanup - call when component unmounts
   */
  destroy() {
    // Stop render loop
    this._stopRenderLoop();
    
    // Stop simulation
    if (this.simulation) {
      this.simulation.stop();
    }
    
    // Remove event listeners
    if (this.canvas) {
      this.canvas.removeEventListener('mousemove', this._onMouseMove);
      this.canvas.removeEventListener('mousedown', this._onMouseDown);
      this.canvas.removeEventListener('mouseleave', this._onMouseLeave);
      this.canvas.removeEventListener('click', this._onClick);
      this.canvas.removeEventListener('touchstart', this._onTouchStart);
      this.canvas.removeEventListener('touchmove', this._onTouchMove);
      this.canvas.removeEventListener('touchend', this._onTouchEnd);
    }
    
    window.removeEventListener('mousemove', this._onDrag);
    window.removeEventListener('mouseup', this._onMouseUp);
    
    // Remove canvas
    if (this.canvas && this.canvas.parentNode) {
      this.canvas.parentNode.removeChild(this.canvas);
    }
    
    this.canvas = null;
    this.ctx = null;
  }
}

export default GraphRenderer;
