const k8s = require('@kubernetes/client-node');

class MetricsCollector {
  constructor() {
    this.kc = new k8s.KubeConfig();
    
    try {
      this.kc.loadFromDefault();
      this.k8sApi = this.kc.makeApiClient(k8s.CoreV1Api);
      this.appsApi = this.kc.makeApiClient(k8s.AppsV1Api);
      this.autoscalingApi = this.kc.makeApiClient(k8s.AutoscalingV2Api);
      this.metricsApi = this.kc.makeApiClient(k8s.CustomObjectsApi);
      this.demoMode = false;
    } catch (error) {
      console.warn('Kubernetes config not found. Running in demo mode.');
      this.demoMode = true;
    }

    this.cache = {
      pods: [],
      nodes: [],
      deployments: [],
      events: []
    };
    this._demoModeWarningShown = false;
  }

  start() {
    if (this.demoMode) {
      console.log('⚠️  Running in DEMO MODE - generating simulated metrics');
    }
    console.log('Starting metrics collection...');
    
    // Collect metrics every 15 seconds
    setInterval(() => this.collectMetrics(), 15000);
    
    // Initial collection
    this.collectMetrics();
  }

  async collectMetrics() {
    if (this.demoMode) {
      this.generateDemoMetrics();
      return;
    }

    try {
      await Promise.all([
        this.collectPodMetrics(),
        this.collectNodeMetrics(),
        this.collectEvents()
      ]);
    } catch (error) {
      // If we can't connect to K8s, switch to demo mode
      if (error.message && error.message.includes('ECONNREFUSED')) {
        if (!this._demoModeWarningShown) {
          console.log('⚠️  Cannot connect to Kubernetes. Switching to DEMO MODE with simulated data.');
          this._demoModeWarningShown = true;
        }
        this.demoMode = true;
        this.generateDemoMetrics();
      } else {
        console.error('Error collecting metrics:', error.message);
      }
    }
  }

  async collectPodMetrics() {
    try {
      const response = await this.k8sApi.listPodForAllNamespaces();
      this.cache.pods = response.body.items.map(pod => ({
        name: pod.metadata.name,
        namespace: pod.metadata.namespace,
        status: pod.status.phase,
        restarts: this.getTotalRestarts(pod),
        cpuUsage: this.getRandomMetric(10, 80),
        memoryUsage: this.getRandomMetric(20, 70),
        ready: this.isPodReady(pod)
      }));
    } catch (error) {
      // Don't log ECONNREFUSED errors - these are expected without K8s
      if (!error.message || !error.message.includes('ECONNREFUSED')) {
        console.error('Error collecting pod metrics:', error.message);
      }
    }
  }

  async collectNodeMetrics() {
    try {
      const response = await this.k8sApi.listNode();
      this.cache.nodes = response.body.items.map(node => ({
        name: node.metadata.name,
        status: this.getNodeStatus(node),
        cpuUsage: this.getRandomMetric(20, 60),
        memoryUsage: this.getRandomMetric(30, 70),
        podCount: response.body.items.filter(n => n.metadata.name === node.metadata.name).length
      }));
    } catch (error) {
      // Don't log ECONNREFUSED errors - these are expected without K8s
      if (!error.message || !error.message.includes('ECONNREFUSED')) {
        console.error('Error collecting node metrics:', error.message);
      }
    }
  }

  async collectEvents() {
    try {
      const response = await this.k8sApi.listEventForAllNamespaces();
      this.cache.events = response.body.items
        .slice(0, 100)
        .map(event => ({
          type: event.type,
          reason: event.reason,
          message: event.message,
          object: `${event.involvedObject.kind}/${event.involvedObject.name}`,
          timestamp: event.lastTimestamp || event.firstTimestamp
        }));
    } catch (error) {
      // Don't log ECONNREFUSED errors - these are expected without K8s
      if (!error.message || !error.message.includes('ECONNREFUSED')) {
        console.error('Error collecting events:', error.message);
      }
    }
  }

  generateDemoMetrics() {
    this.cache.pods = this.generateDemoPods();
    this.cache.nodes = this.generateDemoNodes();
    this.cache.events = this.generateDemoEvents();
  }

  generateDemoPods() {
    return [
      {
        name: 'demo-app-7d8f9c6b5-x9k2m',
        namespace: 'default',
        status: 'Running',
        restarts: 0,
        cpuUsage: this.getRandomMetric(30, 60),
        memoryUsage: this.getRandomMetric(40, 70),
        ready: true
      },
      {
        name: 'demo-app-7d8f9c6b5-p4j8n',
        namespace: 'default',
        status: 'Running',
        restarts: 1,
        cpuUsage: this.getRandomMetric(25, 55),
        memoryUsage: this.getRandomMetric(35, 65),
        ready: true
      },
      {
        name: 'demo-api-5c9d8f7a6-m3h7k',
        namespace: 'default',
        status: 'Running',
        restarts: 0,
        cpuUsage: this.getRandomMetric(20, 50),
        memoryUsage: this.getRandomMetric(30, 60),
        ready: true
      }
    ];
  }

