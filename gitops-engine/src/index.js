const express = require('express');
const cors = require('cors');
const GitPoller = require('./poller');
const Reconciler = require('./reconciler');
const StateStore = require('./state-store');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Initialize components
const stateStore = new StateStore();
const reconciler = new Reconciler(stateStore);
const gitPoller = new GitPoller(reconciler, stateStore);

// API Endpoints
app.get('/health', (req, res) => {
  res.json({ status: 'healthy', service: 'gitops-engine' });
});

app.get('/api/state', (req, res) => {
  const state = stateStore.getState();
  res.json(state);
});

app.get('/api/deployments', (req, res) => {
  const deployments = stateStore.getDeployments();
  res.json(deployments);
});

app.get('/api/drift', async (req, res) => {
  try {
    const drift = await reconciler.detectDrift();
    res.json(drift);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/sync', async (req, res) => {
  try {
    await gitPoller.syncNow();
    res.json({ message: 'Sync triggered successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/rollback/:commitHash', async (req, res) => {
  try {
    const { commitHash } = req.params;
    await reconciler.rollback(commitHash);
    res.json({ message: `Rolled back to commit ${commitHash}` });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Start polling
gitPoller.start();

app.listen(PORT, () => {
  console.log(`GitOps Engine running on port ${PORT}`);
  console.log(`Polling interval: ${process.env.POLL_INTERVAL || 30}s`);
  if (reconciler.demoMode) {
    console.log('⚠️  Running in DEMO MODE - simulating Kubernetes operations');
  }
});
