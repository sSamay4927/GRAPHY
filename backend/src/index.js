import express from 'express';
import cors from 'cors';
import graphRoutes from './routes/graphRoutes.js';
import algorithmRoutes from './routes/algorithmRoutes.js';
import agentRoutes from './routes/agentRoutes.js';

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/graph', graphRoutes);
app.use('/api/algorithm', algorithmRoutes);
app.use('/api/agent', agentRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`🚀 Graphy Backend running on http://localhost:${PORT}`);
  });
}

export default app;