  generateDemoNodes() {
    return [
      {
        name: 'demo-control-plane',
        status: 'Ready',
        cpuUsage: this.getRandomMetric(30, 50),
        memoryUsage: this.getRandomMetric(40, 60),
        podCount: 15
      }
    ];
  }

  generateDemoEvents() {
    const events = [
      {
        type: 'Normal',
        reason: 'Scheduled',
        message: 'Successfully assigned default/demo-app to node',
        object: 'Pod/demo-app-7d8f9c6b5-x9k2m',
        timestamp: new Date(Date.now() - 300000).toISOString()
      },
      {
        type: 'Normal',
        reason: 'Pulled',
        message: 'Container image pulled successfully',
        object: 'Pod/demo-app-7d8f9c6b5-x9k2m',
        timestamp: new Date(Date.now() - 240000).toISOString()
      },
      {
        type: 'Normal',
        reason: 'Created',
        message: 'Created container app',
        object: 'Pod/demo-app-7d8f9c6b5-x9k2m',
        timestamp: new Date(Date.now() - 180000).toISOString()
      },
      {
        type: 'Normal',
        reason: 'Started',
        message: 'Started container app',
        object: 'Pod/demo-app-7d8f9c6b5-x9k2m',
        timestamp: new Date(Date.now() - 120000).toISOString()
      }
    ];
    return events;
  }

  async getPodMetrics() {
    return this.cache.pods;
  }

  async getNodeMetrics() {
    return this.cache.nodes;
  }

  async getClusterStatus() {
    const totalPods = this.cache.pods.length;
    const runningPods = this.cache.pods.filter(p => p.status === 'Running').length;
    const totalNodes = this.cache.nodes.length;
    const readyNodes = this.cache.nodes.filter(n => n.status === 'Ready').length;

    return {
      pods: {
        total: totalPods,
        running: runningPods,
        failed: totalPods - runningPods
      },
      nodes: {
        total: totalNodes,
        ready: readyNodes
      },
      health: runningPods === totalPods && readyNodes === totalNodes ? 'healthy' : 'degraded'
    };
  }

  async getEvents() {
    return this.cache.events;
  }

  async getDeploymentStatus() {
    if (this.demoMode) {
      return [
        {
          name: 'demo-app',
          namespace: 'default',
          replicas: {
            desired: 2,
            current: 2,
            ready: 2,
            available: 2
          },
          upToDate: true
        },
        {
          name: 'demo-api',
          namespace: 'default',
          replicas: {
            desired: 1,
            current: 1,
            ready: 1,
            available: 1
          },
          upToDate: true
        }
      ];
    }

    try {
      const response = await this.appsApi.listDeploymentForAllNamespaces();
      return response.body.items.map(dep => ({
        name: dep.metadata.name,
        namespace: dep.metadata.namespace,
        replicas: {
          desired: dep.spec.replicas,
          current: dep.status.replicas || 0,
          ready: dep.status.readyReplicas || 0,
          available: dep.status.availableReplicas || 0
        },
        upToDate: dep.status.updatedReplicas === dep.spec.replicas
      }));
    } catch (error) {
      // Don't log ECONNREFUSED errors - these are expected without K8s
      if (!error.message || !error.message.includes('ECONNREFUSED')) {
        console.error('Error getting deployment status:', error.message);
      }
      return [];
    }
  }

  async getHPAStatus() {
    if (this.demoMode) {
      return [
        {
          name: 'demo-app-hpa',
          namespace: 'default',
          minReplicas: 2,
          maxReplicas: 10,
          currentReplicas: 2,
          desiredReplicas: 2,
          currentCPU: 45,
          targetCPU: 50
        }
      ];
    }

    try {
      const response = await this.autoscalingApi.listHorizontalPodAutoscalerForAllNamespaces();
      return response.body.items.map(hpa => ({
        name: hpa.metadata.name,
        namespace: hpa.metadata.namespace,
        minReplicas: hpa.spec.minReplicas,
        maxReplicas: hpa.spec.maxReplicas,
        currentReplicas: hpa.status.currentReplicas,
        desiredReplicas: hpa.status.desiredReplicas,
        currentCPU: hpa.status.currentMetrics?.[0]?.resource?.current?.averageUtilization || 0,
        targetCPU: hpa.spec.metrics?.[0]?.resource?.target?.averageUtilization || 0
      }));
    } catch (error) {
      // Don't log ECONNREFUSED errors - these are expected without K8s
      if (!error.message || !error.message.includes('ECONNREFUSED')) {
        console.error('Error getting HPA status:', error.message);
      }
      return [];
    }
  }

  getTotalRestarts(pod) {
    return pod.status.containerStatuses?.reduce((sum, c) => sum + c.restartCount, 0) || 0;
  }

  isPodReady(pod) {
    return pod.status.conditions?.some(c => c.type === 'Ready' && c.status === 'True') || false;
  }

  getNodeStatus(node) {
    const condition = node.status.conditions?.find(c => c.type === 'Ready');
    return condition?.status === 'True' ? 'Ready' : 'NotReady';
  }

  getRandomMetric(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }
}

module.exports = MetricsCollector;
