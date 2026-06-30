class StateStore {
  constructor() {
    this.state = {
      lastCommit: null,
      desiredState: [],
      deployments: []
    };
  }

  getState() {
    return this.state;
  }

  getLastCommit() {
    return this.state.lastCommit;
  }

  setLastCommit(commitHash) {
    this.state.lastCommit = commitHash;
  }

  getDesiredState() {
    return this.state.desiredState;
  }

  setDesiredState(resources) {
    this.state.desiredState = resources;
  }

  getDeployments() {
    return this.state.deployments;
  }

  addDeployment(deployment) {
    this.state.deployments.unshift(deployment); // Add to beginning
    
    // Keep only last 50 deployments
    if (this.state.deployments.length > 50) {
      this.state.deployments = this.state.deployments.slice(0, 50);
    }
  }

  getDeploymentByCommit(commitHash) {
    return this.state.deployments.find(d => d.commitHash === commitHash);
  }
}

module.exports = StateStore;
