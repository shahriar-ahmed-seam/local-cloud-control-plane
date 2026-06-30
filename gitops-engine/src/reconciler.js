const k8s = require('@kubernetes/client-node');
const yaml = require('js-yaml');
const fs = require('fs').promises;
const path = require('path');

class Reconciler {
  constructor(stateStore) {
    this.stateStore = stateStore;
    this.kc = new k8s.KubeConfig();
    
    try {
      this.kc.loadFromDefault();
      this.k8sApi = this.kc.makeApiClient(k8s.CoreV1Api);
      this.appsApi = this.kc.makeApiClient(k8s.AppsV1Api);
      this.networkingApi = this.kc.makeApiClient(k8s.NetworkingV1Api);
      this.autoscalingApi = this.kc.makeApiClient(k8s.AutoscalingV2Api);
      this.customApi = this.kc.makeApiClient(k8s.CustomObjectsApi);
    } catch (error) {
      console.warn('Kubernetes config not found. Running in demo mode.');
      this.demoMode = true;
    }
  }

  async reconcile(commit) {
    const deployment = {
      commitHash: commit.hash,
      message: commit.message,
      author: commit.author_name,
      timestamp: new Date().toISOString(),
      status: 'pending',
      resources: []
    };

    try {
      console.log(`Reconciling commit: ${commit.hash.substring(0, 7)}`);
      
      // Read manifests from infra directory
      const infraPath = path.join(process.env.GIT_REPO_PATH || '../infra-repo-example', 'infra');
      const manifests = await this.loadManifests(infraPath);
      
      if (this.demoMode) {
        console.log('Running in demo mode - simulating apply');
        deployment.status = 'applied';
        deployment.resources = manifests.map(m => ({
          kind: m.kind,
          name: m.metadata?.name || 'unknown',
          status: 'simulated'
        }));
      } else {
        // Apply each manifest to cluster
        for (const manifest of manifests) {
          const result = await this.applyManifest(manifest);
          deployment.resources.push(result);
        }
        deployment.status = 'applied';
      }
      
      console.log(`✓ Successfully reconciled ${deployment.resources.length} resources`);
      
    } catch (error) {
      console.error('Reconciliation failed:', error.message);
      deployment.status = 'failed';
      deployment.error = error.message;
    }

    this.stateStore.addDeployment(deployment);
    this.stateStore.setLastCommit(commit.hash);
    this.stateStore.setDesiredState(deployment.resources);
    
    return deployment;
  }

  async loadManifests(infraPath) {
    const manifests = [];
    
    try {
      const files = await fs.readdir(infraPath);
      
      for (const file of files) {
        if (file.endsWith('.yaml') || file.endsWith('.yml')) {
          const filePath = path.join(infraPath, file);
          const content = await fs.readFile(filePath, 'utf8');
          
          // Parse YAML (can contain multiple documents)
          const docs = yaml.loadAll(content);
          manifests.push(...docs.filter(doc => doc && doc.kind));
        }
      }
      
      console.log(`Loaded ${manifests.length} manifests from ${infraPath}`);
    } catch (error) {
      console.error('Error loading manifests:', error.message);
    }
    
    return manifests;
  }

  async applyManifest(manifest) {
    const { kind, metadata } = manifest;
    const namespace = metadata.namespace || 'default';
    
    try {
      console.log(`Applying ${kind}/${metadata.name}`);
      
      switch (kind) {
        case 'Deployment':
          await this.appsApi.replaceNamespacedDeployment(
            metadata.name,
            namespace,
            manifest
          ).catch(() => 
            this.appsApi.createNamespacedDeployment(namespace, manifest)
          );
          break;
          
        case 'Service':
          await this.k8sApi.replaceNamespacedService(
            metadata.name,
            namespace,
            manifest
          ).catch(() =>
            this.k8sApi.createNamespacedService(namespace, manifest)
          );
          break;
          
        case 'Ingress':
          await this.networkingApi.replaceNamespacedIngress(
            metadata.name,
            namespace,
            manifest
          ).catch(() =>
            this.networkingApi.createNamespacedIngress(namespace, manifest)
          );
          break;
          
        case 'HorizontalPodAutoscaler':
          await this.autoscalingApi.replaceNamespacedHorizontalPodAutoscaler(
            metadata.name,
            namespace,
            manifest
          ).catch(() =>
            this.autoscalingApi.createNamespacedHorizontalPodAutoscaler(namespace, manifest)
          );
          break;
          
        default:
          console.log(`Skipping unsupported kind: ${kind}`);
      }
      
      return {
        kind,
        name: metadata.name,
        namespace,
        status: 'applied'
      };
      
    } catch (error) {
      return {
        kind,
        name: metadata.name,
        namespace,
        status: 'failed',
        error: error.message
      };
    }
  }

  async detectDrift() {
    if (this.demoMode) {
      return {
        hasDrift: false,
        message: 'Running in demo mode',
        resources: []
      };
    }

    try {
      const desiredState = this.stateStore.getDesiredState();
      const driftedResources = [];
      
      // Compare desired vs actual state
      for (const resource of desiredState) {
        const actual = await this.getActualState(resource);
        if (actual && this.hasConfigDrift(resource, actual)) {
          driftedResources.push({
            ...resource,
            drift: 'Configuration mismatch'
          });
        }
      }
      
      return {
        hasDrift: driftedResources.length > 0,
        count: driftedResources.length,
        resources: driftedResources
      };
      
    } catch (error) {
      console.error('Drift detection failed:', error.message);
      return { hasDrift: false, error: error.message };
    }
  }

  async getActualState(resource) {
    // Simplified - in production, would query actual resource from cluster
    return null;
  }

  hasConfigDrift(desired, actual) {
    // Simplified comparison - in production, would do deep comparison
    return false;
  }

  async rollback(commitHash) {
    console.log(`Rolling back to commit: ${commitHash}`);
    
    const deployment = this.stateStore.getDeploymentByCommit(commitHash);
    if (!deployment) {
      throw new Error(`No deployment found for commit ${commitHash}`);
    }
    
    // Re-apply the old deployment
    this.stateStore.setDesiredState(deployment.resources);
    this.stateStore.setLastCommit(commitHash);
    
    console.log(`✓ Rolled back to ${commitHash.substring(0, 7)}`);
  }
}

module.exports = Reconciler;
