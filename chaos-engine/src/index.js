const express = require('express');
const cors = require('cors');
const ChaosInjector = require('./injector');
const ExperimentStore = require('./experiment-store');

const app = express();
const PORT = process.env.PORT || 3002;

app.use(cors());
app.use(express.json());

const experimentStore = new ExperimentStore();
const chaosInjector = new ChaosInjector(experimentStore);

// API Endpoints
app.get('/health', (req, res) => {
  res.json({ status: 'healthy', service: 'chaos-engine' });
});

app.get('/api/experiments', (req, res) => {
  const experiments = experimentStore.getExperiments();
  res.json(experiments);
});

app.get('/api/experiments/:id', (req, res) => {
  const experiment = experimentStore.getExperiment(req.params.id);
  if (!experiment) {
    return res.status(404).json({ error: 'Experiment not found' });
  }
  res.json(experiment);
});

app.post('/api/chaos/pod-kill', async (req, res) => {
  try {
    const { namespace = 'default', labelSelector, count = 1 } = req.body;
    const experiment = await chaosInjector.killPods(namespace, labelSelector, count);
    res.json(experiment);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/chaos/cpu-stress', async (req, res) => {
  try {
    const { namespace = 'default', labelSelector, duration = 60 } = req.body;
    const experiment = await chaosInjector.cpuStress(namespace, labelSelector, duration);
    res.json(experiment);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/chaos/memory-stress', async (req, res) => {
  try {
    const { namespace = 'default', labelSelector, duration = 60 } = req.body;
    const experiment = await chaosInjector.memoryStress(namespace, labelSelector, duration);
    res.json(experiment);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/chaos/network-delay', async (req, res) => {
  try {
    const { namespace = 'default', labelSelector, delay = 100, duration = 60 } = req.body;
    const experiment = await chaosInjector.networkDelay(namespace, labelSelector, delay, duration);
    res.json(experiment);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/chaos/node-drain', async (req, res) => {
  try {
    const { nodeName } = req.body;
    if (!nodeName) {
      return res.status(400).json({ error: 'nodeName is required' });
    }
    const experiment = await chaosInjector.drainNode(nodeName);
    res.json(experiment);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/experiments/:id', (req, res) => {
  experimentStore.removeExperiment(req.params.id);
  res.json({ message: 'Experiment removed' });
});

app.listen(PORT, () => {
  console.log(`Chaos Engine running on port ${PORT}`);
  if (chaosInjector.demoMode) {
    console.log('⚠️  Running in DEMO MODE - simulating chaos experiments');
  }
  console.log('Ready to inject failures!');
});
