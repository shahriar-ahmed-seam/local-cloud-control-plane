const express = require('express');
const cors = require('cors');
const MetricsCollector = require('./collector');

const app = express();
const PORT = process.env.PORT || 3003;

app.use(cors());
app.use(express.json());

const metricsCollector = new MetricsCollector();

// API Endpoints
app.get('/health', (req, res) => {
  res.json({ status: 'healthy', service: 'metrics' });
});

app.get('/api/metrics/pods', async (req, res) => {
  try {
    const metrics = await metricsCollector.getPodMetrics();
    res.json(metrics);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/metrics/nodes', async (req, res) => {
  try {
    const metrics = await metricsCollector.getNodeMetrics();
    res.json(metrics);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/cluster/status', async (req, res) => {
  try {
    const status = await metricsCollector.getClusterStatus();
    res.json(status);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/events', async (req, res) => {
  try {
    const events = await metricsCollector.getEvents();
    res.json(events);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/deployments/status', async (req, res) => {
  try {
    const deployments = await metricsCollector.getDeploymentStatus();
    res.json(deployments);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/hpa/status', async (req, res) => {
  try {
    const hpa = await metricsCollector.getHPAStatus();
    res.json(hpa);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Start metrics collection
metricsCollector.start();

app.listen(PORT, () => {
  console.log(`Metrics service running on port ${PORT}`);
});
