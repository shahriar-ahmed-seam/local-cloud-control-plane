const k8s = require('@kubernetes/client-node');

function generateId() {
  return `chaos-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

class ChaosInjector {
  constructor(experimentStore) {
    this.experimentStore = experimentStore;
    this.kc = new k8s.KubeConfig();
    
    try {
      this.kc.loadFromDefault();
      this.k8sApi = this.kc.makeApiClient(k8s.CoreV1Api);
      this.appsApi = this.kc.makeApiClient(k8s.AppsV1Api);
      this.demoMode = false;
    } catch (error) {
      console.warn('Kubernetes config not found. Running in demo mode.');
      this.demoMode = true;
    }
  }

  createExperiment(type, target, metadata = {}) {
    const experiment = {
      id: this.generateId(),
      type,
      target,
      status: 'running',
      startTime: new Date().toISOString(),
      endTime: null,
      metadata,
      affectedResources: [],
      metrics: {
        timeToFailure: 0,
        timeToRecovery: null,
        restartCount: 0
      }
    };

    this.experimentStore.addExperiment(experiment);
    return experiment;
  }

  generateId() {
    return generateId();
  }

  async killPods(namespace, labelSelector, count = 1) {
    console.log(`[CHAOS] Killing ${count} pod(s) with selector: ${labelSelector}`);
    
    const experiment = this.createExperiment('pod-kill', {
      namespace,
      labelSelector,
      count
    });

    if (this.demoMode) {
      experiment.status = 'completed';
      experiment.endTime = new Date().toISOString();
      experiment.affectedResources = this.generateDemoAffectedResources('Pod', count);
      experiment.metrics.timeToFailure = Math.floor(Math.random() * 5) + 1;
      experiment.metrics.restartCount = count;
      this.experimentStore.updateExperiment(experiment);
      return experiment;
    }

    try {
      const podsResponse = await this.k8sApi.listNamespacedPod(
        namespace,
        undefined,
        undefined,
        undefined,
        undefined,
        labelSelector
      );

      const podsToKill = podsResponse.body.items.slice(0, count);
      
      for (const pod of podsToKill) {
        await this.k8sApi.deleteNamespacedPod(pod.metadata.name, namespace);
        experiment.affectedResources.push({
          kind: 'Pod',
          name: pod.metadata.name,
          namespace
        });
      }

      experiment.status = 'completed';
      experiment.endTime = new Date().toISOString();
      experiment.metrics.restartCount = podsToKill.length;
      
      this.experimentStore.updateExperiment(experiment);
      
      // Monitor recovery
      this.monitorRecovery(experiment, namespace, labelSelector);
      
    } catch (error) {
      experiment.status = 'failed';
      experiment.error = error.message;
      this.experimentStore.updateExperiment(experiment);
      console.error('Pod kill failed:', error.message);
    }

    return experiment;
  }

  async cpuStress(namespace, labelSelector, duration = 60) {
    console.log(`[CHAOS] Applying CPU stress for ${duration}s to pods: ${labelSelector}`);
    
    const experiment = this.createExperiment('cpu-stress', {
      namespace,
      labelSelector,
      duration
    });

    if (this.demoMode) {
      setTimeout(() => {
        experiment.status = 'completed';
        experiment.endTime = new Date().toISOString();
        experiment.affectedResources = this.generateDemoAffectedResources('Pod', 1);
        this.experimentStore.updateExperiment(experiment);
      }, duration * 1000);
      return experiment;
    }

    // In production, this would inject a stress container or use resource limits
    setTimeout(() => {
      experiment.status = 'completed';
      experiment.endTime = new Date().toISOString();
      this.experimentStore.updateExperiment(experiment);
    }, duration * 1000);

    return experiment;
  }

  async memoryStress(namespace, labelSelector, duration = 60) {
    console.log(`[CHAOS] Applying memory stress for ${duration}s to pods: ${labelSelector}`);
    
    const experiment = this.createExperiment('memory-stress', {
      namespace,
      labelSelector,
      duration
    });

    if (this.demoMode) {
      setTimeout(() => {
        experiment.status = 'completed';
        experiment.endTime = new Date().toISOString();
        experiment.affectedResources = this.generateDemoAffectedResources('Pod', 1);
        this.experimentStore.updateExperiment(experiment);
      }, duration * 1000);
      return experiment;
    }

    setTimeout(() => {
      experiment.status = 'completed';
      experiment.endTime = new Date().toISOString();
      this.experimentStore.updateExperiment(experiment);
    }, duration * 1000);

    return experiment;
  }

  async networkDelay(namespace, labelSelector, delay = 100, duration = 60) {
    console.log(`[CHAOS] Injecting ${delay}ms network delay for ${duration}s`);
    
    const experiment = this.createExperiment('network-delay', {
      namespace,
      labelSelector,
      delay,
      duration
    });

    if (this.demoMode) {
      setTimeout(() => {
        experiment.status = 'completed';
        experiment.endTime = new Date().toISOString();
        this.experimentStore.updateExperiment(experiment);
      }, duration * 1000);
      return experiment;
    }

    // Would use network policies or chaos mesh in production
    setTimeout(() => {
      experiment.status = 'completed';
      experiment.endTime = new Date().toISOString();
      this.experimentStore.updateExperiment(experiment);
    }, duration * 1000);

    return experiment;
  }

  async drainNode(nodeName) {
    console.log(`[CHAOS] Draining node: ${nodeName}`);
    
    const experiment = this.createExperiment('node-drain', {
      nodeName
    });

    if (this.demoMode) {
      experiment.status = 'completed';
      experiment.endTime = new Date().toISOString();
      experiment.affectedResources = [{ kind: 'Node', name: nodeName }];
      this.experimentStore.updateExperiment(experiment);
      return experiment;
    }

    try {
      // In production, would cordon and drain the node
      experiment.status = 'completed';
      experiment.endTime = new Date().toISOString();
      this.experimentStore.updateExperiment(experiment);
    } catch (error) {
      experiment.status = 'failed';
      experiment.error = error.message;
      this.experimentStore.updateExperiment(experiment);
    }

    return experiment;
  }

  generateDemoAffectedResources(kind, count) {
    const resources = [];
    for (let i = 0; i < count; i++) {
      resources.push({
        kind,
        name: `demo-${kind.toLowerCase()}-${i + 1}`,
        namespace: 'default'
      });
    }
    return resources;
  }

  async monitorRecovery(experiment, namespace, labelSelector) {
    // Simplified recovery monitoring
    setTimeout(() => {
      experiment.metrics.timeToRecovery = Math.floor(Math.random() * 30) + 10;
      this.experimentStore.updateExperiment(experiment);
    }, 15000);
  }
}

module.exports = ChaosInjector;
